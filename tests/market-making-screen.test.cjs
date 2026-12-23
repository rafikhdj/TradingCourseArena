// Component integration: real React hooks and screen event handlers, native host/network adapters stubbed.
const { test } = require("node:test");
const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");
const ts = require("typescript");
const React = require("react");
const { create, act } = require("react-test-renderer");
global.IS_REACT_ACT_ENVIRONMENT = true;
const compile = (file) =>
  ts.transpileModule(fs.readFileSync(file, "utf8"), {
    compilerOptions: {
      module: ts.ModuleKind.CommonJS,
      jsx: ts.JsxEmit.ReactJSX,
      target: ts.ScriptTarget.ES2020,
      esModuleInterop: true,
    },
  }).outputText;
const model = {};
new Function(
  "exports",
  compile(path.resolve(__dirname, "../src/services/marketMakingModel.ts")),
)(model);
const hintApi = {};
const hintFile = path.resolve(
  __dirname,
  "../src/services/marketMakingHints.ts",
);
new Function("require", "exports", compile(hintFile))(
  require("node:module").createRequire(hintFile),
  hintApi,
);
const colors = require("node:vm").runInNewContext("({})");
const host = (name) =>
  React.forwardRef((props, ref) => {
    React.useImperativeHandle(ref, () => ({
      focus() {},
      scrollToEnd() {},
      scrollTo() {},
    }));
    return React.createElement(name, props, props.children);
  });
const rn = Object.fromEntries(
  [
    "View",
    "ScrollView",
    "TouchableOpacity",
    "TextInput",
    "KeyboardAvoidingView",
  ].map((x) => [x, host(x)]),
);
rn.StyleSheet = { create: (x) => x };
rn.Platform = { OS: "web" };
rn.Keyboard = { dismiss() {} };
rn.Alert = { alert() {} };
rn.Linking = { openURL() {} };
const scenario = {
  id: "11111111-1111-4111-8111-111111111111",
  title: "Test market",
  question: "Estimate the target quantity.",
  real_value: 100,
  unit: "units",
  category: "guesstimate",
  predefined_spread: 20,
  hint: "Think about population and frequency.",
  explanation: "Detailed explanation only after calculation. ASSUMPTION SECRET",
};
const plain = (node) => {
  if (typeof node === "string" || typeof node === "number") return String(node);
  if (!node) return "";
  return (node.children || []).map(plain).join("");
};
async function harness({
  user = "alice",
  fail = false,
  gameScenario = scenario,
  storage = "cloud",
  authLoading = false,
  ownerUserId = undefined,
} = {}) {
  const records = [],
    invalidations = [],
    navigations = [];
  const req = (name) => {
    if (name === "react-native") return rn;
    if (name === "react-native-safe-area-context")
      return { SafeAreaView: host("SafeAreaView") };
    if (name === "@react-navigation/native")
      return {
        useNavigation: () => ({
          replace: (...a) => navigations.push(a),
          navigate() {},
          goBack() {},
        }),
        useRoute: () => ({
          params: { scenario: gameScenario, spreadType: "20", ownerUserId },
        }),
      };
    if (name.endsWith("/Typography")) return { Typography: host("Text") };
    if (name.endsWith("/RichContent"))
      return {
        RichContent: ({ content }) => React.createElement("Text", {}, content),
      };
    if (name.endsWith("/WorkoutCompletion"))
      return { WorkoutCompletion: () => null };
    if (name.endsWith("/useAuth"))
      return {
        useAuth: () => ({
          user: user ? { id: user } : null,
          loading: authLoading,
        }),
      };
    if (name === "@tanstack/react-query")
      return { useQueryClient: () => client };
    if (name.endsWith("/marketMakingProgress"))
      return {
        recordMarketCompletion: async (...a) => {
          records.push(a);
          if (fail) throw Error("offline");
          return { storage };
        },
        subscribeMarketProgress: () => () => {},
        readMarketProgress: async () => ({
          syncStatus: storage === "cloud" ? "synced" : "device",
        }),
      };
    if (name.endsWith("/marketMakingModel")) return model;
    if (name.endsWith("/marketMakingHints")) return hintApi;
    if (name.endsWith("/colors")) return { colors };
    return require(name);
  };
  const client = { invalidateQueries: (x) => invalidations.push(x) };
  const api = {};
  new Function(
    "require",
    "exports",
    compile(
      path.resolve(
        __dirname,
        "../src/screens/market-making/MarketMakingGameScreen.tsx",
      ),
    ),
  )(req, api);
  let view;
  await act(async () => {
    view = create(React.createElement(api.MarketMakingGameScreen));
  });
  const text = () => plain(view.toJSON());
  const press = async (label) => {
    const target = view.root.findAllByType("TouchableOpacity").find(
      (n) =>
        plain(
          n.toJSON?.() || {
            children: n
              .findAllByType("Text")
              .map((t) => ({ children: t.children })),
          },
        ) === label || n.props.accessibilityLabel === label,
    );
    assert.ok(target, "button " + label);
    await act(async () => {
      target.props.onPress();
    });
  };
  const input = async (label, value) => {
    const target = view.root
      .findAllByType("TextInput")
      .find(
        (n) =>
          n.props.accessibilityLabel === label || n.props.placeholder === label,
      );
    assert.ok(target, "input " + label);
    await act(async () => {
      target.props.onChangeText(value);
    });
  };
  const cleanup = async () => act(async () => view.unmount());
  return {
    view,
    text,
    press,
    input,
    cleanup,
    records,
    invalidations,
    navigations,
    setFailure: (v) => {
      fail = v;
    },
    setAuth: async (id, loading = false) => {
      user = id;
      authLoading = loading;
      await act(async () =>
        view.update(React.createElement(api.MarketMakingGameScreen)),
      );
    },
  };
}
test("screen manual hints, challenge revise/confirm, zero-trade finish, detailed answer and save/retry lifecycle", async () => {
  const h = await harness({ fail: true });
  const random = Math.random;
  try {
    assert.ok(!h.text().includes(scenario.hint));
    assert.ok(!h.text().includes("ASSUMPTION SECRET"));
    assert.equal(h.records.length, 0);
    await h.press("Toggle estimation help");
    assert.ok(h.text().includes(scenario.hint));
    await h.press("Toggle estimation help");
    await h.input("Market bid", "95");
    await h.input("Market ask", "105");
    Math.random = () => 0;
    await h.press("Submit Market");
    Math.random = random;
    assert.ok(h.text().includes("CHALLENGE"));
    assert.ok(!h.text().includes("Fair value found!"));
    assert.ok(!h.text().includes("real value is"));
    await h.press("No, I want to adjust");
    assert.ok(!h.text().includes("Fair value found!"));
    assert.ok(h.text().includes("ROUND 1/5"));
    assert.equal(h.records.length, 0);
    await h.press("Submit Market");
    assert.ok(h.text().includes("POSITION CHECK"));
    assert.ok(h.text().includes("Fair value found!"));
    assert.ok(!h.text().includes("ASSUMPTION SECRET"));
    await h.input("Your position", "0");
    await h.press("Submit");
    assert.ok(h.text().includes("real value is 100"));
    await h.input("Your PnL", "0,00");
    await h.press("Submit");
    assert.ok(h.text().includes("ASSUMPTION SECRET"));
    assert.ok(h.text().includes("✓ Fair value found!"));
    assert.equal(h.records.length, 1);
    assert.ok(h.text().includes("Retry saving"));
    h.setFailure(false);
    await h.press("Retry saving");
    assert.equal(h.records.length, 2);
    assert.equal(h.records[0][1], h.records[1][1]);
    assert.ok(h.text().includes("progress saved"));
    assert.equal(h.invalidations.length, 1);
    await h.press("Play Again");
    assert.deepEqual(h.navigations, [["MarketMakingSetup"]]);
  } finally {
    Math.random = random;
    await h.cleanup();
  }
});
test("abandoning a screen never saves a completion", async () => {
  const h = await harness();
  await h.cleanup();
  assert.equal(h.records.length, 0);
});

test("interval success includes both fair-value boundaries and remains visible in the final summary", async () => {
  const random = Math.random;
  try {
    for (const fair of [95, 100, 105]) {
      const h = await harness({gameScenario:{...scenario,real_value:fair}});
      try {
        assert.ok(!h.text().includes("Fair value found!"));
        await h.input("Market bid", "95");
        await h.input("Market ask", "105");
        Math.random = () => 0.99;
        await h.press("Submit Market");
        Math.random = random;
        assert.ok(h.text().includes("Fair value found!"));
        assert.ok(h.text().includes("Your interval [95, 105] contains the fair value."));
        assert.ok(h.text().includes("No trade was executed on this quote."));
        assert.ok(h.text().includes("POSITION CHECK"));
        assert.equal(h.records.length, 0);
        assert.ok(!h.text().includes("ASSUMPTION SECRET"));
        await h.input("Your position", "0");
        await h.press("Submit");
        await h.input("Your PnL", "0");
        await h.press("Submit");
        // The transcript is collapsed; success must still be visible.
        assert.ok(h.text().includes("Show trading transcript"));
        assert.ok(h.text().includes("✓ Fair value found!"));
      } finally { await h.cleanup(); }
    }
  } finally { Math.random = random; }
});

test("a matching challenged market succeeds only after confirmation", async () => {
  const random = Math.random;
  const h = await harness();
  try {
    await h.input("Market bid", "95");
    await h.input("Market ask", "105");
    Math.random = () => 0;
    await h.press("Submit Market");
    Math.random = random;
    assert.ok(!h.text().includes("Fair value found!"));
    await h.press("Yes, I'm sure");
    assert.ok(h.text().includes("Fair value found!"));
    assert.ok(h.text().includes("POSITION CHECK"));
    assert.equal(h.records.length, 0);
  } finally { Math.random = random; await h.cleanup(); }
});

test("reaching the execution limit explains why trading ended without claiming an interval success", async () => {
  const random = Math.random;
  const h = await harness();
  try {
    for (let i = 0; i < 5; i++) {
      await h.input("Market bid", "105");
      await h.input("Market ask", "110");
      Math.random = () => 0.99;
      await h.press("Submit Market");
      Math.random = random;
    }
    assert.ok(h.text().includes("5-round limit has been reached"));
    assert.ok(!h.text().includes("Fair value found!"));
    assert.ok(h.text().includes("POSITION CHECK"));
    await h.input("Your position", "5");
    await h.press("Submit");
    await h.input("Your PnL", "-25");
    await h.press("Submit");
    assert.ok(!h.text().includes("✓ Fair value found!"));
  } finally { Math.random = random; await h.cleanup(); }
});

test("Amsterdam progressively reveals population, ownership and interval method without a quote, answer or round change", async () => {
  const amsterdam = require("../src/data/marketMakingCatalog.json").find(
    (s) => s.title === "Amsterdam bicycle stock",
  );
  const h = await harness({ gameScenario: amsterdam });
  try {
    assert.ok(h.text().includes("Need help estimating?"));
    assert.ok(!h.text().includes("941,873"));
    await h.press("Toggle estimation help");
    assert.ok(h.text().includes("941,873"));
    assert.ok(h.text().includes("January 1, 2026"));
    assert.ok(!h.text().includes("0.8 to 1.6"));
    assert.ok(!h.text().includes("bicycles = residents"));
    await h.press("Reveal next estimation hint");
    assert.ok(h.text().includes("0.8 to 1.6"));
    assert.ok(!h.text().includes("bicycles = residents"));
    await h.press("Reveal next estimation hint");
    assert.ok(h.text().includes("bicycles = residents"));
    assert.ok(h.text().includes("divide each result by 1,000,000"));
    assert.ok(!h.text().includes("Fair value:"));
    assert.ok(!h.text().includes("1.1 million bicycles"));
    assert.ok(h.text().includes("ROUND 1/5"));
    assert.equal(h.records.length, 0);
    assert.equal(
      h.view.root
        .findAllByType("TouchableOpacity")
        .filter(
          (n) => n.props.accessibilityLabel === "Reveal next estimation hint",
        ).length,
      0,
    );
    await h.press("Previous estimation hint");
    assert.ok(h.text().includes("0.8 to 1.6"));
    assert.ok(!h.text().includes("bicycles = residents"));
    await h.press("Reveal next estimation hint");
    await h.press("Toggle estimation help");
    assert.ok(!h.text().includes("941,873"));
    await h.press("Toggle estimation help");
    assert.ok(h.text().includes("bicycles = residents"));
  } finally {
    await h.cleanup();
  }
});

test("legacy server rows without educational columns still show estimation help", async () => {
  const legacy =
    require("../artifacts/market-making/market_making_scenarios-before.json")
      .rows[0];
  const h = await harness({ gameScenario: legacy });
  try {
    assert.ok(h.text().includes("Need help estimating?"));
    await h.press("Toggle estimation help");
    assert.ok(h.text().includes("antenna tip"));
    assert.ok(!h.text().includes("80–110"));
    await h.press("Reveal next estimation hint");
    assert.ok(h.text().includes("80–110"));
    assert.equal(h.records.length, 0);
  } finally {
    await h.cleanup();
  }
});
test("screen confirms a challenged quote, executes Yours, and rejects the P&L regression example", async () => {
  const h = await harness({ user: null });
  const random = Math.random;
  try {
    await h.input("Market bid", "104,6");
    await h.input("Market ask", "105.4");
    Math.random = () => 0;
    await h.press("Submit Market");
    Math.random = random;
    assert.ok(!h.text().includes("Yours."));
    await h.press("Yes, I'm sure");
    assert.ok(h.text().includes("Yours."));
    assert.ok(h.text().includes("ROUND 2/5"));
    await h.input("Market bid", "95");
    await h.input("Market ask", "105");
    Math.random = () => 0.99;
    await h.press("Submit Market");
    Math.random = random;
    await h.input("Your position", "1");
    await h.press("Submit");
    await h.input("Your PnL", "-5,6");
    await h.press("Submit");
    await h.press("Show trading transcript");
    assert.ok(h.text().includes("Incorrect"));
    assert.ok(h.text().includes("correct value is -4.6"));
    assert.equal(h.records.length, 0);
    assert.ok(h.text().includes("Sign in to save"));
  } finally {
    Math.random = random;
    await h.cleanup();
  }
});

async function finishFlat(h) {
  const random = Math.random;
  try {
    await h.input("Market bid", "95");
    await h.input("Market ask", "105");
    Math.random = () => 0.99;
    await h.press("Submit Market");
    await h.input("Your position", "0");
    await h.press("Submit");
    await h.input("Your PnL", "0");
    await h.press("Submit");
  } finally {
    Math.random = random;
  }
}
test("completion waits for initial auth loading, then saves locally instead of losing the authenticated result", async () => {
  const h = await harness({ user: null, authLoading: true, storage: "device" });
  try {
    await finishFlat(h);
    assert.equal(h.records.length, 0);
    await h.setAuth("alice");
    assert.equal(h.records.length, 1);
    assert.equal(h.records[0][2], "alice");
    assert.ok(h.text().includes("saved on this device"));
    assert.ok(!h.text().includes("Retry saving"));
    assert.ok(!h.text().includes("database setup"));
  } finally {
    await h.cleanup();
  }
});
test("switching account mid-game cannot credit the result to the next user", async () => {
  const h = await harness({
    user: "alice",
    ownerUserId: "alice",
    storage: "device",
  });
  try {
    await h.setAuth("bob");
    await finishFlat(h);
    assert.equal(h.records.length, 0);
    assert.ok(h.text().includes("same account"));
  } finally {
    await h.cleanup();
  }
});
