import React from 'react';
import {
  View,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  ActivityIndicator,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useNavigation } from '@react-navigation/native';
import { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { TrainingStackParamList } from '../../navigation/types';
import { Typography } from '../../components/Typography';
import { Card } from '../../components/Card';
import { colors } from '../../theme/colors';
import { useWeakSpots, PairStat } from '../../hooks/useWeakSpots';

type NavigationProp = NativeStackNavigationProp<TrainingStackParamList, 'WeakSpots'>;

const formatTime = (ms: number) => (ms / 1000).toFixed(1) + 's';

const weaknessColor = (score: number, maxScore: number): string => {
  const ratio = Math.min(score / maxScore, 1);
  if (ratio > 0.75) return '#EF4444'; // red
  if (ratio > 0.5)  return '#F97316'; // orange
  if (ratio > 0.25) return '#EAB308'; // yellow
  return '#22C55E';                    // green
};

const PairCard: React.FC<{
  stat: PairStat;
  rank: number;
  maxScore: number;
  onDrillOne: () => void;
}> = ({ stat, rank, maxScore, onDrillOne }) => {
  const color = weaknessColor(stat.weakness_score, maxScore);
  const barWidth = Math.min((stat.weakness_score / maxScore) * 100, 100);

  return (
    <TouchableOpacity onPress={onDrillOne} activeOpacity={0.75}>
      <View style={styles.pairCard}>
        {/* Rank badge */}
        <View style={[styles.rankBadge, { backgroundColor: color + '25', borderColor: color }]}>
          <Typography variant="captionBold" color={color}>#{rank}</Typography>
        </View>

        {/* Operation */}
        <View style={styles.pairInfo}>
          <Typography variant="bodyBold" color={colors.text}>
            {stat.a} × {stat.b} = {stat.a * stat.b}
          </Typography>

          {/* Weakness bar */}
          <View style={styles.barBg}>
            <View style={[styles.barFill, { width: `${barWidth}%` as any, backgroundColor: color }]} />
          </View>

          <View style={styles.statsRow}>
            <Typography variant="caption" color={colors.textSecondary}>
              ⏱ {formatTime(stat.avg_time_ms)}
            </Typography>
            <Typography variant="caption" color={colors.textSecondary}>
              ✓ {stat.accuracy.toFixed(0)}%
            </Typography>
            <Typography variant="caption" color={colors.textTertiary}>
              {stat.attempts} essais
            </Typography>
          </View>
        </View>

        <Typography variant="caption" color={colors.primary}>Drill →</Typography>
      </View>
    </TouchableOpacity>
  );
};

export const WeakSpotsScreen = () => {
  const navigation = useNavigation<NavigationProp>();
  const { data: spots = [], isLoading } = useWeakSpots(25);

  const maxScore = spots.length > 0 ? spots[0].weakness_score : 1;

  const launchDrill = (pairs: { a: number; b: number }[]) => {
    navigation.navigate('MentalMathQuiz', {
      mode: 'drill',
      durationSeconds: 60,
      drillPairs: pairs,
    });
  };

  const launchAllDrill = () => launchDrill(spots.slice(0, 10).map(s => ({ a: s.a, b: s.b })));

  return (
    <SafeAreaView style={styles.container} edges={['top', 'bottom']}>
      <View style={styles.header}>
        <TouchableOpacity onPress={() => navigation.goBack()} style={styles.backButton}>
          <Typography variant="bodyBold" color={colors.primary}>← Back</Typography>
        </TouchableOpacity>
        <Typography variant="h2" color={colors.text}>🎯 Points Faibles</Typography>
        <Typography variant="body" color={colors.textSecondary}>
          Calculs où tu es le plus lent ou le plus souvent faux
        </Typography>
      </View>

      {isLoading ? (
        <View style={styles.centered}>
          <ActivityIndicator color={colors.primary} size="large" />
        </View>
      ) : spots.length === 0 ? (
        <View style={styles.centered}>
          <Typography variant="h3" color={colors.textSecondary} style={{ textAlign: 'center' }}>
            🎉 Pas encore assez de données{'\n'}
          </Typography>
          <Typography variant="body" color={colors.textTertiary} style={{ textAlign: 'center', marginTop: 8 }}>
            Fais quelques sessions d'entraînement en multiplication pour voir tes points faibles.
          </Typography>
        </View>
      ) : (
        <ScrollView contentContainerStyle={styles.content} showsVerticalScrollIndicator={false}>
          {/* Legend */}
          <Card style={styles.legendCard}>
            <View style={styles.legendRow}>
              {[['#EF4444', 'Très faible'], ['#F97316', 'Faible'], ['#EAB308', 'Moyen'], ['#22C55E', 'Bon']].map(([c, l]) => (
                <View key={l} style={styles.legendItem}>
                  <View style={[styles.legendDot, { backgroundColor: c }]} />
                  <Typography variant="caption" color={colors.textSecondary}>{l}</Typography>
                </View>
              ))}
            </View>
          </Card>

          {/* Drill all button */}
          <TouchableOpacity style={styles.drillAllBtn} onPress={launchAllDrill} activeOpacity={0.85}>
            <Typography variant="bodyBold" color={colors.background}>
              🔥 Driller mon Top 10 — 60s
            </Typography>
          </TouchableOpacity>

          {/* List */}
          {spots.map((stat, i) => (
            <PairCard
              key={`${stat.a}x${stat.b}`}
              stat={stat}
              rank={i + 1}
              maxScore={maxScore}
              onDrillOne={() => launchDrill([{ a: stat.a, b: stat.b }])}
            />
          ))}
        </ScrollView>
      )}
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: colors.background },
  centered: { flex: 1, justifyContent: 'center', alignItems: 'center', padding: 32 },
  header: {
    padding: 20, paddingBottom: 12,
    borderBottomWidth: 1, borderBottomColor: colors.border, gap: 4,
  },
  backButton: { marginBottom: 8 },
  content: { padding: 16, paddingBottom: 40, gap: 10 },

  legendCard: { padding: 12 },
  legendRow: { flexDirection: 'row', justifyContent: 'space-around' },
  legendItem: { flexDirection: 'row', alignItems: 'center', gap: 6 },
  legendDot: { width: 10, height: 10, borderRadius: 5 },

  drillAllBtn: {
    backgroundColor: '#EF4444',
    borderRadius: 14, paddingVertical: 16,
    alignItems: 'center', justifyContent: 'center',
  },

  pairCard: {
    flexDirection: 'row', alignItems: 'center', gap: 12,
    backgroundColor: colors.surface, borderRadius: 14,
    padding: 14, borderWidth: 1, borderColor: colors.border,
  },
  rankBadge: {
    width: 36, height: 36, borderRadius: 10, borderWidth: 1.5,
    alignItems: 'center', justifyContent: 'center',
  },
  pairInfo: { flex: 1, gap: 6 },
  barBg: {
    height: 5, backgroundColor: colors.border, borderRadius: 3, overflow: 'hidden',
  },
  barFill: { height: '100%', borderRadius: 3 },
  statsRow: { flexDirection: 'row', gap: 12 },
});
