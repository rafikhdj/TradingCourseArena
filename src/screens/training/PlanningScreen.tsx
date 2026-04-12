import React, { useState, useEffect } from 'react';
import {
  View,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  TextInput,
  ActivityIndicator,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useNavigation } from '@react-navigation/native';
import { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { TrainingStackParamList } from '../../navigation/types';
import { Typography } from '../../components/Typography';
import { Card } from '../../components/Card';
import { colors } from '../../theme/colors';
import {
  PLANNING_BLOCKS,
  DAY_TYPE_LABELS,
  SUBJECT_COLORS,
  SUBJECT_LABELS,
  DayType,
  Block,
} from '../../utils/planningData';
import { usePlanningProgress, usePlanningHistory } from '../../hooks/usePlanningProgress';

type NavigationProp = NativeStackNavigationProp<TrainingStackParamList, 'Planning'>;

const DAY_TYPES: DayType[] = ['bureau', 'teletravail', 'weekend'];

const formatDate = (): string =>
  new Date().toLocaleDateString('fr-FR', {
    weekday: 'long',
    day: 'numeric',
    month: 'long',
  });

export const PlanningScreen = () => {
  const navigation = useNavigation<NavigationProp>();
  const { todaySession, isLoading, persist } = usePlanningProgress();
  const { data: history = [] } = usePlanningHistory(14);

  // ── Local state (optimistic — updates immediately on press) ──────────────
  const [activeDayType, setActiveDayType] = useState<DayType>('bureau');
  const [completedBlocks, setCompletedBlocks] = useState<string[]>([]);
  const [zetamachScore, setZetamachScore] = useState<number | null>(null);
  const [zetamachInput, setZetamachInput] = useState<string>('');
  const [zetamachSaved, setZetamachSaved] = useState(false);
  const [initialised, setInitialised] = useState(false);

  // Sync from server once when session loads (first time only)
  useEffect(() => {
    if (!isLoading && !initialised) {
      if (todaySession) {
        setActiveDayType((todaySession.day_type as DayType) ?? 'bureau');
        setCompletedBlocks(todaySession.completed_blocks ?? []);
        setZetamachScore(todaySession.zetamach_score ?? null);
        if (todaySession.zetamach_score != null) {
          setZetamachInput(String(todaySession.zetamach_score));
        }
      }
      setInitialised(true);
    }
  }, [isLoading, todaySession, initialised]);

  // ── Derived values ────────────────────────────────────────────────────────
  const blocks: Block[] = PLANNING_BLOCKS[activeDayType];
  const completedCount = blocks.filter((b) => completedBlocks.includes(b.id)).length;
  const totalDuration = blocks.reduce((acc, b) => acc + b.duration, 0);
  const completedDuration = blocks
    .filter((b) => completedBlocks.includes(b.id))
    .reduce((acc, b) => acc + b.duration, 0);
  const progressPct =
    totalDuration > 0 ? Math.round((completedDuration / totalDuration) * 100) : 0;

  // ── Handlers (update local state immediately, persist in background) ──────
  const handleSetDayType = (dt: DayType) => {
    setActiveDayType(dt);
    persist(dt, completedBlocks, zetamachScore);
  };

  const handleToggleBlock = (blockId: string) => {
    setCompletedBlocks((prev) => {
      const next = prev.includes(blockId)
        ? prev.filter((b) => b !== blockId)
        : [...prev, blockId];
      persist(activeDayType, next, zetamachScore);
      return next;
    });
  };

  const handleSaveZetamach = () => {
    const val = parseInt(zetamachInput, 10);
    if (!isNaN(val)) {
      setZetamachScore(val);
      persist(activeDayType, completedBlocks, val);
      setZetamachSaved(true);
      setTimeout(() => setZetamachSaved(false), 2000);
    }
  };

  // ── Render ────────────────────────────────────────────────────────────────
  return (
    <SafeAreaView style={styles.container} edges={['top', 'bottom']}>
      {/* Header */}
      <View style={styles.header}>
        <TouchableOpacity onPress={() => navigation.goBack()} style={styles.backButton}>
          <Typography variant="bodyBold" color={colors.primary}>
            ← Back
          </Typography>
        </TouchableOpacity>
        <Typography variant="h2" color={colors.text}>
          Planning
        </Typography>
        <Typography variant="body" color={colors.textSecondary} style={styles.dateText}>
          {formatDate()}
        </Typography>
      </View>

      <ScrollView
        style={styles.scroll}
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
      >
        {/* Day type pills */}
        <View style={styles.pills}>
          {DAY_TYPES.map((dt) => (
            <TouchableOpacity
              key={dt}
              style={[styles.pill, activeDayType === dt && styles.pillActive]}
              onPress={() => handleSetDayType(dt)}
              activeOpacity={0.7}
            >
              <Typography
                variant="captionBold"
                color={activeDayType === dt ? colors.background : colors.textSecondary}
              >
                {DAY_TYPE_LABELS[dt]}
              </Typography>
            </TouchableOpacity>
          ))}
        </View>

        {/* Progress */}
        <Card style={styles.progressCard}>
          <View style={styles.progressHeader}>
            <Typography variant="bodyBold" color={colors.text}>
              {completedCount}/{blocks.length} blocs
            </Typography>
            <Typography
              variant="bodyBold"
              color={progressPct === 100 ? colors.correct : colors.primary}
            >
              {progressPct}%
            </Typography>
          </View>
          <View style={styles.progressBar}>
            <View style={[styles.progressFill, { width: `${progressPct}%` as any }]} />
          </View>
          <Typography variant="caption" color={colors.textSecondary} style={styles.progressSub}>
            {completedDuration} / {totalDuration} min prévues
          </Typography>
        </Card>

        {/* Block list */}
        {isLoading && !initialised ? (
          <ActivityIndicator color={colors.primary} style={{ marginTop: 24 }} />
        ) : (
          blocks.map((block) => {
            const done = completedBlocks.includes(block.id);
            const subjectColor = SUBJECT_COLORS[block.subject];
            return (
              <TouchableOpacity
                key={block.id}
                activeOpacity={0.75}
                onPress={() => handleToggleBlock(block.id)}
                style={[styles.blockCard, done && styles.blockCardDone]}
              >
                <View style={[styles.blockAccent, { backgroundColor: subjectColor }]} />
                <View style={styles.blockBody}>
                  <View style={styles.blockTop}>
                    <View style={styles.blockMeta}>
                      <View
                        style={[styles.subjectBadge, { backgroundColor: subjectColor + '25' }]}
                      >
                        <Typography variant="captionBold" color={subjectColor}>
                          {SUBJECT_LABELS[block.subject]}
                        </Typography>
                      </View>
                      <Typography variant="caption" color={colors.textTertiary}>
                        {block.time} · {block.duration} min
                      </Typography>
                    </View>
                    <View
                      style={[
                        styles.checkbox,
                        done && { borderColor: subjectColor, backgroundColor: subjectColor },
                      ]}
                    >
                      {done && (
                        <Typography variant="captionBold" color={colors.background}>
                          ✓
                        </Typography>
                      )}
                    </View>
                  </View>
                  <Typography
                    variant="bodyBold"
                    color={done ? colors.textTertiary : colors.text}
                    style={done ? styles.strikethrough : undefined}
                  >
                    {block.label}
                  </Typography>
                  <Typography
                    variant="caption"
                    color={done ? colors.textTertiary : colors.textSecondary}
                  >
                    {block.note}
                  </Typography>
                </View>
              </TouchableOpacity>
            );
          })
        )}

        {/* Zetamach */}
        <Card style={styles.zetamachCard}>
          <Typography variant="bodyBold" color={colors.text} style={styles.zetamachTitle}>
            Score Zetamach du jour
          </Typography>
          <Typography variant="caption" color={colors.textSecondary} style={styles.zetamachSub}>
            Ton nombre de bonnes réponses en sprint mental math
          </Typography>
          <View style={styles.zetamachRow}>
            <TextInput
              style={styles.zetamachInput}
              value={zetamachInput}
              onChangeText={setZetamachInput}
              keyboardType="number-pad"
              placeholder="—"
              placeholderTextColor={colors.textTertiary}
              maxLength={3}
            />
            <TouchableOpacity
              style={[styles.zetamachButton, zetamachSaved && styles.zetamachButtonSaved]}
              onPress={handleSaveZetamach}
            >
              <Typography variant="bodyBold" color={colors.background}>
                {zetamachSaved ? '✓ Saved' : 'Save'}
              </Typography>
            </TouchableOpacity>
          </View>
          {zetamachScore != null && (
            <Typography variant="caption" color={colors.textTertiary} style={{ marginTop: 8 }}>
              Enregistré : {zetamachScore}
            </Typography>
          )}
        </Card>

        {/* ── Historique 14 jours ── */}
        {history.length > 0 && (
          <View style={styles.historySection}>
            <Typography variant="h3" color={colors.text} style={styles.historyTitle}>
              Historique (14 jours)
            </Typography>

            {/* Zetamach stats summary */}
            {(() => {
              const withScore = history.filter((s) => s.zetamach_score != null);
              if (withScore.length === 0) return null;
              const best = Math.max(...withScore.map((s) => s.zetamach_score!));
              const avg = Math.round(
                withScore.reduce((a, s) => a + s.zetamach_score!, 0) / withScore.length
              );
              return (
                <Card style={styles.statsSummaryCard}>
                  <Typography variant="captionBold" color={colors.textSecondary} style={{ marginBottom: 10 }}>
                    Zetamach
                  </Typography>
                  <View style={styles.statsRow}>
                    <View style={styles.statBox}>
                      <Typography variant="h2" color={'#F59E0B'}>{best}</Typography>
                      <Typography variant="caption" color={colors.textSecondary}>Record</Typography>
                    </View>
                    <View style={styles.statDivider} />
                    <View style={styles.statBox}>
                      <Typography variant="h2" color={colors.primary}>{avg}</Typography>
                      <Typography variant="caption" color={colors.textSecondary}>Moyenne</Typography>
                    </View>
                    <View style={styles.statDivider} />
                    <View style={styles.statBox}>
                      <Typography variant="h2" color={colors.text}>{withScore.length}</Typography>
                      <Typography variant="caption" color={colors.textSecondary}>Sessions</Typography>
                    </View>
                  </View>
                </Card>
              );
            })()}

            {/* Day-by-day list */}
            {history.map((session) => {
              const dayType = (session.day_type ?? 'bureau') as DayType;
              const allBlocks = PLANNING_BLOCKS[dayType];
              const done = (session.completed_blocks ?? []).length;
              const total = allBlocks.length;
              const pct = total > 0 ? Math.round((done / total) * 100) : 0;
              const dateLabel = new Date(session.date + 'T12:00:00').toLocaleDateString('fr-FR', {
                weekday: 'short', day: 'numeric', month: 'short',
              });
              return (
                <View key={session.id} style={styles.historyRow}>
                  <View style={styles.historyLeft}>
                    <Typography variant="bodyBold" color={colors.text} style={{ textTransform: 'capitalize' }}>
                      {dateLabel}
                    </Typography>
                    <Typography variant="caption" color={colors.textSecondary}>
                      {DAY_TYPE_LABELS[dayType]} · {done}/{total} blocs
                    </Typography>
                  </View>
                  <View style={styles.historyRight}>
                    {session.zetamach_score != null && (
                      <View style={styles.zetamachBadge}>
                        <Typography variant="captionBold" color={'#F59E0B'}>
                          ⚡ {session.zetamach_score}
                        </Typography>
                      </View>
                    )}
                    <View style={styles.historyPctWrap}>
                      <Typography
                        variant="captionBold"
                        color={pct === 100 ? colors.correct : pct >= 60 ? colors.primary : colors.textTertiary}
                      >
                        {pct}%
                      </Typography>
                    </View>
                  </View>
                </View>
              );
            })}
          </View>
        )}
      </ScrollView>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: colors.background },
  header: { paddingHorizontal: 24, paddingTop: 8, paddingBottom: 16 },
  backButton: { marginBottom: 12 },
  dateText: { marginTop: 4, textTransform: 'capitalize' },
  scroll: { flex: 1 },
  scrollContent: { paddingHorizontal: 24, paddingBottom: 100, gap: 12 },

  pills: {
    flexDirection: 'row',
    backgroundColor: colors.surface,
    borderRadius: 12,
    padding: 4,
    gap: 4,
    marginBottom: 4,
  },
  pill: { flex: 1, paddingVertical: 10, alignItems: 'center', borderRadius: 9 },
  pillActive: { backgroundColor: colors.primary },

  progressCard: { gap: 8 },
  progressHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  progressBar: { height: 6, backgroundColor: colors.border, borderRadius: 3, overflow: 'hidden' },
  progressFill: { height: '100%', backgroundColor: colors.primary, borderRadius: 3 },
  progressSub: { textAlign: 'center' },

  blockCard: {
    flexDirection: 'row',
    backgroundColor: colors.surface,
    borderRadius: 14,
    overflow: 'hidden',
    borderWidth: 1,
    borderColor: colors.border,
  },
  blockCardDone: { opacity: 0.5 },
  blockAccent: { width: 4 },
  blockBody: { flex: 1, padding: 14, gap: 4 },
  blockTop: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    marginBottom: 4,
  },
  blockMeta: { gap: 4, flex: 1 },
  subjectBadge: {
    borderRadius: 6,
    paddingHorizontal: 8,
    paddingVertical: 2,
    alignSelf: 'flex-start',
  },
  strikethrough: { textDecorationLine: 'line-through' },
  checkbox: {
    width: 24,
    height: 24,
    borderRadius: 6,
    borderWidth: 2,
    borderColor: colors.border,
    alignItems: 'center',
    justifyContent: 'center',
    marginLeft: 12,
  },

  zetamachCard: { marginTop: 4 },
  zetamachTitle: { marginBottom: 2 },
  zetamachSub: { marginBottom: 12 },
  zetamachRow: { flexDirection: 'row', gap: 12, alignItems: 'center' },
  zetamachInput: {
    backgroundColor: colors.surfaceLight,
    borderRadius: 10,
    borderWidth: 1,
    borderColor: colors.border,
    paddingHorizontal: 16,
    paddingVertical: 12,
    color: colors.text,
    fontSize: 24,
    fontWeight: '700',
    width: 80,
    textAlign: 'center',
  },
  zetamachButton: {
    flex: 1,
    backgroundColor: colors.primary,
    borderRadius: 10,
    paddingVertical: 14,
    alignItems: 'center',
  },
  zetamachButtonSaved: { backgroundColor: colors.correct },

  // History
  historySection: { gap: 8 },
  historyTitle: { marginBottom: 4 },
  statsSummaryCard: { marginBottom: 4 },
  statsRow: {
    flexDirection: 'row',
    justifyContent: 'space-around',
    alignItems: 'center',
  },
  statBox: { alignItems: 'center', gap: 4, flex: 1 },
  statDivider: { width: 1, height: 36, backgroundColor: colors.border },
  historyRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    backgroundColor: colors.surface,
    borderRadius: 12,
    padding: 14,
    borderWidth: 1,
    borderColor: colors.border,
  },
  historyLeft: { gap: 2, flex: 1 },
  historyRight: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  zetamachBadge: {
    backgroundColor: '#F59E0B20',
    borderRadius: 8,
    paddingHorizontal: 8,
    paddingVertical: 3,
  },
  historyPctWrap: {
    minWidth: 36,
    alignItems: 'flex-end',
  },
});
