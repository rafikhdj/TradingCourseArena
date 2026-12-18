import AsyncStorage from "@react-native-async-storage/async-storage";
import { supabase } from "./supabaseClient";
import type { Completion } from "./marketMakingModel";
import {
  applyProgressEvent,
  enqueueProgress,
  parseMarketProgress,
  projectMarketProgress,
  type MarketProgressCache,
  type MarketProgressEvent,
} from "./marketMakingProgressModel";

const queues = new Map<string, Promise<unknown>>();
const syncs = new Map<string, Promise<void>>();
const listeners = new Map<string, Set<() => void>>();
const keyOf = (userId: string) => "market-making-progress-v1:" + userId;
function notify(userId: string) {
  for (const listener of listeners.get(userId) ?? []) listener();
}
export function subscribeMarketProgress(userId: string, listener: () => void) {
  const set = listeners.get(userId) ?? new Set();
  listeners.set(userId, set);
  set.add(listener);
  return () => {
    set.delete(listener);
    if (!set.size) listeners.delete(userId);
  };
}
// Only disk operations are serialized: a slow cloud request must never block local saving.
function updateCache(
  userId: string,
  change?: (cache: MarketProgressCache) => MarketProgressCache,
): Promise<MarketProgressCache> {
  if (!userId) return Promise.reject(Error("Sign in to save progress."));
  const operation = (queues.get(userId) ?? Promise.resolve())
    .catch(() => undefined)
    .then(async () => {
      const cache = parseMarketProgress(
        await AsyncStorage.getItem(keyOf(userId)),
      );
      const next = change ? change(cache) : cache;
      if (next !== cache) {
        await AsyncStorage.setItem(keyOf(userId), JSON.stringify(next));
        notify(userId);
      }
      return next;
    });
  queues.set(userId, operation);
  const clear = () => {
    if (queues.get(userId) === operation) queues.delete(userId);
  };
  void operation.then(clear, clear);
  return operation;
}
export async function readMarketProgress(userId: string) {
  const cache = await updateCache(userId);
  return {
    progress: projectMarketProgress(cache),
    syncStatus: cache.syncStatus,
    pendingCount: cache.pending.length,
  };
}
async function bounded<T>(
  request: PromiseLike<T>,
  controller?: AbortController,
): Promise<T> {
  let timer: ReturnType<typeof setTimeout> | undefined;
  try {
    return await Promise.race([
      Promise.resolve(request),
      new Promise<never>((_, reject) => {
        timer = setTimeout(() => {
          controller?.abort();
          reject(Error("Sync timed out."));
        }, 5000);
      }),
    ]);
  } finally {
    if (timer) clearTimeout(timer);
  }
}
async function sync(userId: string) {
  try {
    const {
      data: { session },
      error: sessionError,
    } = await bounded(supabase.auth.getSession());
    if (sessionError || session?.user.id !== userId)
      throw Error("Session changed.");
    // Pin every request to the verified account token. An account switch cannot send
    // another user's queued events through the singleton client's new session.
    const token = session.access_token;
    const {
      data: { user },
      error: authError,
    } = await bounded(supabase.auth.getUser(token));
    if (authError || user?.id !== userId) throw Error("Session changed.");
    const request = async <T>(builder: {
      setHeader: (name: string, value: string) => any;
    }) => {
      const controller = new AbortController();
      const result = (await bounded(
        builder
          .setHeader("Authorization", "Bearer " + token)
          .abortSignal(controller.signal),
        controller,
      )) as { data: T | null; error: unknown };
      if (result.error) throw result.error;
      return result.data;
    };
    const fetchProgress = async () => {
      const rows: Completion[] = [];
      for (let offset = 0; ; offset += 500) {
        const page = await request<Completion[]>(
          supabase
            .from("market_making_progress")
            .select("*")
            .eq("user_id", userId)
            .order("scenario_id")
            .range(offset, offset + 499),
        );
        rows.push(...(page ?? []));
        if (!page || page.length < 500) break;
      }
      return Object.fromEntries(
        rows.map((row) => [row.scenario_id, row]),
      ) as Record<string, Completion>;
    };
    const remote = await fetchProgress();
    const before = await updateCache(userId);
    const completed = new Map<string, string>();
    const attempts = before.pending
      .filter(
        (
          event,
        ): event is MarketProgressEvent & {
          type: "complete";
          attemptId: string;
        } => event.type === "complete",
      )
      .map((event) => event.attemptId);
    // A previous response may have been lost AFTER commit. Remove those pending
    // attempts before merging server totals, otherwise the UI would double-count.
    for (let offset = 0; offset < attempts.length; offset += 100) {
      const ledger = await request<
        { attempt_id: string; scenario_id: string }[]
      >(
        supabase
          .from("market_making_completions")
          .select("attempt_id,scenario_id")
          .eq("user_id", userId)
          .in("attempt_id", attempts.slice(offset, offset + 100)),
      );
      for (const event of ledger ?? [])
        completed.set(event.attempt_id, event.scenario_id);
    }
    await updateCache(userId, (cache) => ({
      ...cache,
      base: remote,
      pending: cache.pending.filter((event) => {
        if (event.type !== "complete" || !completed.has(event.attemptId))
          return true;
        if (completed.get(event.attemptId) !== event.scenarioId)
          throw Error("Attempt already belongs to another scenario.");
        return false;
      }),
    }));
    for (;;) {
      const cache = await updateCache(userId);
      const event = cache.pending[0];
      if (!event) break;
      if (event.type === "complete")
        await request(
          supabase.rpc("sync_market_making_completion", {
            p_scenario_id: event.scenarioId,
            p_attempt_id: event.attemptId,
            p_completed_at: event.at,
          }),
        );
      else
        await request(
          supabase.rpc("sync_market_making_mark", {
            p_scenario_id: event.scenarioId,
            p_completed: event.completed,
            p_marked_at: event.at,
          }),
        );
      await updateCache(userId, (current) => ({
        ...current,
        base: applyProgressEvent(current.base, event),
        pending: current.pending.filter((p) => p.id !== event.id),
      }));
    }
    const latest = await fetchProgress();
    await updateCache(userId, (cache) => ({
      ...cache,
      base: latest,
      syncStatus: cache.pending.length ? "device" : "synced",
    }));
    return true;
  } catch {
    // Cloud/schema/auth failures preserve both the cached history and durable outbox.
    // A disk failure still propagates, so the app never claims an unsuccessful save.
    await updateCache(userId, (cache) =>
      cache.syncStatus === "device"
        ? cache
        : { ...cache, syncStatus: "device" },
    );
    return false;
  }
}
export function syncMarketProgress(userId: string): Promise<void> {
  const running = syncs.get(userId);
  if (running) return running;
  const operation = sync(userId).then(async (success) => {
    if (syncs.get(userId) === operation) syncs.delete(userId);
    if (success && (await readMarketProgress(userId)).pendingCount)
      startSync(userId);
  });
  syncs.set(userId, operation);
  const clear = () => {
    if (syncs.get(userId) === operation) syncs.delete(userId);
  };
  void operation.then(clear, clear);
  return operation;
}
function startSync(userId: string) {
  void syncMarketProgress(userId).catch(() => undefined);
}
export async function recordMarketCompletion(
  scenarioId: string,
  attemptId: string,
  userId: string,
) {
  const cache = await updateCache(userId, (previous) =>
    enqueueProgress(previous, {
      type: "complete",
      id: "attempt:" + attemptId,
      scenarioId,
      attemptId,
      at: new Date().toISOString(),
    }),
  );
  startSync(userId);
  return {
    storage:
      cache.pending.length || cache.syncStatus === "device"
        ? ("device" as const)
        : ("cloud" as const),
  };
}
export async function setMarketCompletion(
  scenarioId: string,
  completed: boolean,
  userId: string,
) {
  await updateCache(userId, (previous) =>
    enqueueProgress(previous, {
      type: "mark",
      id: `mark:${Date.now()}:${Math.random().toString(36).slice(2)}`,
      scenarioId,
      completed,
      at: new Date().toISOString(),
    }),
  );
  startSync(userId);
}
