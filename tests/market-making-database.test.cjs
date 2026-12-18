const { test } = require("node:test");
const assert = require("node:assert/strict");
const fs = require("node:fs");
const { PGlite } = require("@electric-sql/pglite");
const catalog = require("../src/data/marketMakingCatalog.json");
const old =
  require("../artifacts/market-making/market_making_scenarios-before.json").rows;
const read = (p) => fs.readFileSync(require.resolve("../" + p), "utf8");
test("real PostgreSQL migration/seed reruns preserve legacy data; RLS/RPC isolate users and deduplicate replays", async () => {
  const db = new PGlite();
  const a = "11111111-1111-4111-8111-111111111111",
    b = "22222222-2222-4222-8222-222222222222";
  try {
    await db.exec(`CREATE ROLE anon; CREATE ROLE authenticated;
 CREATE SCHEMA auth; CREATE TABLE auth.users(id uuid PRIMARY KEY);
 CREATE FUNCTION auth.uid() RETURNS uuid LANGUAGE sql STABLE AS $$SELECT nullif(current_setting('request.jwt.claim.sub',true),'')::uuid$$;
 GRANT USAGE ON SCHEMA public,auth TO anon,authenticated;
 GRANT EXECUTE ON FUNCTION auth.uid() TO anon,authenticated;
 INSERT INTO auth.users VALUES('${a}'),('${b}');`);
    // Reproduce the actual pre-change schema but not its non-idempotent sample INSERT.
    await db.exec(
      read("supabase/market_making_schema.sql").split(
        "-- ================================================\n-- Sample scenarios",
      )[0],
    );
    await db.exec(
      "GRANT SELECT ON public.market_making_scenarios TO anon,authenticated;",
    );
    for (const r of old)
      await db.query(
        "INSERT INTO public.market_making_scenarios(id,title,question,real_value,unit,category,predefined_spread) VALUES($1,$2,$3,$4,$5,$6,$7)",
        [
          r.id,
          r.title,
          r.question,
          r.real_value,
          r.unit,
          r.category,
          r.predefined_spread,
        ],
      );
    const migration = read("supabase/20261217_market_making_improvements.sql"),
      seed = read("supabase/20261217_market_making_catalog.sql");
    for (let i = 0; i < 2; i++) {
      await db.exec(migration);
      await db.exec(seed);
      await db.exec(read("supabase/20261217_market_making_progress_sync.sql"));
      await db.exec(
        read("supabase/20261217_market_making_estimation_hints.sql"),
      );
    }
    assert.equal(
      (
        await db.query(
          "SELECT count(*)::int AS n FROM public.market_making_scenarios",
        )
      ).rows[0].n,
      212,
    );
    assert.equal(
      (
        await db.query(
          "SELECT count(*)::int AS n FROM public.market_making_scenarios WHERE cardinality(hint_steps)>=3",
        )
      ).rows[0].n,
      112,
    );
    for (const r of old)
      assert.equal(
        Number(
          (
            await db.query(
              "SELECT real_value FROM public.market_making_scenarios WHERE id=$1",
              [r.id],
            )
          ).rows[0].real_value,
        ),
        Number(r.real_value),
      );
    const login = async (uid) => {
      await db.exec("RESET ROLE");
      await db.query("SELECT set_config('request.jwt.claim.sub',$1,false)", [
        uid,
      ]);
      await db.exec("SET ROLE authenticated");
    };
    const sid = catalog[0].id;
    await login(a);
    assert.equal(
      (await db.query("SELECT * FROM public.market_making_progress")).rows
        .length,
      0,
    ); // merely loading is not completion
    const record = (id) =>
      db.query("SELECT public.record_market_making_completion($1,$2)", [
        sid,
        id,
      ]);
    await record("attempt-one");
    await record("attempt-one");
    let p = (await db.query("SELECT * FROM public.market_making_progress"))
      .rows[0];
    assert.equal(p.attempts, 1);
    assert.equal(p.completed, true);
    assert.ok(p.last_completed_at);
    await db.query("SELECT public.set_market_making_completion($1,false)", [
      sid,
    ]);
    p = (await db.query("SELECT * FROM public.market_making_progress")).rows[0];
    assert.equal(p.completed, false);
    assert.equal(p.attempts, 1);
    await record("attempt-two");
    p = (await db.query("SELECT * FROM public.market_making_progress")).rows[0];
    assert.equal(p.attempts, 2);
    assert.equal(p.completed, true);
    await assert.rejects(
      db.query("SELECT public.record_market_making_completion($1,$2)", [
        catalog[1].id,
        "attempt-one",
      ]),
    );
    await login(b);
    assert.equal(
      (await db.query("SELECT * FROM public.market_making_progress")).rows
        .length,
      0,
    );
    assert.equal(
      (await db.query("SELECT * FROM public.market_making_completions")).rows
        .length,
      0,
    );
    await db.query("SELECT public.set_market_making_completion($1,true)", [
      sid,
    ]);
    p = (await db.query("SELECT * FROM public.market_making_progress")).rows[0];
    assert.equal(p.user_id, b);
    assert.equal(p.attempts, 0);
    await assert.rejects(
      db.query("UPDATE public.market_making_progress SET user_id=$1", [a]),
    );
    await assert.rejects(db.query("DELETE FROM public.market_making_progress"));
    await assert.rejects(
      db.query(
        "INSERT INTO public.market_making_progress(user_id,scenario_id) VALUES($1,$2)",
        [a, sid],
      ),
    );
    await login(a);
    assert.equal(
      (await db.query("SELECT * FROM public.market_making_progress")).rows[0]
        .attempts,
      2,
    );
    const synced = catalog[2].id;
    await db.query("SELECT public.sync_market_making_completion($1,$2,$3)", [
      synced,
      "offline-attempt",
      "2026-01-03T10:00:00Z",
    ]);
    await db.query("SELECT public.sync_market_making_completion($1,$2,$3)", [
      synced,
      "offline-attempt",
      "2026-01-03T10:00:00Z",
    ]);
    const offline = (
      await db.query(
        "SELECT * FROM public.market_making_progress WHERE scenario_id=$1",
        [synced],
      )
    ).rows[0];
    assert.equal(offline.attempts, 1);
    assert.equal(
      new Date(offline.last_completed_at).toISOString(),
      "2026-01-03T10:00:00.000Z",
    );
    await db.query("SELECT public.sync_market_making_mark($1,false,$2)", [
      synced,
      "2026-01-04T10:00:00Z",
    ]);
    assert.equal(
      (
        await db.query(
          "SELECT completed FROM public.market_making_progress WHERE scenario_id=$1",
          [synced],
        )
      ).rows[0].completed,
      false,
    );
    await login(b);
    assert.equal(
      (
        await db.query(
          "SELECT * FROM public.market_making_completions WHERE scenario_id=$1",
          [synced],
        )
      ).rows.length,
      0,
    );
    await db.exec(
      "RESET ROLE; SELECT set_config('request.jwt.claim.sub','',false); SET ROLE authenticated;",
    );
    await assert.rejects(record("anonymous-attempt"));
    await assert.rejects(
      db.query("SELECT public.sync_market_making_completion($1,$2,$3)", [
        synced,
        "anonymous-sync",
        "2026-01-03",
      ]),
    );
    await db.exec("RESET ROLE; SET ROLE anon;");
    await assert.rejects(record("anonymous-attempt"));
    await assert.rejects(
      db.query("SELECT public.sync_market_making_mark($1,true,$2)", [
        synced,
        "2026-01-03",
      ]),
    );
    await assert.rejects(
      db.query("SELECT * FROM public.market_making_progress"),
    );
  } finally {
    await db.close();
  }
});

test("catalog has 100+100 unique English scoped questions, sources, nonleaking hints and detailed models", () => {
  assert.equal(catalog.length, 200);
  const normalized = (s) => s.toLowerCase().replace(/[^a-z0-9]/g, "");
  for (const key of ["id", "title", "question"])
    assert.equal(
      new Set(catalog.map((s) => normalized(s[key]))).size,
      200,
      key,
    );
  assert.equal(catalog.filter((s) => s.category === "fact").length, 100);
  assert.equal(catalog.filter((s) => s.category === "guesstimate").length, 100);
  const oldNames = new Set(old.map((s) => normalized(s.title)));
  assert.ok(catalog.every((s) => !oldNames.has(normalized(s.title))));
  for (const s of catalog) {
    assert.match(s.id, /^[a-f0-9-]{36}$/);
    assert.ok(Number.isFinite(s.real_value) && s.real_value > 0);
    assert.ok(s.unit && s.difficulty >= 1 && s.difficulty <= 5);
    assert.ok(s.hint.length > 40);
    assert.ok(s.explanation.length > 500);
    assert.ok(
      !s.hint.includes("reference is") && !s.hint.includes("benchmark is"),
    );
    assert.match(s.reference_date, /^\d{4}-\d{2}-\d{2}$/);
    if (s.category === "fact") assert.match(s.source_url, /^https:\/\//);
    else {
      assert.equal(s.source_url, null);
      assert.match(s.explanation, /Explicit assumptions/);
      assert.match(s.explanation, /Calculation and units/);
      assert.match(s.explanation, /not a measured statistic/);
    }
  }
});

test("all Fermi equations parse and typeset with the app offline MathJax renderer", () => {
  const ts = require("typescript");
  const api = {};
  new Function(
    "require",
    "exports",
    ts.transpileModule(read("src/utils/mathTypesetting.ts"), {
      compilerOptions: {
        module: ts.ModuleKind.CommonJS,
        esModuleInterop: true,
      },
    }).outputText,
  )(require, api);
  for (const s of catalog.filter((s) => s.category === "guesstimate")) {
    const formula = s.explanation.match(/\$\$([\s\S]*?)\$\$/)?.[1];
    assert.ok(formula, s.title);
    const rendered = api.typesetMath(formula);
    assert.ok(rendered.width > 0 && rendered.height > 0, s.title);
    assert.ok(!rendered.xml.includes("data-mjx-error"), s.title);
    assert.ok(
      !/\d[eE][+-]\d/.test(formula),
      "scientific notation must use proper TeX: " + s.title,
    );
  }
});
