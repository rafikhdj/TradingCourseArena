import type { MarketMakingTrade } from "../types";
export const MAX_MARKET_ROUNDS = 5;
export const DEFAULT_CHALLENGE_PROBABILITY = 0.25;
export const PNL_DECIMALS = 2;
// Intl uses decimal half-expand rounding, including values such as 2.675 → 2.68.
// Share this between the result display and validation to avoid inconsistent rounding.
export function roundedPnL(value: number): number {
  return Number(value.toLocaleString('en-US', {useGrouping:false,maximumFractionDigits:PNL_DECIMALS}));
}
export function parseMarketNumber(text: string): number | null {
  const normalized = text
    .trim()
    .replace(/\u2212/g, "-")
    .replace(/[\s\u00a0\u202f]/g, "")
    .replace(",", ".");
  if (!/^[+-]?(?:\d+(?:\.\d*)?|\.\d+)$/.test(normalized)) return null;
  const n = Number(normalized);
  return Number.isFinite(n) ? n : null;
}
export function positionOf(trades: MarketMakingTrade[]) {
  return trades.reduce((p, t) => p + (t.userSide === "buy" ? 1 : -1), 0);
}
export function pnlOf(trades: MarketMakingTrade[], fair: number) {
  return trades.reduce(
    (p, t) =>
      p + (t.userSide === "buy" ? fair - t.tradePrice : t.tradePrice - fair),
    0,
  );
}
export function validPnL(input: string, expected: number): boolean {
  const n = parseMarketNumber(input);
  if (n === null || !Number.isFinite(expected)) return false;
  const displayed = roundedPnL(expected);
  const epsilon =
    Number.EPSILON * Math.max(1, Math.abs(expected), Math.abs(n)) * 8;
  return (
    Math.abs(n - displayed) <= epsilon || Math.abs(n - expected) <= epsilon
  );
}
export function randomChallenge(
  probability = DEFAULT_CHALLENGE_PROBABILITY,
  rng = Math.random,
) {
  if (!Number.isFinite(probability) || probability < 0 || probability > 1)
    throw Error("Challenge probability must be between 0 and 1");
  return probability > 0 && rng() < probability;
}
export type MarketState = {
  round: number;
  phase: "quote" | "challenge" | "position";
  trades: MarketMakingTrade[];
  challenged: number[];
  pending?: { bid: number; ask: number };
  matchedMarket?: { bid: number; ask: number };
};
export const initialMarketState = (): MarketState => ({
  round: 1,
  phase: "quote",
  trades: [],
  challenged: [],
});
function execute(
  s: MarketState,
  bid: number,
  ask: number,
  fair: number,
): MarketState {
  if (bid <= fair && fair <= ask)
    return { ...s, pending: undefined, matchedMarket: { bid, ask }, phase: "position" };
  const action = bid > fair ? "yours" : "mine";
  const t: MarketMakingTrade = {
    round: s.round,
    userBid: bid,
    userAsk: ask,
    action,
    tradePrice: action === "mine" ? ask : bid,
    userSide: action === "mine" ? "sell" : "buy",
  };
  return {
    ...s,
    pending: undefined,
    trades: [...s.trades, t],
    round: s.round < MAX_MARKET_ROUNDS ? s.round + 1 : s.round,
    phase: s.round >= MAX_MARKET_ROUNDS ? "position" : "quote",
  };
}
export function submitQuote(
  s: MarketState,
  bid: number,
  ask: number,
  fair: number,
  maxSpread: number,
  probability = DEFAULT_CHALLENGE_PROBABILITY,
  rng = Math.random,
): MarketState {
  if (s.phase !== "quote") return s;
  if (
    ![bid, ask, fair, maxSpread].every(Number.isFinite) ||
    bid < 0 ||
    ask <= bid
  )
    throw Error("Enter a nonnegative bid below the ask.");
  if (((ask - bid) / ((bid + ask) / 2)) * 100 > maxSpread + 1e-10)
    throw Error("Spread exceeds the selected maximum.");
  // The random draw has no access to fair value or execution outcome.
  if (!s.challenged.includes(s.round)) {
    const challenged = [...s.challenged, s.round];
    if (randomChallenge(probability, rng))
      return { ...s, challenged, phase: "challenge", pending: { bid, ask } };
    return execute({ ...s, challenged }, bid, ask, fair);
  }
  return execute(s, bid, ask, fair);
}
export function answerChallenge(
  s: MarketState,
  confirm: boolean,
  fair: number,
): MarketState {
  if (s.phase !== "challenge" || !s.pending) return s;
  return confirm
    ? execute(s, s.pending.bid, s.pending.ask, fair)
    : { ...s, pending: undefined, phase: "quote" };
}
export type Completion = {
  scenario_id: string;
  completed: boolean;
  attempts: number;
  last_completed_at: string | null;
};
export type ScenarioFilter = "all" | "not_played" | "played";
export function filterScenarios<
  T extends { id: string; title: string; question: string; category: string },
>(
  rows: T[],
  progress: Record<string, Completion>,
  category: string,
  status: ScenarioFilter,
  search: string,
) {
  const terms = search.toLowerCase().trim().split(/\s+/).filter(Boolean);
  return rows.filter(
    (s) =>
      (category === "all" || s.category === category) &&
      (status === "all" ||
        Boolean(progress[s.id]?.completed) === (status === "played")) &&
      terms.every((t) =>
        (s.title + " " + s.question).toLowerCase().includes(t),
      ),
  );
}
export function chooseScenario<T extends { id: string }>(
  rows: T[],
  progress: Record<string, Completion>,
  preferUnplayed: boolean,
  rng = Math.random,
): T | undefined {
  const unplayed = rows.filter((s) => !progress[s.id]?.completed);
  const pool = preferUnplayed && unplayed.length ? unplayed : rows;
  return pool.length
    ? pool[Math.min(pool.length - 1, Math.floor(rng() * pool.length))]
    : undefined;
}
