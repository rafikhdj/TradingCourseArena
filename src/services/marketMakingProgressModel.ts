import type { Completion } from "./marketMakingModel";

export type MarketProgressEvent = {
  id: string;
  scenarioId: string;
  at: string;
} & (
  { type: "complete"; attemptId: string } | { type: "mark"; completed: boolean }
);
export type MarketProgressCache = {
  version: 1;
  base: Record<string, Completion>;
  pending: MarketProgressEvent[];
  attempts: Record<string, string>;
  syncStatus: "device" | "synced";
};
export const emptyMarketProgress = (): MarketProgressCache => ({
  version: 1,
  base: {},
  pending: [],
  attempts: {},
  syncStatus: "device",
});

export function applyProgressEvent(
  progress: Record<string, Completion>,
  event: MarketProgressEvent,
): Record<string, Completion> {
  const previous = progress[event.scenarioId] ?? {
    scenario_id: event.scenarioId,
    completed: false,
    attempts: 0,
    last_completed_at: null,
  };
  return {
    ...progress,
    [event.scenarioId]: {
      ...previous,
      completed: event.type === "complete" || event.completed,
      attempts: previous.attempts + (event.type === "complete" ? 1 : 0),
      last_completed_at:
        event.type === "complete" || event.completed
          ? event.at
          : previous.last_completed_at,
    },
  };
}
export function projectMarketProgress(cache: MarketProgressCache) {
  return cache.pending.reduce(applyProgressEvent, cache.base);
}
export function enqueueProgress(
  cache: MarketProgressCache,
  event: MarketProgressEvent,
): MarketProgressCache {
  if (event.type === "complete") {
    const previous = cache.attempts[event.attemptId];
    if (previous && previous !== event.scenarioId)
      throw Error("Attempt already belongs to another scenario.");
    if (previous) return cache;
  }
  return {
    ...cache,
    syncStatus: "device",
    pending: [...cache.pending, event],
    attempts:
      event.type === "complete"
        ? { ...cache.attempts, [event.attemptId]: event.scenarioId }
        : cache.attempts,
  };
}
export function parseMarketProgress(raw: string | null): MarketProgressCache {
  if (!raw) return emptyMarketProgress();
  const cache = JSON.parse(raw) as MarketProgressCache;
  if (
    cache.version !== 1 ||
    !cache.base ||
    !cache.attempts ||
    !Array.isArray(cache.pending) ||
    !["device", "synced"].includes(cache.syncStatus)
  )
    throw Error("Saved progress could not be read.");
  // Never silently erase a corrupt cache or discard queued completions.
  for (const [id, p] of Object.entries(cache.base)) {
    if (
      !p ||
      p.scenario_id !== id ||
      typeof p.completed !== "boolean" ||
      !Number.isInteger(p.attempts) ||
      p.attempts < 0
    )
      throw Error("Saved progress could not be read.");
  }
  for (const event of cache.pending) {
    if (
      !event ||
      !event.id ||
      !event.scenarioId ||
      !event.at ||
      !["complete", "mark"].includes(event.type) ||
      (event.type === "complete" && !event.attemptId) ||
      (event.type === "mark" && typeof event.completed !== "boolean")
    )
      throw Error("Saved progress could not be read.");
  }
  return cache;
}
