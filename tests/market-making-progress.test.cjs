const { test } = require("node:test");
const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");
const ts = require("typescript");
const compile = (p) =>
  ts.transpileModule(
    fs.readFileSync(
      path.resolve(__dirname, "../src/services/" + p + ".ts"),
      "utf8",
    ),
    {
      compilerOptions: {
        module: ts.ModuleKind.CommonJS,
        target: ts.ScriptTarget.ES2020,
        esModuleInterop: true,
      },
    },
  ).outputText;
const model = {};
new Function("exports", compile("marketMakingProgressModel"))(model);
function fixture(disk = new Map()) {
  let current = "alice",
    available = false,
    writeFails = false,
    committedButLost = false;
  let pauseRead = null,
    readStarted = null;
  const rows = new Map(),
    ledger = new Map(),
    calls = [];
  const recordFor = (uid, sid) =>
    rows.get(uid + ":" + sid) ?? {
      scenario_id: sid,
      completed: false,
      attempts: 0,
      last_completed_at: null,
    };
  const result = async (kind, args, headers) => {
    const uid = headers.Authorization?.replace("Bearer ", "").replace(
      "-token",
      "",
    );
    calls.push({ kind, args, uid });
    if (pauseRead && kind === "market_making_progress") {
      readStarted?.();
      await pauseRead;
    }
    if (!available) return { data: null, error: { code: "PGRST205" } };
    if (kind === "market_making_progress")
      return {
        data: [...rows]
          .filter(([key]) => key.startsWith(uid + ":"))
          .map(([, row]) => row),
        error: null,
      };
    if (kind === "market_making_completions")
      return {
        data: [...ledger]
          .filter(
            ([key]) =>
              key.startsWith(uid + ":") &&
              args.ids.includes(key.slice(uid.length + 1)),
          )
          .map(([key, sid]) => ({
            attempt_id: key.slice(uid.length + 1),
            scenario_id: sid,
          })),
        error: null,
      };
    const sid = args.p_scenario_id,
      p = recordFor(uid, sid),
      at = args.p_completed_at ?? args.p_marked_at ?? new Date().toISOString();
    if (kind === "sync_market_making_completion") {
      const key = uid + ":" + args.p_attempt_id;
      if (!ledger.has(key)) {
        ledger.set(key, sid);
        rows.set(uid + ":" + sid, {
          ...p,
          completed: true,
          attempts: p.attempts + 1,
          last_completed_at: at,
        });
      }
      if (committedButLost) {
        committedButLost = false;
        return { data: null, error: Error("response lost after commit") };
      }
    } else if (kind === "sync_market_making_mark")
      rows.set(uid + ":" + sid, {
        ...p,
        completed: args.p_completed,
        last_completed_at: args.p_completed ? at : p.last_completed_at,
      });
    else throw Error("Unexpected request " + kind);
    return { data: null, error: null };
  };
  const builder = (kind, args = {}) => {
    const headers = {};
    const b = {
      select: () => b,
      eq: () => b,
      order: () => b,
      range: () => b,
      in: (_, ids) => {
        args.ids = ids;
        return b;
      },
      setHeader: (key, value) => {
        headers[key] = value;
        return b;
      },
      abortSignal: () => b,
      then: (resolve, reject) =>
        result(kind, args, headers).then(resolve, reject),
    };
    return b;
  };
  const storage = {
    getItem: async (key) => disk.get(key) ?? null,
    setItem: async (key, value) => {
      if (writeFails) throw Error("Disk full");
      disk.set(key, value);
    },
  };
  const supabase = {
    auth: {
      getSession: async () => ({
        data: {
          session: current
            ? { user: { id: current }, access_token: current + "-token" }
            : null,
        },
        error: null,
      }),
      getUser: async (token) => ({
        data: { user: { id: token.replace("-token", "") } },
        error: null,
      }),
    },
    from: (kind) => builder(kind),
    rpc: (kind, args) => builder(kind, args),
  };
  const api = {};
  new Function("require", "exports", compile("marketMakingProgress"))(
    (name) => {
      if (name === "@react-native-async-storage/async-storage") return storage;
      if (name === "./supabaseClient") return { supabase };
      if (name === "./marketMakingProgressModel") return model;
      throw Error(name);
    },
    api,
  );
  return {
    api,
    disk,
    rows,
    ledger,
    calls,
    setCurrent: (v) => {
      current = v;
    },
    online: (v) => {
      available = v;
    },
    failDisk: (v) => {
      writeFails = v;
    },
    loseResponse: () => {
      committedButLost = true;
    },
    pause: () => {
      let release;
      pauseRead = new Promise((resolve) => {
        release = resolve;
      });
      const entered = new Promise((resolve) => {
        readStarted = resolve;
      });
      return {
        entered,
        release: () => {
          pauseRead = null;
          release();
        },
      };
    },
  };
}
test("missing schema/offline: attempts and manual marks survive restart, remain per-user, and retry once", async () => {
  const f = fixture();
  await f.api.recordMarketCompletion("s1", "attempt-one", "alice");
  await f.api.syncMarketProgress("alice");
  let saved = await f.api.readMarketProgress("alice");
  assert.equal(saved.progress.s1.attempts, 1);
  assert.equal(saved.syncStatus, "device");
  assert.equal(saved.pendingCount, 1);
  await f.api.recordMarketCompletion("s1", "attempt-one", "alice");
  await f.api.syncMarketProgress("alice");
  assert.equal(
    (await f.api.readMarketProgress("alice")).progress.s1.attempts,
    1,
  );
  await f.api.setMarketCompletion("s1", false, "alice");
  await f.api.syncMarketProgress("alice");
  saved = await f.api.readMarketProgress("alice");
  assert.equal(saved.progress.s1.completed, false);
  assert.equal(saved.progress.s1.attempts, 1);
  const restarted = fixture(f.disk);
  assert.equal(
    (await restarted.api.readMarketProgress("alice")).progress.s1.attempts,
    1,
  );
  assert.deepEqual(
    (await restarted.api.readMarketProgress("bob")).progress,
    {},
  );
  restarted.online(true);
  await restarted.api.syncMarketProgress("alice");
  saved = await restarted.api.readMarketProgress("alice");
  assert.equal(saved.syncStatus, "synced");
  assert.equal(saved.pendingCount, 0);
  assert.equal(saved.progress.s1.attempts, 1);
  assert.equal(saved.progress.s1.completed, false);
  await restarted.api.recordMarketCompletion("s1", "attempt-replay", "alice");
  await restarted.api.syncMarketProgress("alice");
  assert.equal(
    (await restarted.api.readMarketProgress("alice")).progress.s1.attempts,
    2,
  );
});
test("server commit followed by a lost response never duplicates a local or remote attempt", async () => {
  const f = fixture();
  f.online(true);
  f.loseResponse();
  await f.api.recordMarketCompletion("s1", "attempt-one", "alice");
  await f.api.syncMarketProgress("alice");
  assert.equal(f.rows.get("alice:s1").attempts, 1);
  assert.equal(
    (await f.api.readMarketProgress("alice")).progress.s1.attempts,
    1,
  );
  const observed = [];
  const stop = f.api.subscribeMarketProgress("alice", () => {
    void f.api
      .readMarketProgress("alice")
      .then((s) => observed.push(s.progress.s1?.attempts));
  });
  await f.api.syncMarketProgress("alice");
  stop();
  const saved = await f.api.readMarketProgress("alice");
  assert.equal(saved.pendingCount, 0);
  assert.equal(saved.progress.s1.attempts, 1);
  assert.equal(f.rows.get("alice:s1").attempts, 1);
  assert.ok(observed.every((n) => n === 1));
});
test("a stalled sync cannot block durable local writes; concurrent attempts and manual toggles are not lost", async () => {
  const f = fixture();
  f.online(true);
  const paused = f.pause();
  const syncing = f.api.syncMarketProgress("alice");
  await paused.entered;
  let timeout;
  try {
    await Promise.race([
      Promise.all([
        f.api.recordMarketCompletion("s1", "attempt-one", "alice"),
        f.api.recordMarketCompletion("s1", "attempt-two", "alice"),
        f.api.setMarketCompletion("s1", false, "alice"),
      ]),
      new Promise((_, reject) => {
        timeout = setTimeout(
          () => reject(Error("Local write blocked by network")),
          500,
        );
      }),
    ]);
  } finally {
    clearTimeout(timeout);
    paused.release();
  }
  await syncing;
  await f.api.syncMarketProgress("alice");
  const saved = await f.api.readMarketProgress("alice");
  assert.equal(saved.progress.s1.attempts, 2);
  assert.equal(saved.progress.s1.completed, false);
  assert.equal(saved.pendingCount, 0);
});
test("cached cloud history merges with queued attempts and token pinning isolates an account switch", async () => {
  const f = fixture();
  f.online(true);
  f.rows.set("alice:s1", {
    scenario_id: "s1",
    completed: true,
    attempts: 4,
    last_completed_at: "2026-12-01",
  });
  const paused = f.pause();
  const syncing = f.api.syncMarketProgress("alice");
  await paused.entered;
  await f.api.recordMarketCompletion("s1", "attempt-one", "alice");
  f.setCurrent("bob");
  paused.release();
  await syncing;
  const alice = await f.api.readMarketProgress("alice");
  assert.equal(alice.progress.s1.attempts, 5);
  assert.equal(f.rows.get("alice:s1").attempts, 5);
  assert.equal(f.rows.has("bob:s1"), false);
  assert.ok(f.calls.every((call) => call.uid === "alice"));
  await f.api.recordMarketCompletion("s2", "attempt-bob", "bob");
  await f.api.syncMarketProgress("bob");
  assert.equal((await f.api.readMarketProgress("bob")).progress.s2.attempts, 1);
  assert.equal((await f.api.readMarketProgress("bob")).progress.s1, undefined);
});
test("disk errors are never reported as saved; corrupt data is preserved; conflicting retry IDs are rejected", async () => {
  const f = fixture();
  f.failDisk(true);
  await assert.rejects(
    f.api.recordMarketCompletion("s1", "attempt-one", "alice"),
  );
  assert.equal(f.disk.size, 0);
  f.failDisk(false);
  await f.api.recordMarketCompletion("s1", "attempt-one", "alice");
  await f.api.syncMarketProgress("alice");
  await assert.rejects(
    f.api.recordMarketCompletion("s2", "attempt-one", "alice"),
  );
  const bad = fixture(
    new Map([["market-making-progress-v1:alice", "{corrupt"]]),
  );
  await assert.rejects(bad.api.readMarketProgress("alice"));
  assert.equal(bad.disk.get("market-making-progress-v1:alice"), "{corrupt");
});
