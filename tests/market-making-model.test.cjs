const { test } = require("node:test");
const assert = require("node:assert/strict");
const fs = require("node:fs");
const ts = require("typescript");
const api = {};
new Function(
  "exports",
  ts.transpileModule(
    fs.readFileSync(
      require.resolve("../src/services/marketMakingModel.ts"),
      "utf8",
    ),
    {
      compilerOptions: {
        module: ts.ModuleKind.CommonJS,
        target: ts.ScriptTarget.ES2020,
      },
    },
  ).outputText,
)(api);
const {
  initialMarketState: initial,
  submitQuote: quote,
  answerChallenge: answer,
} = api;
const trade = (side, price) => ({ userSide: side, tradePrice: price });
test("P&L regression: rejects -5.6 for -4.6 and rejects relative one-percent errors", () => {
  for (const s of ["-4.6", "-4,60", " −4,600 "])
    assert.equal(api.validPnL(s, -4.600000000000001), true);
  for (const s of ["-5.6", "-4.61", "-4.599", "NaN", "", "4.6"])
    assert.equal(api.validPnL(s, -4.6), false);
  assert.equal(api.validPnL("9999", 10000), false);
  assert.equal(api.validPnL("2.68", 2.675), true);
  assert.equal(api.validPnL("2.67", 2.675), false);
  assert.equal(api.validPnL("-1.01", -1.005), true);
  assert.equal(api.validPnL("-1.00", -1.005), false);
  assert.equal(api.validPnL("0.30", 0.1 + 0.2), true);
  assert.equal(api.validPnL("0.004", 0), false);
});
test("strict numeric input accepts decimal comma and dot, rejects mixed/invalid formats", () => {
  for (const [s, n] of [
    ["1,25", 1.25],
    ["1.25", 1.25],
    ["1 234,5", 1234.5],
    ["-.5", -0.5],
    ["0", 0],
  ])
    assert.equal(api.parseMarketNumber(s), n);
  for (const s of ["", "1,2.3", "1,234,567", "Infinity", "1abc", "1e3", "--1"])
    assert.equal(api.parseMarketNumber(s), null);
});
test("long, short and flat mark-to-market positions include cash from every trade", () => {
  for (const [trades, position, pnl] of [
    [[trade("buy", 104.6)], 1, -4.6],
    [[trade("sell", 95.4)], -1, -4.6],
    [[trade("buy", 104), trade("sell", 96)], 0, -8],
    [[], 0, 0],
  ]) {
    assert.equal(api.positionOf(trades), position);
    assert.ok(Math.abs(api.pnlOf(trades, 100) - pnl) < 1e-12);
  }
});
test("Yours buys bid, Mine sells ask, inclusive fair boundaries finish with no new trade", () => {
  let s = quote(initial(), 105, 110, 100, 20, 0);
  assert.equal(s.trades[0].action, "yours");
  assert.equal(s.trades[0].tradePrice, 105);
  assert.equal(s.trades[0].userSide, "buy");
  s = quote(initial(), 90, 95, 100, 20, 0);
  assert.equal(s.trades[0].action, "mine");
  assert.equal(s.trades[0].tradePrice, 95);
  assert.equal(s.trades[0].userSide, "sell");
  for (const fair of [95, 100, 105]) {
    s = quote(initial(), 95, 105, fair, 20, 0);
    assert.equal(s.phase, "position");
    assert.equal(s.trades.length, 0);
    assert.deepEqual(s.matchedMarket, { bid: 95, ask: 105 });
  }
});
test("five executions maximum; invalid markets do not consume round or random draws", () => {
  let s = initial();
  for (let i = 0; i < 5; i++) s = quote(s, 105, 110, 100, 20, 0);
  assert.equal(s.round, 5);
  assert.equal(s.phase, "position");
  assert.equal(s.trades.length, 5);
  assert.equal(s.matchedMarket, undefined);
  assert.equal(quote(s, 105, 110, 100, 20, 1), s);
  for (const [bid, ask] of [
    [-1, 2],
    [5, 5],
    [6, 5],
    [1, 100],
    [NaN, 5],
  ])
    assert.throws(() =>
      quote(initial(), bid, ask, 100, 20, 1, () => {
        throw Error("must not sample");
      }),
    );
});
test("challenge outcome is independent of fair value and happens before any execution", () => {
  for (const fair of [1, 100, 1000]) {
    const s = quote(initial(), 95, 105, fair, 20, 0.25, () => 0.1);
    assert.equal(s.phase, "challenge");
    assert.equal(s.trades.length, 0);
    assert.equal(s.round, 1);
    assert.equal(s.matchedMarket, undefined);
    assert.equal(
      answer(s, true, fair).phase,
      fair === 100 ? "position" : "quote",
    );
  }
  let challenged = 0;
  for (let i = 0; i < 1000; i++)
    if (api.randomChallenge(0.25, () => i / 1000)) challenged++;
  assert.equal(challenged, 250);
  assert.equal(
    api.randomChallenge(0.25, () => 0.25),
    false,
  );
  assert.throws(() => api.randomChallenge(1.1));
});
test("revision keeps round, allows next quote to execute, never challenges twice", () => {
  let s = quote(initial(), 95, 105, 100, 20, 1, () => 0);
  const pending = s;
  assert.equal(quote(s, 105, 110, 100, 20, 1), s);
  s = answer(s, false, 100);
  assert.equal(s.round, 1);
  assert.equal(s.trades.length, 0);
  s = quote(s, 105, 110, 100, 20, 1, () => {
    throw Error("second draw forbidden");
  });
  assert.equal(s.round, 2);
  assert.equal(s.trades.length, 1);
  assert.equal(answer(s, true, 100), s);
  assert.equal(pending.pending.bid, 95);
});
test("fair value can be found on the fifth quote without executing a fifth trade", () => {
  let s = initial();
  for (let i = 0; i < 4; i++) s = quote(s, 105, 110, 100, 20, 0);
  s = quote(s, 95, 105, 100, 20, 1, () => 0);
  assert.equal(s.matchedMarket, undefined);
  s = answer(s, true, 100);
  assert.equal(s.phase, "position");
  assert.equal(s.trades.length, 4);
  assert.deepEqual(s.matchedMarket, { bid: 95, ask: 105 });
});
test("combined category/status/search, manual unmark and random replay fallback", () => {
  const rows = [
    { id: "a", title: "Alpha tower", question: "Height?", category: "fact" },
    {
      id: "b",
      title: "Beta tower",
      question: "Capacity?",
      category: "guesstimate",
    },
    { id: "c", title: "Gamma", question: "Height?", category: "fact" },
  ];
  const progress = {
    a: {
      scenario_id: "a",
      completed: true,
      attempts: 2,
      last_completed_at: "2026-01-01",
    },
  };
  assert.deepEqual(
    api.filterScenarios(rows, progress, "fact", "played", "alpha height"),
    [rows[0]],
  );
  assert.deepEqual(
    api.filterScenarios(rows, progress, "fact", "not_played", "height"),
    [rows[2]],
  );
  assert.equal(api.chooseScenario(rows, progress, true, () => 0).id, "b");
  assert.equal(api.chooseScenario([rows[0]], progress, true, () => 0).id, "a");
  assert.equal(api.chooseScenario([], progress, true), undefined);
  progress.a.completed = false;
  assert.equal(
    api.filterScenarios(rows, progress, "fact", "played", "").length,
    0,
  );
});
