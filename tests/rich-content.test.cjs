const { test } = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const ts = require('typescript');
function load(file) {
  const api = {};
  const code = ts.transpileModule(fs.readFileSync(require.resolve(file), 'utf8'), {
    compilerOptions: { module: ts.ModuleKind.CommonJS, target: ts.ScriptTarget.ES2020, esModuleInterop: true },
  }).outputText;
  new Function('require', 'exports', code)(require, api);
  return api;
}
const { parseRichContent } = load('../src/utils/richContent.ts');
const { typesetMath } = load('../src/utils/mathTypesetting.ts');

test('prices remain text, while explicit inline and block TeX become math', () => {
  const source = '# Proof\n\nJasper gets $7 and Lars gets $4. Inline \\(x^2\\).\n\n$$\n\\frac{720}{11}\n$$';
  const tokens = parseRichContent(source);
  const children = tokens.flatMap(t => t.children || []);
  assert.equal(children.filter(t => t.type === 'math_inline').length, 1);
  assert.ok(children.some(t => t.type === 'text' && t.content.includes('$7 and Lars gets $4')));
  assert.equal(tokens.filter(t => t.type === 'math_block').length, 1);
  assert.equal(tokens.find(t => t.type === 'math_block').content, '\\frac{720}{11}');
});
test('headings, nested lists, tables and literal HTML preserve content safely', () => {
  const tokens = parseRichContent('## Solution\n\n1. **First** step\n   - Nested\n\n| A | B |\n|---|---|\n| 1 | 2 |\n\n<script>alert(1)</script>');
  assert.ok(tokens.some(t => t.type === 'heading_open'));
  assert.ok(tokens.some(t => t.type === 'ordered_list_open'));
  assert.ok(tokens.some(t => t.type === 'bullet_list_open'));
  assert.ok(tokens.some(t => t.type === 'table_open'));
  assert.ok(!tokens.some(t => t.type === 'html_block'));
});
test('all 76 proposed explanations parse without losing the final section', () => {
  const patches = require('../artifacts/brainteasers/approved-content-20261212.json');
  assert.equal(patches.length, 76);
  assert.equal(patches.filter(p => p.after.theme === 'audit:incomplete').length, 8);
  for (const patch of patches) {
    const tokens = parseRichContent(patch.after.explanation);
    assert.ok(tokens.some(t => t.type === 'inline' && t.content === 'Contrôle de la solution'), patch.id);
    assert.ok(patch.after.explanation.length >= 985);
    for (const t of tokens.filter(t => t.type === 'math_block')) {
      const rendered = typesetMath(t.content);
      assert.ok(rendered.xml.startsWith('<svg'));
      assert.ok(rendered.xml.includes('<path'));
      assert.ok(rendered.width > 0 && rendered.height > 0);
      assert.ok(!rendered.xml.includes('data-mjx-error'));
      assert.ok(!rendered.xml.includes('href="http'));
    }
  }
});
test('invalid or excessively long formulas have a controlled failure', () => {
  assert.throws(() => typesetMath('x'.repeat(8001)));
  assert.throws(() => typesetMath('\\thisCommandDoesNotExist{1}'));
});

test('the React renderer retains complete long explanations, equations and table cells', () => {
  const React = require('react');
  const { renderToStaticMarkup } = require('react-dom/server');
  const path = require('node:path');
  const { createRequire } = require('node:module');
  const cache = new Map();
  const host = tag => ({ children, accessibilityLabel }) => React.createElement(tag, { 'aria-label': accessibilityLabel }, children);
  function component(file) {
    file = path.resolve(__dirname, file);
    if (cache.has(file)) return cache.get(file);
    const result = {}; cache.set(file, result);
    const req = createRequire(file);
    const scopedRequire = name => {
      if (name === 'react-native') return { Text: host('span'), View: host('div'), ScrollView: host('div'), StyleSheet: { create: v => v } };
      if (name === 'react-native-svg') return { SvgXml: ({ xml }) => React.createElement('span', { dangerouslySetInnerHTML: { __html: xml } }) };
      if (name.startsWith('.')) {
        const candidate = path.resolve(path.dirname(file), name);
        for (const ext of ['.ts', '.tsx']) if (fs.existsSync(candidate + ext)) return component(candidate + ext);
      }
      return req(name);
    };
    const code = ts.transpileModule(fs.readFileSync(file, 'utf8'), { compilerOptions: { module: ts.ModuleKind.CommonJS, jsx: ts.JsxEmit.ReactJSX, target: ts.ScriptTarget.ES2020, esModuleInterop: true } }).outputText;
    new Function('require', 'exports', code)(scopedRequire, result);
    return result;
  }
  const { RichContent } = component('../src/components/RichContent.tsx');
  const patches = require('../artifacts/brainteasers/approved-content-20261212.json');
  for (const patch of patches) {
    const html = renderToStaticMarkup(React.createElement(RichContent, { content: patch.after.explanation }));
    assert.ok(html.includes('Contrôle de la solution'), patch.id);
    assert.ok(html.includes('Comment présenter le raisonnement'), patch.id);
    if (patch.after.explanation.includes('$$')) assert.ok(html.includes('<svg'), patch.id);
  }
  const table = renderToStaticMarkup(React.createElement(RichContent, { content: '| A | B |\n|---|---|\n| first | **last** |' }));
  assert.ok(table.includes('first') && table.includes('last'));
  const literal = renderToStaticMarkup(React.createElement(RichContent, { content: '<script>alert(1)</script>' }));
  assert.ok(!literal.includes('<script>'));
});
