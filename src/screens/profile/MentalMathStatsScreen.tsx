import React, { useMemo } from 'react';
import {
  View,
  StyleSheet,
  ScrollView,
  ActivityIndicator,
  Dimensions,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useNavigation } from '@react-navigation/native';
import { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { ProfileStackParamList } from '../../navigation/types';
import { Button } from '../../components/Button';
import { Typography } from '../../components/Typography';
import { Card } from '../../components/Card';
import { colors } from '../../theme/colors';
import { useAuth } from '../../hooks/useAuth';
import { useMentalMathSessions } from '../../hooks/useMentalMathSessions';
import { useMentalMathStats, useMentalMathSessionGraph } from '../../hooks/useMentalMathAttempts';
import { MentalMathSession, MentalMathStatRow } from '../../types';

type NavigationProp = NativeStackNavigationProp<ProfileStackParamList, 'MentalMathStats'>;

const { width: SCREEN_WIDTH } = Dimensions.get('window');
const CHART_WIDTH = SCREEN_WIDTH - 80;
const CHART_HEIGHT = 180;
const CHART_PADDING = 30;

// ========================================
// Score Evolution Chart
// ========================================
const ScoreChart: React.FC<{
  data: { label: string; value: number }[];
  title: string;
  color: string;
}> = ({ data, title, color }) => {
  if (data.length === 0) {
    return (
      <View style={styles.chartEmpty}>
        <Typography variant="body" color={colors.textSecondary}>
          No data yet
        </Typography>
      </View>
    );
  }

  const maxValue = Math.max(...data.map((d) => d.value), 1);
  const minValue = Math.min(...data.map((d) => d.value), 0);
  const range = maxValue - minValue || 1;

  const visibleData = data.slice(-10);

  const points = visibleData.map((d, index) => ({
    x:
      CHART_PADDING +
      (index / Math.max(visibleData.length - 1, 1)) * (CHART_WIDTH - 2 * CHART_PADDING),
    y:
      CHART_HEIGHT -
      CHART_PADDING -
      ((d.value - minValue) / range) * (CHART_HEIGHT - 2 * CHART_PADDING),
    value: d.value,
    label: d.label,
  }));

  return (
    <View style={styles.chartWrapper}>
      <Typography variant="bodyBold" color={colors.text} style={styles.chartTitle}>
        {title}
      </Typography>

      <View style={[styles.chartArea, { width: CHART_WIDTH, height: CHART_HEIGHT + 30 }]}>
        {/* Y-axis labels */}
        <View style={[styles.yAxis, { height: CHART_HEIGHT - 2 * CHART_PADDING, top: CHART_PADDING }]}>
          <Typography variant="caption" color={colors.textTertiary}>
            {Math.ceil(maxValue)}
          </Typography>
          <Typography variant="caption" color={colors.textTertiary}>
            {Math.round((maxValue + minValue) / 2)}
          </Typography>
          <Typography variant="caption" color={colors.textTertiary}>
            {Math.floor(minValue)}
          </Typography>
        </View>

        {/* Grid lines */}
        {[0, 0.5, 1].map((ratio) => {
          const y = CHART_PADDING + ratio * (CHART_HEIGHT - 2 * CHART_PADDING);
          return (
            <View
              key={ratio}
              style={[styles.gridLine, { top: y, left: 28, right: 0 }]}
            />
          );
        })}

        {/* Lines + points */}
        {points.map((point, index) => {
          const elements = [];
          if (index > 0) {
            const prev = points[index - 1];
            const dx = point.x - prev.x;
            const dy = point.y - prev.y;
            const length = Math.sqrt(dx * dx + dy * dy);
            const angle = Math.atan2(dy, dx) * (180 / Math.PI);
            elements.push(
              <View
                key={`line-${index}`}
                style={{
                  position: 'absolute',
                  left: prev.x,
                  top: prev.y - 1,
                  width: length,
                  height: 2,
                  transformOrigin: 'left center',
                  transform: [{ rotate: `${angle}deg` }],
                  backgroundColor: color,
                  borderRadius: 1,
                }}
              />
            );
          }
          elements.push(
            <View
              key={`point-${index}`}
              style={{
                position: 'absolute',
                left: point.x - 5,
                top: point.y - 5,
                width: 10,
                height: 10,
                borderRadius: 5,
                backgroundColor: color,
                borderWidth: 2,
                borderColor: colors.background,
                zIndex: 10,
              }}
            />
          );
          return elements;
        })}

        {/* X-axis labels */}
        <View style={styles.xAxisRow}>
          {visibleData.length <= 5
            ? visibleData.map((d, i) => (
                <Typography key={i} variant="caption" color={colors.textTertiary} style={styles.xLabel}>
                  {d.label}
                </Typography>
              ))
            : [0, Math.floor(visibleData.length / 2), visibleData.length - 1].map((i) => (
                <Typography key={i} variant="caption" color={colors.textTertiary} style={styles.xLabel}>
                  {visibleData[i]?.label}
                </Typography>
              ))}
        </View>
      </View>

      {/* Summary */}
      <View style={styles.chartSummary}>
        <Typography variant="caption" color={colors.textSecondary}>
          Sessions: {data.length} • Max: {Math.max(...data.map((d) => d.value))} • Avg:{' '}
          {Math.round(data.reduce((sum, d) => sum + d.value, 0) / data.length)}
        </Typography>
      </View>
    </View>
  );
};

// ========================================
// Stats Table
// ========================================
const StatsTable: React.FC<{ stats: MentalMathStatRow[] }> = ({ stats }) => {
  if (stats.length === 0) {
    return (
      <Card style={styles.tableCard}>
        <Typography variant="body" color={colors.textSecondary} style={{ textAlign: 'center', padding: 20 }}>
          Play some games to see your detailed stats!
        </Typography>
      </Card>
    );
  }

  const capitalize = (s: string) => s.charAt(0).toUpperCase() + s.slice(1);

  const operatorLabel = (row: MentalMathStatRow): string => {
    const base = capitalize(row.operator);
    if (row.operator === 'multiplication' && row.mult_size) {
      return `${base} ${row.mult_size}`;
    }
    return base;
  };

  return (
    <Card style={styles.tableCard}>
      <Typography variant="bodyBold" color={colors.text} style={styles.tableTitle}>
        Performance Breakdown
      </Typography>

      {/* Header row */}
      <View style={styles.tableHeader}>
        <View style={styles.colOp}>
          <Typography variant="captionBold" color={colors.textTertiary}>Opération</Typography>
        </View>
        <View style={styles.colGap}>
          <Typography variant="captionBold" color={colors.textTertiary}>Gap</Typography>
        </View>
        <View style={styles.colAttempts}>
          <Typography variant="captionBold" color={colors.textTertiary}>Essais</Typography>
        </View>
        <View style={styles.colTime}>
          <Typography variant="captionBold" color={colors.textTertiary}>Moy. temps</Typography>
        </View>
        <View style={styles.colPct}>
          <Typography variant="captionBold" color={colors.textTertiary}>Réussite</Typography>
        </View>
      </View>

      {/* Data rows */}
      {stats.map((row, index) => {
        const correctPct = row.user_avg_correct_pct;
        const pctColor =
          correctPct >= 90 ? colors.correct : correctPct >= 70 ? '#FFA500' : colors.incorrect;

        return (
          <View
            key={index}
            style={[styles.tableRow, index % 2 === 0 && styles.tableRowEven]}
          >
            <View style={styles.colOp}>
              <Typography variant="caption" color={colors.text}>
                {operatorLabel(row)}
              </Typography>
            </View>
            <View style={styles.colGap}>
              <Typography variant="caption" color={colors.textSecondary}>
                {row.has_gap ? 'Oui' : 'Non'}
              </Typography>
            </View>
            <View style={styles.colAttempts}>
              <Typography variant="caption" color={colors.textSecondary}>
                {row.attempt_count ?? '—'}
              </Typography>
            </View>
            <View style={styles.colTime}>
              <Typography variant="caption" color={colors.text}>
                {row.user_avg_time.toFixed(1)}s
              </Typography>
            </View>
            <View style={styles.colPct}>
              <Typography variant="captionBold" color={pctColor}>
                {correctPct.toFixed(1)}%
              </Typography>
            </View>
          </View>
        );
      })}
    </Card>
  );
};

// ========================================
// Main Screen
// ========================================
export const MentalMathStatsScreen = () => {
  const navigation = useNavigation<NavigationProp>();
  const { user } = useAuth();
  const { data: sessions, isLoading: sessionsLoading } = useMentalMathSessions(user?.id);
  const { data: detailedStats, isLoading: statsLoading } = useMentalMathStats(user?.id);
  const { data: sessionGraph, isLoading: graphLoading } = useMentalMathSessionGraph(user?.id);

  const isLoading = sessionsLoading || statsLoading || graphLoading;

  // Group sessions by duration for the charts
  const sessionsByDuration = useMemo(() => {
    if (!sessions) return { 60: [], 120: [], 180: [] };
    const grouped: Record<number, MentalMathSession[]> = { 60: [], 120: [], 180: [] };
    sessions.forEach((s) => {
      if (grouped[s.duration_seconds]) grouped[s.duration_seconds].push(s);
    });
    return grouped;
  }, [sessions]);

  const chartData60 = useMemo(
    () =>
      sessionsByDuration[60].map((s, i) => ({
        label: `#${i + 1}`,
        value: s.correct_count,
      })),
    [sessionsByDuration]
  );

  const chartData120 = useMemo(
    () =>
      sessionsByDuration[120].map((s, i) => ({
        label: `#${i + 1}`,
        value: s.correct_count,
      })),
    [sessionsByDuration]
  );

  const chartData180 = useMemo(
    () =>
      sessionsByDuration[180].map((s, i) => ({
        label: `#${i + 1}`,
        value: s.correct_count,
      })),
    [sessionsByDuration]
  );

  if (isLoading) {
    return (
      <SafeAreaView style={styles.container} edges={['top', 'bottom']}>
        <View style={styles.centerContainer}>
          <ActivityIndicator color={colors.primary} size="large" />
          <Typography variant="body" color={colors.textSecondary}>
            Loading stats...
          </Typography>
        </View>
      </SafeAreaView>
    );
  }

  const hasAnySessions =
    chartData60.length > 0 || chartData120.length > 0 || chartData180.length > 0;

  return (
    <SafeAreaView style={styles.container} edges={['top', 'bottom']}>
      <ScrollView contentContainerStyle={styles.content} showsVerticalScrollIndicator={false}>
        <View style={styles.header}>
          <Typography variant="h2" color={colors.primary} style={styles.title}>
            Mental Math Stats
          </Typography>
          <Typography variant="caption" color={colors.textTertiary}>
            Track your progress over time
          </Typography>
        </View>

        {/* Score evolution charts */}
        {hasAnySessions && (
          <View style={styles.section}>
            <Typography variant="h3" color={colors.text} style={styles.sectionTitle}>
              Score Evolution
            </Typography>

            {chartData60.length > 0 && (
              <Card style={styles.chartCard}>
                <ScoreChart data={chartData60} title="60 seconds" color={colors.primary} />
              </Card>
            )}
            {chartData120.length > 0 && (
              <Card style={styles.chartCard}>
                <ScoreChart data={chartData120} title="120 seconds" color="#4ECDC4" />
              </Card>
            )}
            {chartData180.length > 0 && (
              <Card style={styles.chartCard}>
                <ScoreChart data={chartData180} title="180 seconds" color="#FF6B6B" />
              </Card>
            )}
          </View>
        )}

        {/* Detailed stats table */}
        <View style={styles.section}>
          <Typography variant="h3" color={colors.text} style={styles.sectionTitle}>
            Detailed Stats
          </Typography>
          <StatsTable stats={detailedStats || []} />
        </View>

        {!hasAnySessions && (!detailedStats || detailedStats.length === 0) && (
          <Card style={styles.emptyCard}>
            <Typography variant="body" color={colors.textSecondary} style={{ textAlign: 'center' }}>
              No statistics available yet. Play Mental Math games to see your performance!
            </Typography>
          </Card>
        )}

        <Button
          title="Go Back"
          onPress={() => navigation.goBack()}
          variant="secondary"
          size="large"
          fullWidth
          style={styles.backButton}
        />
      </ScrollView>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: colors.background,
  },
  content: {
    padding: 20,
    paddingBottom: 100,
  },
  centerContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    gap: 16,
  },
  header: {
    marginBottom: 24,
    alignItems: 'center',
  },
  title: {
    marginBottom: 4,
  },
  section: {
    marginBottom: 24,
  },
  sectionTitle: {
    marginBottom: 12,
  },
  // Chart styles
  chartCard: {
    padding: 16,
    marginBottom: 12,
  },
  chartWrapper: {
    alignItems: 'center',
  },
  chartTitle: {
    marginBottom: 12,
    textAlign: 'center',
  },
  chartArea: {
    position: 'relative',
    overflow: 'hidden',
  },
  yAxis: {
    position: 'absolute',
    left: 0,
    width: 26,
    justifyContent: 'space-between',
    zIndex: 5,
  },
  gridLine: {
    position: 'absolute',
    height: 1,
    backgroundColor: colors.border,
    opacity: 0.3,
  },
  xAxisRow: {
    position: 'absolute',
    bottom: 0,
    left: CHART_PADDING,
    right: CHART_PADDING,
    flexDirection: 'row',
    justifyContent: 'space-between',
  },
  xLabel: {
    textAlign: 'center',
  },
  chartSummary: {
    marginTop: 8,
    alignItems: 'center',
  },
  chartEmpty: {
    padding: 40,
    alignItems: 'center',
  },
  // Table styles
  tableCard: {
    padding: 0,
    overflow: 'hidden',
  },
  tableTitle: {
    padding: 16,
    paddingBottom: 8,
  },
  tableHeader: {
    flexDirection: 'row',
    paddingVertical: 10,
    paddingHorizontal: 12,
    backgroundColor: colors.primary + '15',
    borderBottomWidth: 1,
    borderBottomColor: colors.border,
  },
  tableRow: {
    flexDirection: 'row',
    paddingVertical: 12,
    paddingHorizontal: 12,
    borderBottomWidth: 1,
    borderBottomColor: colors.border,
  },
  tableRowEven: {
    backgroundColor: colors.surfaceLight,
  },
  colOp: {
    flex: 3,
    justifyContent: 'center',
  },
  colGap: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  colAttempts: {
    flex: 1.2,
    justifyContent: 'center',
    alignItems: 'center',
  },
  colTime: {
    flex: 1.8,
    justifyContent: 'center',
    alignItems: 'center',
  },
  colPct: {
    flex: 1.5,
    justifyContent: 'center',
    alignItems: 'center',
  },
  // Other
  emptyCard: {
    padding: 24,
    marginBottom: 24,
  },
  backButton: {
    marginTop: 8,
  },
});
