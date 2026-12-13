import React from 'react';
import { View, StyleSheet, ScrollView, ActivityIndicator, TouchableOpacity } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useNavigation, useFocusEffect } from '@react-navigation/native';
import { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { TrainingStackParamList } from '../../navigation/types';
import { Typography } from '../../components/Typography';
import { Card } from '../../components/Card';
import { TopicButton } from '../../components/TopicButton';
import { colors } from '../../theme/colors';
import { Topic } from '../../types';
import { useLeaderboard, useUserRank } from '../../hooks/useLeaderboard';
import { useAuth } from '../../hooks/useAuth';
import { useDailyProgress } from '../../hooks/useDailyProgress';
import { useTopicDailyProgress } from '../../hooks/useTopicDailyProgress';
import { usePlanningProgress } from '../../hooks/usePlanningProgress';
import { PLANNING_BLOCKS } from '../../utils/planningData';

type NavigationProp = NativeStackNavigationProp<TrainingStackParamList, 'Training'>;

export const TrainingScreen = () => {
  const navigation = useNavigation<NavigationProp>();
  const { user } = useAuth();
  const { data: leaderboard, isLoading: leaderboardLoading } = useLeaderboard(5);
  const { data: userRank, isLoading: rankLoading } = useUserRank(user?.id);
  const { data: daily, refetch: refetchDaily } = useDailyProgress();
  const { data: topicDone, refetch: refetchTopics } = useTopicDailyProgress();
  const { todaySession } = usePlanningProgress();

  // Planning progress summary
  const planningDayType = (todaySession?.day_type ?? 'bureau') as 'bureau' | 'teletravail' | 'weekend';
  const planningBlocks = PLANNING_BLOCKS[planningDayType];
  const planningDone = (todaySession?.completed_blocks ?? []).length;
  const planningTotal = planningBlocks.length;

  // Force fresh data every time this screen comes into focus
  useFocusEffect(
    React.useCallback(() => {
      refetchTopics();
      refetchDaily();
    }, [refetchTopics, refetchDaily])
  );

  const handleTopicPress = (topic: Topic) => {
    if (topic === 'mental_math') {
      navigation.navigate('MentalMathMode');
    } else if (topic === 'derivatives') {
      navigation.navigate('DerivativesMode');
    } else {
      // probability + brainteaser → mode selector (Entraînement / Cours)
      navigation.navigate('TopicMode', { topic });
    }
  };

  return (
    <SafeAreaView style={styles.container} edges={['top']}>
      <ScrollView contentContainerStyle={styles.content} showsVerticalScrollIndicator={false}>
        <View style={styles.header}>
          <Typography variant="h1" color={colors.primary} style={styles.title}>
            TradingCourseArena
          </Typography>
        </View>

        <TouchableOpacity style={[styles.marketMakingCard, {marginBottom: 24}]} onPress={() => navigation.navigate('Workouts')}>
          <View style={styles.marketMakingInfo}><Typography variant="h3">Daily Workouts</Typography><Typography variant="caption" color={colors.textSecondary}>Create your recurring training routine</Typography></View>
          <Typography variant="bodyBold" color={colors.primary}>→</Typography>
        </TouchableOpacity>
        {/* Daily Training Card */}
        <TouchableOpacity
          style={[
            styles.dailyCard,
            daily?.completedToday && styles.dailyCardDone,
          ]}
          onPress={() => navigation.navigate('DailyTrainingSetup')}
          activeOpacity={0.7}
        >
          <View style={styles.dailyHeader}>
            <View style={styles.dailyHeaderLeft}>
              <Typography variant="h3">
                {daily?.completedToday ? '✅' : '⚡'}
              </Typography>
              <View>
                <Typography variant="bodyBold" color={colors.text}>
                  Daily Training
                </Typography>
                <Typography variant="caption" color={colors.textSecondary}>
                  {daily?.completedToday
                    ? 'Completed today — train again?'
                    : 'Start your daily session'}
                </Typography>
              </View>
            </View>
            <Typography variant="bodyBold" color={colors.primary}>→</Typography>
          </View>

          {/* Stats row */}
          <View style={styles.dailyStats}>
            <View style={styles.dailyStat}>
              <Typography variant="h3" color={daily?.streak && daily.streak > 0 ? '#FF9500' : colors.textTertiary}>
                {daily?.streak || 0}
              </Typography>
              <Typography variant="caption" color={colors.textSecondary}>
                Streak
              </Typography>
            </View>
            <View style={styles.dailyStatDivider} />
            <View style={styles.dailyStat}>
              <Typography variant="h3" color={colors.text}>
                {daily?.totalSessions || 0}
              </Typography>
              <Typography variant="caption" color={colors.textSecondary}>
                Sessions
              </Typography>
            </View>
            <View style={styles.dailyStatDivider} />
            <View style={styles.dailyStat}>
              <Typography variant="h3" color={daily?.todayBest ? colors.correct : colors.textTertiary}>
                {daily?.todayBest
                  ? `${Math.round((daily.todayBest.correct_answers / daily.todayBest.total_questions) * 100)}%`
                  : '—'}
              </Typography>
              <Typography variant="caption" color={colors.textSecondary}>
                Today Best
              </Typography>
            </View>
          </View>

          {/* Streak fire indicators */}
          {daily?.streak && daily.streak > 0 ? (
            <View style={styles.streakRow}>
              {Array.from({ length: Math.min(daily.streak, 7) }).map((_, i) => (
                <View key={i} style={styles.streakDot} />
              ))}
              {daily.streak > 7 && (
                <Typography variant="caption" color="#FF9500">
                  +{daily.streak - 7}
                </Typography>
              )}
            </View>
          ) : null}
        </TouchableOpacity>

        {/* Planning Card */}
        <TouchableOpacity
          style={styles.planningCard}
          onPress={() => navigation.navigate('Planning')}
          activeOpacity={0.7}
        >
          <View style={styles.planningLeft}>
            <Typography variant="h3">📅</Typography>
            <View>
              <Typography variant="bodyBold" color={colors.text}>
                Planning
              </Typography>
              <Typography variant="caption" color={colors.textSecondary}>
                {planningDone > 0
                  ? `${planningDone}/${planningTotal} blocs today`
                  : `${planningTotal} blocs prévus`}
              </Typography>
            </View>
          </View>
          <View style={styles.planningRight}>
            {planningDone > 0 && (
              <View style={styles.planningBadge}>
                <Typography variant="captionBold" color={colors.background}>
                  {Math.round((planningDone / planningTotal) * 100)}%
                </Typography>
              </View>
            )}
            <Typography variant="bodyBold" color={colors.primary}>→</Typography>
          </View>
        </TouchableOpacity>

        <View style={styles.topicsSection}>
          <Typography variant="h3" style={styles.sectionTitle}>
            Practice Topics
          </Typography>
          <View style={styles.topicsGrid}>
            <TopicButton topic="mental_math" onPress={() => handleTopicPress('mental_math')} doneToday={!!topicDone?.['mental_math']} />
            <TopicButton topic="probability" onPress={() => handleTopicPress('probability')} doneToday={!!topicDone?.['probability']} />
            <TopicButton topic="brainteaser" onPress={() => handleTopicPress('brainteaser')} doneToday={!!topicDone?.['brainteaser']} />
            <TopicButton topic="derivatives" onPress={() => handleTopicPress('derivatives')} doneToday={!!topicDone?.['derivatives']} />
          </View>
        </View>

        {/* Market Making */}
        <View style={styles.marketMakingSection}>
          <Typography variant="h3" style={styles.sectionTitle}>
            Market Making
          </Typography>
          <TouchableOpacity
            style={styles.marketMakingCard}
            onPress={() => navigation.navigate('MarketMakingSetup')}
            activeOpacity={0.7}
          >
            <View style={styles.marketMakingIcon}>
              <Typography variant="h2">🏦</Typography>
            </View>
            <View style={styles.marketMakingInfo}>
              <Typography variant="bodyBold" color={colors.text}>
                Make Me a Market!
              </Typography>
              <Typography variant="caption" color={colors.textSecondary}>
                Practice market making on facts and guesstimates
              </Typography>
            </View>
            <Typography variant="bodyBold" color={colors.primary}>→</Typography>
          </TouchableOpacity>
        </View>

        <View style={styles.leaderboardSection}>
          <Typography variant="h3" style={styles.sectionTitle}>
            Leaderboard
          </Typography>
          <Card>
            {rankLoading ? (
              <ActivityIndicator color={colors.primary} />
            ) : (
              <View style={styles.userRank}>
                <Typography variant="bodyBold" color={colors.primary}>
                  Your Rank: #{userRank?.rank || 'N/A'}
                </Typography>
                <Typography variant="body" color={colors.textSecondary}>
                  Points: {userRank?.points || 0}
                </Typography>
              </View>
            )}

            <View style={styles.divider} />

            {leaderboardLoading ? (
              <ActivityIndicator color={colors.primary} />
            ) : (
              <View style={styles.leaderboardList}>
                {leaderboard?.map((entry, index) => (
                  <View key={entry.user_id} style={styles.leaderboardItem}>
                    <Typography variant="bodyBold" color={colors.text}>
                      #{entry.rank} {entry.display_name}
                    </Typography>
                    <Typography variant="body" color={colors.primary}>
                      {entry.points} pts
                    </Typography>
                  </View>
                ))}
              </View>
            )}
          </Card>
        </View>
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
    padding: 24,
    paddingBottom: 100,
  },
  header: {
    marginBottom: 32,
    alignItems: 'center',
  },
  title: {
    textAlign: 'center',
  },
  dailyCard: {
    backgroundColor: colors.primary + '12',
    padding: 16,
    borderRadius: 16,
    borderWidth: 2,
    borderColor: colors.primary,
    gap: 14,
    marginBottom: 32,
  },
  dailyCardDone: {
    borderColor: colors.correct,
    backgroundColor: colors.correct + '12',
  },
  dailyHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  dailyHeaderLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    flex: 1,
  },
  dailyStats: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-around',
    backgroundColor: colors.surface,
    borderRadius: 12,
    paddingVertical: 12,
    paddingHorizontal: 8,
  },
  dailyStat: {
    alignItems: 'center',
    gap: 2,
    flex: 1,
  },
  dailyStatDivider: {
    width: 1,
    height: 28,
    backgroundColor: colors.border,
  },
  streakRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    justifyContent: 'center',
  },
  streakDot: {
    width: 10,
    height: 10,
    borderRadius: 5,
    backgroundColor: '#FF9500',
  },
  topicsSection: {
    marginBottom: 32,
  },
  planningCard: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    backgroundColor: colors.surface,
    padding: 16,
    borderRadius: 16,
    borderWidth: 2,
    borderColor: colors.secondary + '60',
    marginBottom: 32,
  },
  planningLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    flex: 1,
  },
  planningRight: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
  },
  planningBadge: {
    backgroundColor: colors.secondary,
    borderRadius: 10,
    paddingHorizontal: 10,
    paddingVertical: 3,
  },  sectionTitle: {
    marginBottom: 16,
  },
  topicsGrid: {
    gap: 16,
  },
  marketMakingSection: {
    marginBottom: 32,
  },
  marketMakingCard: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: colors.surfaceLight,
    padding: 16,
    borderRadius: 16,
    borderWidth: 2,
    borderColor: colors.primary + '40',
    gap: 12,
  },
  marketMakingIcon: {
    width: 48,
    height: 48,
    borderRadius: 12,
    backgroundColor: colors.primary + '20',
    justifyContent: 'center',
    alignItems: 'center',
  },
  marketMakingInfo: {
    flex: 1,
    gap: 4,
  },
  leaderboardSection: {
    marginBottom: 16,
  },
  userRank: {
    paddingBottom: 16,
    gap: 4,
  },
  divider: {
    height: 1,
    backgroundColor: colors.border,
    marginVertical: 16,
  },
  leaderboardList: {
    gap: 12,
  },
  leaderboardItem: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
});

