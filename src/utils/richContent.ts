import MarkdownIt from 'markdown-it';

// Only explicit TeX delimiters are accepted. Ordinary prices such as $7 and $4
// remain text. Raw HTML is disabled for all database-supplied content.
const markdown = new MarkdownIt({ html: false, linkify: false, breaks: false });
markdown.inline.ruler.before('escape', 'math_inline', (state, silent) => {
  if (!state.src.startsWith('\\(', state.pos)) return false;
  const end = state.src.indexOf('\\)', state.pos + 2);
  if (end < 0) return false;
  if (!silent) {
    const token = state.push('math_inline', 'math', 0);
    token.content = state.src.slice(state.pos + 2, end);
  }
  state.pos = end + 2;
  return true;
});
markdown.block.ruler.before('fence', 'math_block', (state, start, end, silent) => {
  const line = state.src.slice(state.bMarks[start] + state.tShift[start], state.eMarks[start]).trim();
  if (line !== '$$' && line !== '\\[') return false;
  const close = line === '$$' ? '$$' : '\\]';
  let next = start + 1;
  while (next < end && state.src.slice(state.bMarks[next] + state.tShift[next], state.eMarks[next]).trim() !== close) next++;
  if (next === end) return false;
  if (silent) return true;
  const token = state.push('math_block', 'math', 0);
  token.content = state.getLines(start + 1, next, state.blkIndent, false).trim();
  token.map = [start, next + 1];
  state.line = next + 1;
  return true;
}, { alt: ['paragraph', 'reference', 'blockquote', 'list'] });

export function parseRichContent(content: string) {
  return markdown.parse(String(content ?? '').replace(/\r\n?/g, '\n'), {});
}
