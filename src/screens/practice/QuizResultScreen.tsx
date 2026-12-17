import { WorkoutCompletion } from './WorkoutCompletion';
import React, { useEffect, useRef } from 'react';
import { View, StyleSheet, ScrollView } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useNavigation, useRoute } from '@react-navigation/native';
import { NativeStackNavigationProp } from '@react-navigation/native-stack';
import type { RouteProp } from '@react-navigation/native';
import { TrainingStackParamList } from '../../navigation/types';
import { Button } from '../../components/Button';
import { RichContent } from '../../components/RichContent';
import { Typography } from '../../components/Typography';
import { Card } from '../../components/Card';
import { colors } from '../../theme/colors';
import { useSubmitAttempts } from '../../hooks/useQuestionAttempts';
import { useAuth } from '../../hooks/useAuth';
import { Question, QuizAnswer } from '../../types';
import { supabase } from '../../services/supabaseClient';
import { useQueryClient as useReactQueryClient } from '@tanstack/react-query';
import Toast from 'react-native-toast-message';
import { saveTopicCompletion } from '../../hooks/useTopicDailyProgress';

type NavigationProp = NativeStackNavigationProp<TrainingStackParamList, 'QuizResult'>;
type QuizResultRouteProp = RouteProp<TrainingStackParamList, 'QuizResult'>;

export const QuizResultScreen = () => {
  const navigation = useNavigation<NavigationProp>();
  const route = useRoute<QuizResultRouteProp>();
  const { attempts, questions, config, timeSpent, isMentalMath = false, workout } = route.params;
  const { user } = useAuth();
  const submitAttempts = useSubmitAttempts();
  const queryClient = useReactQueryClient();
  const hasSubmittedRef = useRef(false); // Prevent double submission

  // Count statistics
  // For Mental Math, since we replace previous attempts for the same question,
  // each question should only have one attempt in the array
  // But to be safe, we deduplicate to get unique questions
  const uniqueQuestionIds = Array.from(new Set(attempts.map(a => a.questionId)));
  const actualTotalQuestions = isMentalMath ? uniqueQuestionIds.length : attempts.length;
  
  // Count correct answers
  const actualCorrectCount = isMentalMath
    ? uniqueQuestionIds.filter(qId => {
        const questionAttempt = attempts.find(a => a.questionId === qId);
        const isCorrect = questionAttempt?.isCorrect === true;
        if (!isCorrect && questionAttempt) {
          console.log('Mental Math: Question marked incorrect:', {
            questionId: qId,
            userAnswer: questionAttempt.answer,
            isCorrect: questionAttempt.isCorrect,
          });
        }
        return isCorrect;
      }).length
    : attempts.filter((a: QuizAnswer) => a.isCorrect).length;
  
  const percentage = actualTotalQuestions > 0 ? Math.round((actualCorrectCount / actualTotalQuestions) * 100) : 0;
  const timeSpentSeconds = Math.round(timeSpent / 1000);
  
  // Debug log for Mental Math
  if (isMentalMath) {
    console.log('Mental Math stats:', {
      totalAttempts: attempts.length,
      uniqueQuestions: uniqueQuestionIds.length,
      actualTotalQuestions,
      actualCorrectCount,
      percentage,
      attempts: attempts.map(a => ({ questionId: a.questionId, isCorrect: a.isCorrect, answer: a.answer })),
    });
  }
  
  // Calculate best streak based on the order attempts were made
  // Since we replace attempts for the same question, each question appears once in the array
  let bestStreak = 0;
  let currentStreak = 0;
  
  attempts.forEach((attempt: QuizAnswer) => {
    if (attempt.isCorrect) {
      currentStreak++;
      bestStreak = Math.max(bestStreak, currentStreak);
    } else {
      currentStreak = 0;
    }
  });

  useEffect(() => {
    // Prevent double submission
    if (hasSubmittedRef.current) {
      console.log('Already submitted, skipping...');
      return;
    }

    console.log('QuizResult useEffect triggered:', {
      hasUser: !!user,
      userId: user?.id,
      attemptsLength: attempts.length,
      isMentalMath,
      timeSpentSeconds,
      hasSubmitted: hasSubmittedRef.current,
    });

    // Wait for user to be loaded before submitting
    if (!user) {
      console.log('User not loaded yet, waiting...');
      return;
    }

    if (attempts.length === 0) {
      console.log('No attempts to submit');
      return;
    }

    hasSubmittedRef.current = true;

    // For Mental Math, just save stats (accuracy, duration)
    const isDaily = (config as any)?.mode === 'daily';

    if (isMentalMath) {
      console.log('Calling submitMentalMathStats...');
      submitMentalMathStats(attempts, timeSpentSeconds).catch((err) => {
        console.error('Error in submitMentalMathStats:', err);
        hasSubmittedRef.current = false;
      });
    } else if (isDaily) {
      submitDailySession(attempts, questions, timeSpent).catch((err) => {
        console.error('Error in submitDailySession:', err);
        hasSubmittedRef.current = false;
      });
    } else {
      // Regular quiz - questions should already exist in database
      const topic = (config as any)?.topic;
      const correctCount = attempts.filter((a: QuizAnswer) => a.isCorrect).length;
      const pct = attempts.length > 0 ? Math.round((correctCount / attempts.length) * 100) : 0;

      submitAttempts.mutate({
        attempts,
        userId: user.id,
        questions: questions.map((q: Question) => ({ id: q.id, difficulty: q.difficulty })),
      }, {
        onSuccess: async () => {
          // Mark the topic as done today
          if (topic && topic !== 'daily_training') {
            await saveTopicCompletion(user.id, topic, pct);
            queryClient.invalidateQueries({ queryKey: ['topicDailyProgress'] });
          }
          Toast.show({
            type: 'success',
            text1: 'Success',
            text2: 'Progress saved!',
          });
        },
        onError: (error: any) => {
          console.error('Error submitting attempts:', error);
          Toast.show({
            type: 'error',
            text1: 'Error',
            text2: 'Failed to save progress: ' + (error.message || 'Unknown error'),
          });
        },
      });
    }
  }, [user, attempts.length, isMentalMath, timeSpentSeconds]); // Re-run when user is loaded

  const submitDailySession = async (attempts: QuizAnswer[], questions: Question[], totalTimeMs: number) => {
    if (!user || attempts.length === 0) return;

    try {
      const correct = attempts.filter(a => a.isCorrect).length;
      const avgTime = Math.round(totalTimeMs / attempts.length);

      const breakdown: Record<string, { correct: number; total: number }> = {};
      attempts.forEach((a, i) => {
        const q = questions[i];
        if (!q) return;
        const topic = q.topic || 'unknown';
        if (!breakdown[topic]) breakdown[topic] = { correct: 0, total: 0 };
        breakdown[topic].total++;
        if (a.isCorrect) breakdown[topic].correct++;
      });

      const { error: sessionError } = await supabase
        .from('daily_sessions')
        .insert({
          user_id: user.id,
          total_questions: attempts.length,
          correct_answers: correct,
          total_time_ms: totalTimeMs,
          avg_time_per_question_ms: avgTime,
          topic_breakdown: breakdown,
        });

      if (sessionError) {
        console.error('Error saving daily session:', sessionError);
      }

      // Also save individual attempts for non-mental-math questions
      const dbAttempts = attempts
        .map((a, i) => ({ attempt: a, question: questions[i] }))
        .filter(({ question }) => question && question.topic !== 'mental_math');

      if (dbAttempts.length > 0) {
        submitAttempts.mutate({
          attempts: dbAttempts.map(d => d.attempt),
          userId: user.id,
          questions: dbAttempts.map(d => ({ id: d.question.id, difficulty: d.question.difficulty })),
        });
      }

      // Update leaderboard
      const points = Math.round(correct * 1.5);
      if (points > 0) {
        await supabase.rpc('increment_leaderboard_points', {
          user_id_param: user.id,
          points_to_add: points,
        });
      }

      queryClient.invalidateQueries({ queryKey: ['leaderboard'] });
      queryClient.invalidateQueries({ queryKey: ['userRank'] });
      queryClient.invalidateQueries({ queryKey: ['dailyProgress'] });
      queryClient.invalidateQueries({ queryKey: ['topicDailyProgress'] });

      // Mark each covered topic as done for today
      for (const topic of Object.keys(breakdown)) {
        const t = breakdown[topic];
        const pct = t.total > 0 ? Math.round((t.correct / t.total) * 100) : 0;
        await saveTopicCompletion(user.id, topic, pct);
      }

      Toast.show({ type: 'success', text1: 'Daily Training saved!', text2: `${correct}/${attempts.length} correct — +${points} pts` });
    } catch (err: any) {
      console.error('Error in submitDailySession:', err);
      Toast.show({ type: 'error', text1: 'Error', text2: err.message || 'Failed to save session' });
    }
  };

  const submitMentalMathStats = async (attempts: QuizAnswer[], durationSeconds: number) => {
    if (!user || attempts.length === 0) {
      console.warn('Missing data for Mental Math stats submission', { user: !!user, attempts: attempts.length });
      return;
    }

    try {
      // Calculate statistics - count unique questions since attempts are replaced
      const uniqueQuestionIds = Array.from(new Set(attempts.map(a => a.questionId)));
      const totalQuestions = uniqueQuestionIds.length;
      const correctCount = uniqueQuestionIds.filter(qId => {
        const attempt = attempts.find(a => a.questionId === qId);
        return attempt?.isCorrect === true;
      }).length;

      // Get duration from config (MentalMathConfig)
      const mentalMathConfig = config as any;
      const sessionDuration = mentalMathConfig?.durationSeconds || durationSeconds;

      console.log('=== Saving Mental Math session ===');
      console.log('Data:', {
        userId: user.id,
        durationSeconds: sessionDuration,
        correctCount,
        totalQuestions,
        config: mentalMathConfig,
        timeSpentSeconds,
      });

      // Save session to mental_math_sessions table
      const insertData = {
        user_id: user.id,
        duration_seconds: sessionDuration,
        correct_count: correctCount,
        total_questions: totalQuestions,
      };

      console.log('Insert data:', insertData);

      const { data: sessionData, error: sessionError } = await supabase
        .from('mental_math_sessions')
        .insert(insertData)
        .select();

      console.log('Insert result:', { sessionData, sessionError });

      if (sessionError) {
        console.error('❌ Error saving Mental Math session:', sessionError);
        console.error('Error details:', {
          code: sessionError.code,
          message: sessionError.message,
          details: sessionError.details,
          hint: sessionError.hint,
        });
        Toast.show({
          type: 'error',
          text1: 'Error',
          text2: 'Failed to save session: ' + sessionError.message,
        });
        hasSubmittedRef.current = false; // Reset to allow retry
        return;
      }

      if (!sessionData || sessionData.length === 0) {
        console.error('❌ No data returned from insert, but no error either');
        Toast.show({
          type: 'error',
          text1: 'Error',
          text2: 'Session not saved (no data returned)',
        });
        hasSubmittedRef.current = false; // Reset to allow retry
        return;
      }

      console.log('✅ Mental Math session saved successfully:', sessionData);
      
      // Verify the session was actually saved by querying it back
      const { data: verifyData, error: verifyError } = await supabase
        .from('mental_math_sessions')
        .select('*')
        .eq('id', sessionData[0].id)
        .single();
      
      if (verifyError) {
        console.error('❌ Verification failed - session not found after insert:', verifyError);
      } else {
        console.log('✅ Verification successful - session exists:', verifyData);
      }

      // Calculate points based on performance
      const accuracyRate = totalQuestions > 0 ? correctCount / totalQuestions : 0;
      const basePoints = correctCount;
      const accuracyMultiplier = accuracyRate;
      const speedMultiplier = Math.min(1.5, 1 + (60 / durationSeconds));
      const totalPoints = Math.round(basePoints * accuracyMultiplier * speedMultiplier);

      // Update leaderboard score
      const { error: leaderboardError } = await supabase.rpc('increment_leaderboard_points', {
        user_id_param: user.id,
        points_to_add: totalPoints,
      });

      if (leaderboardError) {
        console.error('Error updating leaderboard:', leaderboardError);
        // Don't block the success message if leaderboard update fails
        // The session is already saved
      }

      // Save individual attempts with metadata for detailed stats
      const sessionId = sessionData[0]?.id;
      const detailedAttempts = attempts
        .filter((a: QuizAnswer) => {
          const q = questions.find((q: Question) => q.id === a.questionId);
          return q?.metadata;
        })
        .map((a: QuizAnswer) => {
          const q = questions.find((q: Question) => q.id === a.questionId);
          return {
            user_id: user.id,
            session_id: sessionId || null,
            question_type: q!.metadata!.type,
            operator: q!.metadata!.operator,
            has_gap: q!.metadata!.has_gap,
            mult_size: q!.metadata!.mult_size ?? null,
            operand_a: q!.metadata!.operand_a ?? null,
            operand_b: q!.metadata!.operand_b ?? null,
            time_ms: a.timeSpentMs,
            is_correct: a.isCorrect,
          };
        });

      if (detailedAttempts.length > 0) {
        const { error: attemptsError } = await supabase
          .from('mental_math_attempts')
          .insert(detailedAttempts);

        if (attemptsError) {
          console.error('Error saving detailed attempts:', attemptsError);
        } else {
          console.log(`✅ Saved ${detailedAttempts.length} detailed attempts`);
        }
      }

      // Invalidate queries to refresh UI
      queryClient.invalidateQueries({ queryKey: ['leaderboard'] });
      queryClient.invalidateQueries({ queryKey: ['userRank'] });
      queryClient.invalidateQueries({ queryKey: ['mentalMathSessions'] });
      queryClient.invalidateQueries({ queryKey: ['mentalMathAttempts'] });
      queryClient.invalidateQueries({ queryKey: ['topicDailyProgress'] });

      // Mark mental_math as done today
      const mmPct = totalQuestions > 0 ? Math.round((correctCount / totalQuestions) * 100) : 0;
      await saveTopicCompletion(user.id, 'mental_math', mmPct);

      Toast.show({
        type: 'success',
        text1: 'Success',
        text2: `Session saved! +${totalPoints} points`,
      });
    } catch (error: any) {
      console.error('Error submitting Mental Math stats:', error);
      Toast.show({
        type: 'error',
        text1: 'Error',
        text2: 'Failed to save stats: ' + (error.message || 'Unknown error'),
      });
    }
  };

  const handleRetry = () => {
    const cfg = config as any;

    if (cfg?.mode === 'daily') {
      navigation.replace('DailyTrainingSetup' as any);
      return;
    }

    if (isMentalMath && cfg?.mode && (cfg.mode === 'easy' || cfg.mode === 'hard' || cfg.mode === 'cours' || cfg.mode === 'drill')) {
      navigation.replace('MentalMathQuiz', {
        mode: cfg.mode,
        durationSeconds: cfg.durationSeconds,
        operations: cfg.operations,
        methodIds: cfg.methodIds,
        multSize: cfg.multSize,
        drillPairs: cfg.drillPairs, // preserve drill pairs
      });
    } else {
      navigation.navigate('PracticeSetup', { topic: config.topic });
    }
  };

  const handleBackToHome = () => {
    navigation.navigate('Training');
  };

  const isDaily = (config as any)?.mode === 'daily';

  // For MCQ questions, resolve the choice ID → full label
  const resolveChoiceLabel = (question: Question, answerId: any): string => {
    if (answerId === null || answerId === undefined || answerId === '') return 'Pas de réponse';
    // Normalise: answer can be a JSON array (e.g. ["a"]) or plain string
    const id = Array.isArray(answerId) ? String(answerId[0]) : String(answerId);
    if (question.type === 'mcq' && question.choices && question.choices.length > 0) {
      const choice = question.choices.find((c: any) => c.id === id);
      if (choice) return `${id.toUpperCase()}. ${choice.label}`;
    }
    return id;
  };

  // Build topic breakdown for daily mode
  const topicBreakdown = React.useMemo(() => {
    if (!isDaily) return null;
    const breakdown: Record<string, { correct: number; total: number }> = {};
    attempts.forEach((a: QuizAnswer, i: number) => {
      const q = questions[i];
      if (!q) return;
      const topic = q.topic || 'unknown';
      if (!breakdown[topic]) breakdown[topic] = { correct: 0, total: 0 };
      breakdown[topic].total++;
      if (a.isCorrect) breakdown[topic].correct++;
    });
    return breakdown;
  }, [isDaily, attempts, questions]);

  const topicLabels: Record<string, string> = {
    mental_math: '🧮 Mental Math',
    probability: '🎲 Probability',
    derivatives: '📈 Derivatives',
    brainteaser: '🧩 Brainteaser',
  };

  const getTitle = () => {
    if (isDaily) return 'Daily Training Complete!';
    if (isMentalMath) return 'Game Over!';
    return 'Quiz Complete!';
  };

  return (
    <SafeAreaView style={styles.container} edges={['top', 'bottom']}>
      <ScrollView contentContainerStyle={styles.content}>
        <View style={styles.header}>
          <Typography variant="h2" style={styles.title}>
            {getTitle()}
          </Typography>
          {isDaily && (
            <Typography variant="caption" color={colors.textSecondary} style={{ marginTop: 4 }}>
              {new Date().toLocaleDateString('en-US', { weekday: 'long', month: 'short', day: 'numeric' })}
            </Typography>
          )}
        </View>

        <Card style={styles.summaryCard}>
          <View style={styles.scoreContainer}>
            <Typography variant="h1" color={colors.primary} style={styles.score}>
              {actualCorrectCount}/{actualTotalQuestions}
            </Typography>
            <Typography variant="h3" color={colors.textSecondary}>
              {percentage}% Correct
            </Typography>
          </View>

          <View style={styles.statsContainer}>
            <View style={styles.statItem}>
              <Typography variant="caption" color={colors.textTertiary}>
                {isMentalMath ? 'Duration' : 'Time Spent'}
              </Typography>
              <Typography variant="bodyBold" color={colors.text}>
                {timeSpentSeconds}s
              </Typography>
            </View>
            {isDaily && (
              <View style={styles.statItem}>
                <Typography variant="caption" color={colors.textTertiary}>
                  Avg / Question
                </Typography>
                <Typography variant="bodyBold" color={colors.text}>
                  {actualTotalQuestions > 0 ? Math.round(timeSpentSeconds / actualTotalQuestions) : 0}s
                </Typography>
              </View>
            )}
            {isMentalMath && (
              <>
                <View style={styles.statItem}>
                  <Typography variant="caption" color={colors.textTertiary}>
                    Questions
                  </Typography>
                  <Typography variant="bodyBold" color={colors.text}>
                    {actualTotalQuestions}
                  </Typography>
                </View>
                <View style={styles.statItem}>
                  <Typography variant="caption" color={colors.textTertiary}>
                    Best Streak
                  </Typography>
                  <Typography variant="bodyBold" color={colors.primary}>
                    {bestStreak}
                  </Typography>
                </View>
              </>
            )}
          </View>
        </Card>

        {/* Daily topic breakdown */}
        {isDaily && topicBreakdown && Object.keys(topicBreakdown).length > 0 && (
          <Card style={styles.topicBreakdownCard}>
            <Typography variant="bodyBold" color={colors.text} style={{ marginBottom: 12 }}>
              Breakdown by Topic
            </Typography>
            {Object.entries(topicBreakdown).map(([topic, { correct, total }]) => {
              const pct = total > 0 ? Math.round((correct / total) * 100) : 0;
              return (
                <View key={topic} style={styles.topicRow}>
                  <Typography variant="body" color={colors.text} style={{ flex: 1 }}>
                    {topicLabels[topic] || topic}
                  </Typography>
                  <Typography variant="bodyBold" color={pct >= 70 ? colors.correct : pct >= 40 ? '#FF9500' : colors.incorrect}>
                    {correct}/{total} ({pct}%)
                  </Typography>
                </View>
              );
            })}
          </Card>
        )}

        {questions.length > 0 && (
          <View style={styles.resultsSection}>
            <Typography variant="h3" style={styles.sectionTitle}>
              Question Review
            </Typography>
            {questions.map((question: Question, index: number) => {
            const attempt = attempts[index];
            const isCorrect = attempt?.isCorrect || false;

            return (
              <Card key={question.id} style={styles.questionReviewCard}>
                <View style={styles.questionReviewHeader}>
                  <Typography variant="bodyBold" color={colors.text}>
                    Question {index + 1}
                  </Typography>
                  <View
                    style={[
                      styles.statusBadge,
                      { backgroundColor: isCorrect ? colors.correct : colors.incorrect },
                    ]}
                  >
                    <Typography variant="captionBold" color={colors.background}>
                      {isCorrect ? 'Correct' : 'Incorrect'}
                    </Typography>
                  </View>
                </View>

                <RichContent content={question.statement} />

                <View style={styles.answerSection}>
                  <View style={styles.answerRow}>
                    <Typography variant="captionBold" color={colors.textTertiary}>
                      Your Answer:
                    </Typography>
                    <Typography variant="body" color={colors.text} style={styles.answerText}>
                      {resolveChoiceLabel(question, attempt?.answer) || 'N/A'}
                    </Typography>
                  </View>
                  <View style={styles.answerRow}>
                    <Typography variant="captionBold" color={colors.textTertiary}>
                      Correct Answer:
                    </Typography>
                    <View style={{ flex: 1 }}><RichContent content={resolveChoiceLabel(question, question.answer)} color={colors.correct} /></View>
                  </View>
                </View>

                {question.explanation && (
                  <View style={styles.explanation}>
                    <Typography variant="captionBold" color={colors.textTertiary}>
                      Explanation:
                    </Typography>
                    <RichContent content={question.explanation} />
                  </View>
                )}
              </Card>
            );
          })}
          </View>
        )}

        <View style={styles.actions}>
          {workout ? <WorkoutCompletion token={workout}
            count={isMentalMath ? Number(attempts.some((a: QuizAnswer) => String(a.answer).trim() !== '')) : new Set(attempts.filter((a: QuizAnswer) => String(a.answer).trim() !== '').map((a: QuizAnswer) => a.questionId)).size}
            onBack={() => navigation.popTo('Workouts')} /> : <>
          {isDaily ? (
            <>
              <Button
                title="Back to Training"
                onPress={handleBackToHome}
                variant="primary"
                size="large"
                fullWidth
                style={styles.button}
              />
              <Button
                title="Train Again"
                onPress={handleRetry}
                variant="secondary"
                size="large"
                fullWidth
                style={styles.button}
              />
            </>
          ) : (
            <>
              {!isMentalMath && (
                <Button
                  title="Retry Similar Quiz"
                  onPress={handleRetry}
                  variant="secondary"
                  size="large"
                  fullWidth
                  style={styles.button}
                />
              )}
              <Button
                title={isMentalMath ? "Play Again" : "Back to Home"}
                onPress={isMentalMath ? handleRetry : handleBackToHome}
                variant={isMentalMath ? "secondary" : "primary"}
                size="large"
                fullWidth
                style={styles.button}
              />
            </>
          )}
          </>}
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
    marginBottom: 24,
    alignItems: 'center',
  },
  title: {
    textAlign: 'center',
  },
  summaryCard: {
    marginBottom: 32,
    alignItems: 'center',
  },
  scoreContainer: {
    alignItems: 'center',
    marginBottom: 16,
  },
  score: {
    marginBottom: 8,
  },
  statsContainer: {
    flexDirection: 'row',
    justifyContent: 'center',
    gap: 24,
    width: '100%',
  },
  statItem: {
    alignItems: 'center',
    gap: 4,
  },
  resultsSection: {
    marginBottom: 24,
  },
  sectionTitle: {
    marginBottom: 16,
  },
  questionReviewCard: {
    marginBottom: 16,
    gap: 12,
  },
  questionReviewHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  statusBadge: {
    paddingHorizontal: 12,
    paddingVertical: 4,
    borderRadius: 12,
  },
  questionText: {
    marginTop: 8,
  },
  answerSection: {
    marginTop: 12,
    gap: 8,
    paddingTop: 12,
    borderTopWidth: 1,
    borderTopColor: colors.border,
  },
  answerRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    gap: 8,
  },
  answerText: {
    flex: 1,
    textAlign: 'right',
    flexWrap: 'wrap',
  },
  explanation: {
    marginTop: 12,
    paddingTop: 12,
    borderTopWidth: 1,
    borderTopColor: colors.border,
    gap: 4,
  },
  topicBreakdownCard: {
    marginBottom: 24,
    gap: 4,
  },
  topicRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: 8,
    borderBottomWidth: 1,
    borderBottomColor: colors.border,
  },
  actions: {
    gap: 12,
  },
  button: {
    marginBottom: 8,
  },
});

