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
async function harness({ user = "alice", fail = false } = {}) {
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
        useRoute: () => ({ params: { scenario, spreadType: "20" } }),
      };
    if (name.endsWith("/Typography")) return { Typography: host("Text") };
    if (name.endsWith("/RichContent"))
      return {
        RichContent: ({ content }) => React.createElement("Text", {}, content),
      };
    if (name.endsWith("/WorkoutCompletion"))
      return { WorkoutCompletion: () => null };
    if (name.endsWith("/useAuth"))
      return { useAuth: () => ({ user: user ? { id: user } : null }) };
    if (name === "@tanstack/react-query")
      return { useQueryClient: () => client };
    if (name.endsWith("/marketMakingProgress"))
      return {
        recordMarketCompletion: async (...a) => {
          records.push(a);
          if (fail) throw Error("offline");
        },
      };
    if (name.endsWith("/marketMakingModel")) return model;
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
    const target = view.root
      .findAllByType("TouchableOpacity")
      .find(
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
  };
}
test("screen manual hints, challenge revise/confirm, zero-trade finish, detailed answer and save/retry lifecycle", async () => {
  const h = await harness({ fail: true });
  const random = Math.random;
  try {
    assert.ok(!h.text().includes(scenario.hint));
    assert.ok(!h.text().includes("ASSUMPTION SECRET"));
    assert.equal(h.records.length, 0);
    await h.press("Toggle optional hint");
    assert.ok(h.text().includes(scenario.hint));
    await h.press("Toggle optional hint");
    await h.input("Market bid", "95");
    await h.input("Market ask", "105");
    Math.random = () => 0;
    await h.press("Submit Market");
    Math.random = random;
    assert.ok(h.text().includes("CHALLENGE"));
    assert.ok(!h.text().includes("real value is"));
    await h.press("No, I want to adjust");
    assert.ok(h.text().includes("ROUND 1/5"));
    assert.equal(h.records.length, 0);
    await h.press("Submit Market");
    assert.ok(h.text().includes("POSITION CHECK"));
    assert.ok(!h.text().includes("ASSUMPTION SECRET"));
    await h.input("Your position", "0");
    await h.press("Submit");
    assert.ok(h.text().includes("real value is 100"));
    await h.input("Your PnL", "0,00");
    await h.press("Submit");
    assert.ok(h.text().includes("ASSUMPTION SECRET"));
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
