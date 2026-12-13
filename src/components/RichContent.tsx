import React, { useMemo } from 'react';
import { Text, View, ScrollView, StyleSheet, type TextStyle, type StyleProp } from 'react-native';
import type Token from 'markdown-it/lib/token.mjs';
import { parseRichContent } from '../utils/richContent';
import { MathFormula } from './MathFormula';
import { colors } from '../theme/colors';

interface Props { content: string; color?: string; textStyle?: StyleProp<TextStyle>; compact?: boolean }

export function RichContent({ content, color = colors.text, textStyle, compact = false }: Props) {
  const tokens = useMemo(() => parseRichContent(content), [content]);
  const base: StyleProp<TextStyle> = [styles.text, compact && styles.compact, { color }, textStyle];
  const inlineNodes = (token: Token, key: string): React.ReactNode => {
    const children = token.children ?? [];
    const renderRange = (start: number, stop?: string): [React.ReactNode[], number] => {
      const nodes: React.ReactNode[] = [];
      for (let i = start; i < children.length; i++) {
        const t = children[i]; const k = `${key}-${i}`;
        if (t.type === stop) return [nodes, i];
        if (t.type === 'strong_open' || t.type === 'em_open' || t.type === 's_open') {
          const [inner, end] = renderRange(i + 1, t.type.replace('_open', '_close'));
          nodes.push(<Text key={k} style={t.type === 'strong_open' ? styles.bold : t.type === 'em_open' ? styles.italic : styles.strike}>{inner}</Text>); i = end;
        } else if (t.type === 'code_inline') nodes.push(<Text key={k} style={styles.code}>{t.content}</Text>);
        else if (t.type === 'softbreak') nodes.push(' ');
        else if (t.type === 'hardbreak') nodes.push('\n');
        else if (t.type === 'math_inline') nodes.push(<Text key={k}>{t.content}</Text>);
        else if (t.type === 'text' || t.type === 'html_inline') nodes.push(t.content);
        else if (t.type === 'image') nodes.push(t.content); // no remote asset requests
        // Link labels are readable; untrusted URLs are never opened implicitly.
      }
      return [nodes, children.length];
    };
    if (!children.some(t => t.type === 'math_inline')) return <Text key={key} selectable style={base}>{renderRange(0)[0]}</Text>;
    // Formula runs use SVG as siblings of text, keeping native Text trees valid.
    const runs: React.ReactNode[] = []; let pending: Token[] = [];
    const flush = () => { if (!pending.length) return; const clone = { ...token, children: pending } as Token; pending = []; runs.push(inlineNodes(clone, `${key}-run-${runs.length}`)); };
    children.forEach((t, i) => { if (t.type === 'math_inline') { flush(); runs.push(<MathFormula key={`${key}-math-${i}`} formula={t.content} inline />); } else pending.push(t); });
    flush();
    return <View key={key} style={styles.inlineRow}>{runs}</View>;
  };
  let cursor = 0;
  const renderBlocks = (close?: string): React.ReactNode[] => {
    const out: React.ReactNode[] = [];
    while (cursor < tokens.length) {
      const t = tokens[cursor++]; const key = `block-${cursor}`;
      if (t.type === close) break;
      if (t.type === 'heading_open') {
        const inline = tokens[cursor++]; cursor++;
        const size = t.tag === 'h1' ? 23 : t.tag === 'h2' ? 20 : 17;
        out.push(<View key={key} style={styles.heading}>{<Text selectable style={[base, { fontSize: size, lineHeight: size + 8, fontWeight: '700' }]}>{inline.content.replace(/\*\*/g, '')}</Text>}</View>);
      } else if (t.type === 'paragraph_open') {
        const inline = tokens[cursor++]; cursor++;
        out.push(<View key={key} style={styles.paragraph}>{inlineNodes(inline, `${key}-text`)}</View>);
      } else if (t.type === 'bullet_list_open' || t.type === 'ordered_list_open') {
        const ordered = t.type === 'ordered_list_open'; let ordinal = Number(t.attrGet('start') || 1);
        const items: React.ReactNode[] = [];
        while (cursor < tokens.length && tokens[cursor].type !== t.type.replace('_open', '_close')) {
          const opening = tokens[cursor++];
          if (opening.type !== 'list_item_open') continue;
          const body = renderBlocks('list_item_close');
          items.push(<View key={`${key}-${ordinal}`} style={styles.listItem}><Text style={[base, styles.marker]}>{ordered ? `${ordinal}.` : '•'}</Text><View style={styles.listBody}>{body}</View></View>); ordinal++;
        }
        cursor++; out.push(<View key={key} style={styles.list}>{items}</View>);
      } else if (t.type === 'blockquote_open') out.push(<View key={key} style={styles.quote}>{renderBlocks('blockquote_close')}</View>);
      else if (t.type === 'math_block') out.push(<MathFormula key={key} formula={t.content} />);
      else if (t.type === 'fence' || t.type === 'code_block') out.push(<ScrollView key={key} horizontal style={styles.codeBlock}><Text selectable style={[base, styles.code]}>{t.content.trimEnd()}</Text></ScrollView>);
      else if (t.type === 'hr') out.push(<View key={key} style={styles.rule} />);
      else if (t.type === 'table_open') {
        const rows: React.ReactNode[] = []; let cells: React.ReactNode[] = []; let header = false;
        while (cursor < tokens.length) {
          const cell = tokens[cursor++];
          if (cell.type === 'table_close') break;
          if (cell.type === 'thead_open') header = true;
          if (cell.type === 'thead_close') header = false;
          if (cell.type === 'tr_open') cells = [];
          if (cell.type === 'th_open' || cell.type === 'td_open') {
            const inline = tokens[cursor++]; cursor++;
            cells.push(<View key={`${key}-cell-${cursor}`} style={[styles.cell, header && styles.headerCell]}>{inlineNodes(inline, `${key}-${cursor}`)}</View>);
          }
          if (cell.type === 'tr_close') rows.push(<View key={`${key}-row-${cursor}`} style={styles.tableRow}>{cells}</View>);
        }
        out.push(<ScrollView key={key} horizontal style={styles.table}><View>{rows}</View></ScrollView>);
      } else if (t.type === 'inline') out.push(inlineNodes(t, key));
    }
    return out;
  };
  return <View style={styles.container}>{renderBlocks()}</View>;
}
const styles = StyleSheet.create({
  container: { alignSelf: 'stretch', flexShrink: 1, minWidth: 0 },
  text: { fontSize: 16, lineHeight: 27 }, compact: { fontSize: 15, lineHeight: 25 },
  heading: { marginTop: 16, marginBottom: 8 }, paragraph: { marginBottom: 12 },
  bold: { fontWeight: '700' }, italic: { fontStyle: 'italic' }, strike: { textDecorationLine: 'line-through' },
  code: { fontFamily: 'monospace', backgroundColor: colors.background },
  inlineRow: { flexDirection: 'row', flexWrap: 'wrap', alignItems: 'center', gap: 2 },
  list: { marginBottom: 8 }, listItem: { flexDirection: 'row', alignItems: 'flex-start', gap: 8 },
  marker: { minWidth: 24 }, listBody: { flex: 1, minWidth: 0 },
  quote: { borderLeftWidth: 3, borderLeftColor: colors.primary, paddingLeft: 14, marginVertical: 10 },
  codeBlock: { backgroundColor: colors.background, padding: 12, marginBottom: 12, borderRadius: 8 },
  rule: { height: 1, backgroundColor: colors.border, marginVertical: 16 },
  table: { marginVertical: 12 }, tableRow: { flexDirection: 'row' },
  cell: { width: 180, padding: 10, borderWidth: 1, borderColor: colors.border }, headerCell: { backgroundColor: colors.surfaceLight },
});
