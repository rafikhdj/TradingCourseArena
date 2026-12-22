const { test } = require("node:test");
const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");
const ts = require("typescript");
const React = require("react");
const { act, create } = require("react-test-renderer");
global.IS_REACT_ACT_ENVIRONMENT = true;
const compile = (p) =>
  ts.transpileModule(
    fs.readFileSync(path.resolve(__dirname, "../src/" + p), "utf8"),
    {
      compilerOptions: {
        module: ts.ModuleKind.CommonJS,
        target: ts.ScriptTarget.ES2020,
        jsx: ts.JsxEmit.ReactJSX,
        esModuleInterop: true,
      },
    },
  ).outputText;
const model = {};
new Function("exports", compile("services/marketMakingModel.ts"))(model);
const host = (tag) => (props) =>
  React.createElement(tag, props, props.children);
const rows = [
  { id: "a", title: "Alpha", question: "Height?", category: "fact" },
  { id: "b", title: "Beta", question: "Population?", category: "fact" },
  { id: "c", title: "Gamma", question: "Capacity?", category: "guesstimate" },
];
const flat = ({ data, ListHeaderComponent, ListEmptyComponent, renderItem }) =>
  React.createElement(
    "FlatList",
    {},
    ListHeaderComponent,
    data.length
      ? data.map((item) =>
          React.createElement(
            React.Fragment,
            { key: item.id },
            renderItem({ item }),
          ),
        )
      : ListEmptyComponent,
  );
const text = (n) =>
  typeof n === "string" || typeof n === "number"
    ? String(n)
    : n
      ? (n.children ?? []).map(text).join("")
      : "";
async function harness({
  progress = {},
  ready = true,
  error = null,
  params = {},
} = {}) {
  const calls = [],
    launches = [];
  let snapshot = {
    progress,
    ready,
    error,
    syncStatus: "device",
    isSyncing: false,
    isLoading: false,
    retrySync: async () => {},
    mark: { isPending: false, mutate: (args) => calls.push(args) },
  };
  const api = {};
  new Function(
    "require",
    "exports",
    compile("screens/market-making/MarketMakingSetupScreen.tsx"),
  )((name) => {
    if (name === "react-native")
      return {
        View: host("View"),
        TouchableOpacity: host("TouchableOpacity"),
        TextInput: host("TextInput"),
        ActivityIndicator: host("ActivityIndicator"),
        Switch: host("Switch"),
        FlatList: flat,
        StyleSheet: { create: (x) => x },
        Alert: { alert() {} },
      };
    if (name === "react-native-safe-area-context")
      return { SafeAreaView: host("SafeAreaView") };
    if (name === "@react-navigation/native")
      return {
        useNavigation: () => ({
          navigate: (...args) => launches.push(args),
          replace: (...args) => launches.push(args),
          goBack() {},
        }),
        useRoute: () => ({ params }),
      };
    if (name.endsWith("/Typography")) return { Typography: host("Text") };
    if (name.endsWith("/useAuth"))
      return { useAuth: () => ({ user: { id: "alice" } }) };
    if (name.endsWith("/colors")) return { colors: {} };
    if (name.endsWith("/marketMakingModel")) return model;
    if (name.endsWith("/useMarketMakingScenarios"))
      return {
        useMarketMakingScenarios: () => ({
          scenarios: rows,
          loading: false,
          error: null,
        }),
      };
    if (name.endsWith("/useMarketMakingProgress"))
      return { useMarketMakingProgress: () => snapshot };
    return require(name);
  }, api);
  let view;
  await act(async () => {
    view = create(React.createElement(api.MarketMakingSetupScreen));
  });
  const buttons = () => view.root.findAllByType("TouchableOpacity");
  const labelOf = (n) =>
    n.props.accessibilityLabel ??
    n
      .findAllByType("Text")
      .map((t) => text({ children: t.children }))
      .join("");
  const find = (label) => buttons().find((n) => labelOf(n) === label);
  const press = async (label) => {
    const b = find(label);
    assert.ok(b, label);
    assert.ok(!b.props.disabled, label + " disabled");
    await act(async () => b.props.onPress());
  };
  const update = async (patch) => {
    snapshot = { ...snapshot, ...patch };
    await act(async () =>
      view.update(React.createElement(api.MarketMakingSetupScreen)),
    );
  };
  const plays = () =>
    buttons()
      .map(labelOf)
      .filter((label) => label.startsWith("Play "));
  return {
    view,
    press,
    update,
    find,
    plays,
    calls,
    launches,
    text: () => text(view.toJSON()),
    cleanup: () => act(async () => view.unmount()),
  };
}
test("device completion drives Already played, attempts, counts, combined filters and manual toggles", async () => {
  const h = await harness({
    progress: {
      a: {
        scenario_id: "a",
        completed: true,
        attempts: 2,
        last_completed_at: "2026-12-17",
      },
    },
  });
  try {
    assert.ok(h.text().includes("Using progress saved on this device."));
    assert.ok(!h.text().includes("migration"));
    assert.ok(h.text().includes("Overall: 1/3"));
    await h.press("Already played");
    assert.ok(h.plays().includes("Play Alpha"));
    assert.ok(!h.plays().includes("Play Beta"));
    assert.ok(h.text().includes("2 attempts"));
    await h.press("Fact");
    await h.press("Mark not completed: Alpha");
    assert.deepEqual(h.calls, [{ id: "a", completed: false }]);
    await h.update({
      progress: {
        a: {
          scenario_id: "a",
          completed: false,
          attempts: 2,
          last_completed_at: "2026-12-17",
        },
      },
    });
    assert.ok(
      h.text().includes("No completed scenarios saved on this device yet."),
    );
    assert.ok(h.find("Play random scenario").props.disabled);
    await h.press("Show all scenarios");
    assert.equal(
      h.plays().filter((x) => x !== "Play random scenario").length,
      3,
    );
    assert.ok(!h.find("Play random scenario").props.disabled);
  } finally {
    await h.cleanup();
  }
});
test("losing progress while Already played is selected cannot fabricate an empty catalog or block play", async () => {
  const h = await harness({
    progress: {
      a: {
        scenario_id: "a",
        completed: true,
        attempts: 1,
        last_completed_at: null,
      },
    },
  });
  try {
    await h.press("Already played");
    await h.update({
      ready: false,
      progress: {},
      error: Error("Disk unavailable"),
    });
    assert.equal(
      h.plays().filter((x) => x !== "Play random scenario").length,
      3,
    );
    assert.ok(h.find("Already played").props.disabled);
    assert.ok(h.find("All scenarios").props.accessibilityState.selected);
    assert.ok(!h.find("Play random scenario").props.disabled);
    assert.ok(h.text().includes("You can still play all scenarios."));
    assert.ok(!h.text().includes("No scenarios match"));
    assert.ok(!h.text().includes("Overall: 0/3"));
    await h.press("Fact");
    assert.equal(
      h.plays().filter((x) => x !== "Play random scenario").length,
      2,
    );
    await h.press("Play random scenario");
    assert.equal(h.launches[0][0], "MarketMakingGame");
  } finally {
    await h.cleanup();
  }
});

test("workout market settings initialize spread/category/random preference and reach the game", async () => {
  const workout = {
    userId: "alice",
    workoutId: "w",
    stepId: "m",
    day: "2026-12-22",
    attemptId: "attempt",
  };
  const h = await harness({
    params: {
      workout,
      spreadType: "5",
      category: "fact",
      preferUnplayed: false,
    },
  });
  try {
    assert.ok(h.find("5%").props.accessibilityState.selected);
    assert.ok(h.find("Fact").props.accessibilityState.selected);
    assert.equal(h.view.root.findByType("Switch").props.value, false);
    assert.ok(h.plays().includes("Play Alpha"));
    assert.ok(!h.plays().includes("Play Gamma"));
    await h.press("Play Alpha");
    assert.equal(h.launches[0][0], "MarketMakingGame");
    assert.equal(h.launches[0][1].spreadType, "5");
    assert.equal(h.launches[0][1].workout, workout);
  } finally {
    await h.cleanup();
  }
});
