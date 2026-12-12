import React, { useState } from 'react';
import {
  View,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  ActivityIndicator,
  Dimensions,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useNavigation } from '@react-navigation/native';
import { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { TrainingStackParamList } from '../../navigation/types';
import { Typography } from '../../components/Typography';
import { colors } from '../../theme/colors';
import { useMultiplicationHeatmap } from '../../hooks/useWeakSpots';

type NavigationProp = NativeStackNavigationProp<TrainingStackParamList, 'MentalMathHeatmap'>;

const SCREEN_W = Dimensions.get('window').width;

type SizeConfig = { label: string; min: number; max: number; cellSize: number };
const SIZE_CONFIGS: SizeConfig[] = [
  { label: '1×1  (2–12)',  min: 2,  max: 12, cellSize: Math.floor((SCREEN_W - 64) / 11) },
  { label: '1×2  (2–19)', min: 2,  max: 19, cellSize: Math.floor((SCREEN_W - 64) / 18) },
];

// ms → hex color (green ↔ red scale)
const timeToColor = (avgMs: number | null): string => {
  if (avgMs === null) return colors.surfaceLight;
  if (avgMs < 3000)  return '#166534'; // very fast (dark green)
  if (avgMs < 5000)  return '#15803D'; // fast
  if (avgMs < 7000)  return '#CA8A04'; // medium (amber)
  if (avgMs < 10000) return '#C2410C'; // slow (orange-red)
  return '#991B1B';                    // very slow (dark red)
};

const textColorFor = (avgMs: number | null): string =>
  avgMs === null ? colors.textTertiary : '#FFFFFF';

export const MentalMathHeatmapScreen = () => {
  const navigation = useNavigation<NavigationProp>();
  const [sizeIdx, setSizeIdx] = useState(0);
  const config = SIZE_CONFIGS[sizeIdx];

  const { data: cells = [], isLoading } = useMultiplicationHeatmap(config.min, config.max);

  const rows = Array.from(
    { length: config.max - config.min + 1 },
    (_, i) => config.min + i,
  );

  // Stats
  const withData = cells.filter(c => c.avg_time_ms !== null);
  const avgTime = withData.length > 0
    ? withData.reduce((s, c) => s + c.avg_time_ms!, 0) / withData.length
    : null;
  const slowestCell = withData.length > 0
    ? withData.reduce((m, c) => c.avg_time_ms! > m.avg_time_ms! ? c : m)
    : null;
  const fastestCell = withData.length > 0
    ? withData.reduce((m, c) => c.avg_time_ms! < m.avg_time_ms! ? c : m)
    : null;

  const cellSize = config.cellSize;
  const labelSize = 20;

  const getCell = (a: number, b: number) =>
    cells.find(c => c.a === a && c.b === b);

  return (
    <SafeAreaView style={styles.container} edges={['top', 'bottom']}>
      <View style={styles.header}>
        <TouchableOpacity onPress={() => navigation.goBack()} style={styles.backButton}>
          <Typography variant="bodyBold" color={colors.primary}>← Back</Typography>
        </TouchableOpacity>
        <Typography variant="h2" color={colors.text}>🌡 Heatmap Multiplication</Typography>
        <Typography variant="body" color={colors.textSecondary}>
          Vert = rapide · Ambre = moyen · Rouge = lent · Gris = pas de données
        </Typography>
      </View>

      {/* Size tabs */}
      <View style={styles.tabs}>
        {SIZE_CONFIGS.map((sc, i) => (
          <TouchableOpacity
            key={sc.label}
            style={[styles.tab, i === sizeIdx && styles.tabActive]}
            onPress={() => setSizeIdx(i)}
          >
            <Typography
              variant="captionBold"
              color={i === sizeIdx ? colors.background : colors.text}
            >
              {sc.label}
            </Typography>
          </TouchableOpacity>
        ))}
      </View>

      {isLoading ? (
        <View style={styles.centered}>
          <ActivityIndicator color={colors.primary} size="large" />
        </View>
      ) : (
        <ScrollView showsVerticalScrollIndicator={false}>
          {/* Summary stats */}
          {withData.length > 0 && (
            <View style={styles.statsRow}>
              <View style={styles.statBox}>
                <Typography variant="captionBold" color={colors.textSecondary}>Moy.</Typography>
                <Typography variant="bodyBold" color={colors.text}>
                  {(avgTime! / 1000).toFixed(1)}s
                </Typography>
              </View>
              {fastestCell && (
                <View style={styles.statBox}>
                  <Typography variant="captionBold" color={colors.textSecondary}>+ Rapide</Typography>
                  <Typography variant="bodyBold" color="#22C55E">
                    {fastestCell.a}×{fastestCell.b}
                  </Typography>
                </View>
              )}
              {slowestCell && (
                <View style={styles.statBox}>
                  <Typography variant="captionBold" color={colors.textSecondary}>+ Lent</Typography>
                  <Typography variant="bodyBold" color="#EF4444">
                    {slowestCell.a}×{slowestCell.b}
                  </Typography>
                </View>
              )}
              <View style={styles.statBox}>
                <Typography variant="captionBold" color={colors.textSecondary}>Données</Typography>
                <Typography variant="bodyBold" color={colors.text}>
                  {withData.length}/{cells.length}
                </Typography>
              </View>
            </View>
          )}

          {/* Grid */}
          <ScrollView horizontal showsHorizontalScrollIndicator={false} style={styles.gridScroll}>
            <View style={{ padding: 12 }}>
              {/* Column headers */}
              <View style={styles.gridRow}>
                <View style={{ width: labelSize, height: cellSize }} />
                {rows.map(b => (
                  <View key={b} style={[styles.headerCell, { width: cellSize, height: labelSize }]}>
                    <Typography variant="caption" color={colors.textTertiary}
                      style={{ fontSize: Math.max(8, cellSize * 0.35) }}>
                      {b}
                    </Typography>
                  </View>
                ))}
              </View>

              {/* Rows */}
              {rows.map(a => (
                <View key={a} style={styles.gridRow}>
                  {/* Row label */}
                  <View style={[styles.rowLabel, { width: labelSize, height: cellSize }]}>
                    <Typography variant="caption" color={colors.textTertiary}
                      style={{ fontSize: Math.max(8, cellSize * 0.35) }}>
                      {a}
                    </Typography>
                  </View>
                  {rows.map(b => {
                    const cell = getCell(a, b);
                    const bg = timeToColor(cell?.avg_time_ms ?? null);
                    const txt = textColorFor(cell?.avg_time_ms ?? null);
                    const hasData = cell && cell.avg_time_ms !== null;
                    return (
                      <View
                        key={b}
                        style={[
                          styles.cell,
                          { width: cellSize, height: cellSize, backgroundColor: bg },
                        ]}
                      >
                        {hasData && (
                          <Typography
                            style={{ fontSize: Math.max(6, cellSize * 0.28), color: txt, fontWeight: '700' }}
                          >
                            {(cell!.avg_time_ms! / 1000).toFixed(1)}
                          </Typography>
                        )}
                      </View>
                    );
                  })}
                </View>
              ))}
            </View>
          </ScrollView>

          {/* Legend */}
          <View style={styles.legend}>
            {[
              ['#166534', '< 3s'],
              ['#15803D', '< 5s'],
              ['#CA8A04', '< 7s'],
              ['#C2410C', '< 10s'],
              ['#991B1B', '> 10s'],
              [colors.surfaceLight, 'Pas de données'],
            ].map(([bg, label]) => (
              <View key={label} style={styles.legendItem}>
                <View style={[styles.legendSwatch, { backgroundColor: bg }]} />
                <Typography variant="caption" color={colors.textSecondary}>{label}</Typography>
              </View>
            ))}
          </View>
        </ScrollView>
      )}
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: colors.background },
  centered: { flex: 1, justifyContent: 'center', alignItems: 'center' },
  header: {
    padding: 20, paddingBottom: 12,
    borderBottomWidth: 1, borderBottomColor: colors.border, gap: 4,
  },
  backButton: { marginBottom: 8 },

  tabs: {
    flexDirection: 'row', padding: 12, gap: 8,
    borderBottomWidth: 1, borderBottomColor: colors.border,
  },
  tab: {
    flex: 1, paddingVertical: 8, alignItems: 'center',
    borderRadius: 10, backgroundColor: colors.surface,
    borderWidth: 1, borderColor: colors.border,
  },
  tabActive: {
    backgroundColor: colors.primary, borderColor: colors.primary,
  },

  statsRow: {
    flexDirection: 'row', justifyContent: 'space-around',
    paddingVertical: 12, marginHorizontal: 12,
    backgroundColor: colors.surface, borderRadius: 12,
    marginTop: 12, borderWidth: 1, borderColor: colors.border,
  },
  statBox: { alignItems: 'center', gap: 2 },

  gridScroll: { marginTop: 8 },
  gridRow: { flexDirection: 'row', gap: 1, marginBottom: 1 },
  headerCell: { alignItems: 'center', justifyContent: 'center' },
  rowLabel: { alignItems: 'center', justifyContent: 'center' },
  cell: {
    borderRadius: 3, alignItems: 'center', justifyContent: 'center',
    margin: 0.5,
  },

  legend: {
    flexDirection: 'row', flexWrap: 'wrap', gap: 10,
    padding: 16, justifyContent: 'center',
  },
  legendItem: { flexDirection: 'row', alignItems: 'center', gap: 6 },
  legendSwatch: {
    width: 16, height: 16, borderRadius: 3,
    borderWidth: 1, borderColor: colors.border,
  },
});
