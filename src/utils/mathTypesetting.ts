import { mathjax } from 'mathjax-full/js/mathjax.js';
import { TeX } from 'mathjax-full/js/input/tex.js';
import { SVG } from 'mathjax-full/js/output/svg.js';
import { liteAdaptor } from 'mathjax-full/js/adaptors/liteAdaptor.js';
import type { LiteElement } from 'mathjax-full/js/adaptors/lite/Element.js';
import { RegisterHTMLHandler } from 'mathjax-full/js/handlers/html.js';
import 'mathjax-full/js/input/tex/ams/AmsConfiguration.js';
import 'mathjax-full/js/input/tex/newcommand/NewcommandConfiguration.js';

const adaptor = liteAdaptor();
RegisterHTMLHandler(adaptor);
const document = mathjax.document('', {
  InputJax: new TeX({ packages: ['base', 'ams', 'newcommand'], maxBuffer: 8000, maxMacros: 1000 }),
  OutputJax: new SVG({ fontCache: 'none' }),
});
const cache = new Map<string, { xml: string; width: number; height: number }>();

// MathJax's lightweight adaptor needs neither DOM nor network access. Glyphs are
// SVG paths, so the same bundled renderer works on iOS, Android and the web.
export function typesetMath(source: string, display = true) {
  if (source.length > 8000) throw new Error('Formula exceeds the supported size');
  const key = `${display}:${source}`;
  const existing = cache.get(key);
  if (existing) return existing;
  const converted = document.convert(source, { display, em: 18, ex: 9, containerWidth: 680 });
  const svg = adaptor.firstChild(converted) as LiteElement;
  const xml = adaptor.outerHTML(svg);
  if (!xml.startsWith('<svg') || /data-mjx-error=/.test(xml)) throw new Error('Invalid formula');
  const viewBox = adaptor.getAttribute(svg, 'viewBox')?.split(/\s+/).map(Number);
  if (!viewBox || viewBox.length !== 4 || !viewBox.every(Number.isFinite) || viewBox[3] <= 0) throw new Error('Invalid formula dimensions');
  const width = Math.max(12, viewBox[2] * 0.018);
  const height = Math.max(24, viewBox[3] * 0.018);
  const result = { xml, width, height };
  if (cache.size >= 160) cache.delete(cache.keys().next().value!);
  cache.set(key, result);
  return result;
}
