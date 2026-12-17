import React, { useMemo } from 'react';
import { ScrollView, Text, View, StyleSheet } from 'react-native';
import { SvgXml } from 'react-native-svg';
import { typesetMath } from '../utils/mathTypesetting';
import { colors } from '../theme/colors';

export function MathFormula({ formula, inline = false }: { formula: string; inline?: boolean }) {
  const result = useMemo(() => {
    try { return typesetMath(formula, !inline); } catch { return null; }
  }, [formula, inline]);
  if (!result) return <Text selectable style={styles.fallback}>{formula}</Text>;
  const image = <SvgXml xml={result.xml} width={result.width} height={result.height} color={colors.text} />;
  if (inline) return <View accessible accessibilityLabel={formula} style={styles.inline}>{image}</View>;
  return (
    <View style={styles.panel} accessible accessibilityLabel={`Formule : ${formula}`}>
      <ScrollView horizontal showsHorizontalScrollIndicator contentContainerStyle={styles.scroll}>
        {image}
      </ScrollView>
    </View>
  );
}
const styles = StyleSheet.create({
  panel: { backgroundColor: colors.background, borderWidth: 1, borderColor: colors.border, borderRadius: 10, paddingVertical: 16, marginVertical: 8, maxWidth: '100%' },
  scroll: { paddingHorizontal: 16, alignItems: 'center', minWidth: '100%' },
  inline: { paddingHorizontal: 3, justifyContent: 'center' },
  fallback: { color: colors.text, fontSize: 16, lineHeight: 25 },
});
