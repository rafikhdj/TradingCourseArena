const { test } = require("node:test");
const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");
const ts = require("typescript");
const { createRequire } = require("node:module");
const { PGlite } = require("@electric-sql/pglite");
const catalog = require("../src/data/marketMakingCatalog.json");
const old =
  require("../artifacts/market-making/market_making_scenarios-before.json").rows;
const file = path.resolve(__dirname, "../src/services/marketMakingHints.ts");
const api = {};
new Function(
  "require",
  "exports",
  ts.transpileModule(fs.readFileSync(file, "utf8"), {
    compilerOptions: { module: ts.ModuleKind.CommonJS, esModuleInterop: true },
  }).outputText,
)(createRequire(file), api);
test("all 212 known scenarios have usable hints even when server educational columns are absent", () => {
  for (const s of [...catalog, ...old]) {
    const steps = api.marketHintSteps({ id: s.id });
    assert.ok(steps.length >= 1, s.title);
    if (s.category === "guesstimate" || old.includes(s))
      assert.ok(steps.length >= 3, s.title);
    assert.ok(
      steps.every((t) => typeof t === "string" && t.trim().length > 20),
      s.title,
    );
  }
  for (const s of catalog.filter((s) => s.category === "guesstimate")) {
    assert.ok(
      /\d/.test(s.hint_steps[0]),
      s.title + " needs a concrete numerical anchor",
    );
    assert.ok(
      s.hint_steps.every(
        (t) => !t.includes("settles against") && !t.includes("Fair value:"),
      ),
      s.title,
    );
  }
});
test("progressive seed upgrades do not hide edited server hints or require a schema refresh in the app", () => {
  const s = catalog.find((s) => s.title === "Amsterdam bicycle stock");
  assert.deepEqual(
    api.marketHintSteps({ id: s.id, hint: s.hint, hint_steps: null }),
    s.hint_steps,
  );
  assert.deepEqual(api.marketHintSteps({ id: s.id, hint: "My edited hint" }), [
    "My edited hint",
  ]);
  assert.deepEqual(
    api.marketHintSteps({
      id: s.id,
      hint_steps: ["Server step one", "Server step two"],
    }),
    ["Server step one", "Server step two"],
  );
  assert.deepEqual(api.marketHintSteps({ id: "unknown", hint: null }), []);
  assert.deepEqual(
    api.marketHintSteps({
      id: "unknown",
      hint: "Legacy text hint",
      hint_steps: [],
    }),
    ["Legacy text hint"],
  );
});
test("hint upgrade works on old schema, reruns safely, preserves custom hint arrays and every settlement value", async () => {
  const db = new PGlite();
  try {
    await db.exec(
      "CREATE TABLE public.market_making_scenarios(id uuid PRIMARY KEY,title text,real_value numeric);",
    );
    const rows = [
      old[0],
      catalog.find((s) => s.title === "Amsterdam bicycle stock"),
    ];
    for (const s of rows)
      await db.query(
        "INSERT INTO public.market_making_scenarios VALUES($1,$2,$3)",
        [s.id, s.title, s.real_value],
      );
    const sql = fs.readFileSync(
      path.resolve(
        __dirname,
        "../supabase/20261217_market_making_estimation_hints.sql",
      ),
      "utf8",
    );
    await db.exec(sql);
    await db.exec(sql);
    for (const s of rows) {
      const saved = (
        await db.query(
          "SELECT * FROM public.market_making_scenarios WHERE id=$1",
          [s.id],
        )
      ).rows[0];
      assert.equal(Number(saved.real_value), s.real_value);
      assert.ok(saved.hint_steps.length >= 3);
      assert.ok(saved.hint);
    }
    await db.query(
      "UPDATE public.market_making_scenarios SET hint_steps=ARRAY['Custom editor hint'] WHERE id=$1",
      [rows[0].id],
    );
    await db.exec(sql);
    assert.deepEqual(
      (
        await db.query(
          "SELECT hint_steps FROM public.market_making_scenarios WHERE id=$1",
          [rows[0].id],
        )
      ).rows[0].hint_steps,
      ["Custom editor hint"],
    );
    await db.query("UPDATE public.market_making_scenarios SET hint_steps=NULL,hint='My independently edited text' WHERE id=$1",[rows[1].id]);
    await db.exec(sql);
    const edited=(await db.query('SELECT hint,hint_steps FROM public.market_making_scenarios WHERE id=$1',[rows[1].id])).rows[0];
    assert.equal(edited.hint_steps,null);assert.equal(edited.hint,'My independently edited text');
  } finally {
    await db.close();
  }
});
