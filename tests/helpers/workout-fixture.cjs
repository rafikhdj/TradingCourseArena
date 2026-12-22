const fs = require("node:fs");
const path = require("node:path");
const ts = require("typescript");
const React = require("react");
const { create, act } = require("react-test-renderer");
global.IS_REACT_ACT_ENVIRONMENT = true;
const root = path.resolve(__dirname, "../../src");
function loadSource(relative, mocks = {}, cache = new Map()) {
  const file = path.resolve(root, relative);
  if (cache.has(file)) return cache.get(file);
  const api = {};
  cache.set(file, api);
  const source = ts.transpileModule(fs.readFileSync(file, "utf8"), {
    compilerOptions: {
      module: ts.ModuleKind.CommonJS,
      target: ts.ScriptTarget.ES2020,
      jsx: ts.JsxEmit.ReactJSX,
      esModuleInterop: true,
    },
  }).outputText;
  new Function("require", "exports", source)((name) => {
    if (Object.hasOwn(mocks, name)) return mocks[name];
    if (name.startsWith(".")) {
      const target = path.resolve(path.dirname(file), name);
      for (const ext of [".ts", ".tsx"])
        if (fs.existsSync(target + ext))
          return loadSource(target + ext, mocks, cache);
    }
    return require(name);
  }, api);
  return api;
}
const host = (tag) => (props) =>
  React.createElement(tag, props, props.children);
const native = {
  ...Object.fromEntries(
    [
      "Text",
      "View",
      "ScrollView",
      "TextInput",
      "TouchableOpacity",
      "Switch",
    ].map((k) => [k, host(k)]),
  ),
  StyleSheet: { create: (x) => x },
  AppState: { addEventListener: () => ({ remove() {} }) },
};
const plain = (n) =>
  typeof n === "string" || typeof n === "number"
    ? String(n)
    : n
      ? (n.children ?? []).map(plain).join("")
      : "";
async function renderScreen(Component) {
  let view;
  await act(async () => {
    view = create(React.createElement(Component));
  });
  const buttons = () => view.root.findAllByType("TouchableOpacity");
  const labelOf = (n) =>
    n.props.accessibilityLabel ??
    n
      .findAllByType("Text")
      .map((t) => plain({ children: t.children }))
      .join("");
  const find = (label, index = 0) =>
    buttons().filter((n) => labelOf(n) === label)[index];
  const press = async (label, index = 0) => {
    const b = find(label, index);
    require("node:assert/strict").ok(b, "button " + label);
    require("node:assert/strict").ok(!b.props.disabled, label + " disabled");
    await act(async () => {
      await b.props.onPress();
    });
  };
  const input = async (label, value) => {
    const f = view.root
      .findAllByType("TextInput")
      .find(
        (n) =>
          n.props.accessibilityLabel === label || n.props.placeholder === label,
      );
    require("node:assert/strict").ok(f, "input " + label);
    await act(async () => f.props.onChangeText(value));
  };
  return {
    view,
    find,
    press,
    input,
    text: () => plain(view.toJSON()),
    cleanup: () => act(async () => view.unmount()),
  };
}
module.exports = { loadSource, renderScreen, native, host, React, act };
