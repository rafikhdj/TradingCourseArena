import React, { useState } from 'react';
import { View, StyleSheet, TouchableOpacity, ScrollView, ActivityIndicator, Alert } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useNavigation } from '@react-navigation/native';
import { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { TrainingStackParamList } from '../../navigation/types';
import { Typography } from '../../components/Typography';
import { Button } from '../../components/Button';
import { colors } from '../../theme/colors';
import { Topic, Question, MentalMathOperation } from '../../types';
import { supabase } from '../../services/supabaseClient';
import { generateMentalMathQuestion } from '../../utils/mentalMath';

type NavigationProp = NativeStackNavigationProp<TrainingStackParamList, 'DailyTrainingSetup'>;

const QUESTION_COUNTS = [10, 15, 20];

const TOPICS: { key: Topic; label: string; emoji: string }[] = [
  { key: 'mental_math', label: 'Mental Math', emoji: '🧮' },
  { key: 'probability', label: 'Probability', emoji: '🎲' },
  { key: 'derivatives', label: 'Derivatives', emoji: '📈' },
  { key: 'brainteaser', label: 'Brainteaser', emoji: '🧩' },
];

const DEFAULT_MENTAL_MATH_CONFIG = {
  operations: ['addition', 'subtraction', 'multiplication', 'division'] as MentalMathOperation[],
  ranges: {
    addSub: { minA: 2, maxA: 100, minB: 2, maxB: 100 },
    multDiv: { minA: 2, maxA: 12, minB: 2, maxB: 100 },
  },
};

const shuffle = <T,>(arr: T[]): T[] => {
  const a = [...arr];
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
};

export const DailyTrainingSetupScreen = () => {
  const navigation = useNavigation<NavigationProp>();
  const [questionCount, setQuestionCount] = useState(15);
  const [selectedTopics, setSelectedTopics] = useState<Topic[]>(['mental_math', 'probability', 'derivatives', 'brainteaser']);
  const [timed, setTimed] = useState(true);
  const [loading, setLoading] = useState(false);

  const toggleTopic = (topic: Topic) => {
    setSelectedTopics(prev => {
      if (prev.includes(topic)) {
        if (prev.length === 1) return prev;
        return prev.filter(t => t !== topic);
      }
      return [...prev, topic];
    });
  };

  const buildQuestions = async (): Promise<Question[]> => {
    const questions: Question[] = [];
    const perTopic = Math.ceil(questionCount / selectedTopics.length);
    const seenIds = new Set<string>();

    for (const topic of selectedTopics) {
      const needed = perTopic;

      if (topic === 'mental_math') {
        const difficulties: ('easy' | 'medium' | 'hard')[] = ['easy', 'medium', 'hard'];
        const seenStatements = new Set<string>();
        for (let i = 0; i < needed; i++) {
          const diff = difficulties[Math.floor(Math.random() * difficulties.length)];
          let q = generateMentalMathQuestion(
            DEFAULT_MENTAL_MATH_CONFIG.operations,
            DEFAULT_MENTAL_MATH_CONFIG.ranges.addSub,
            DEFAULT_MENTAL_MATH_CONFIG.ranges.multDiv,
            diff
          );
          let retries = 0;
          while (seenStatements.has(q.statement) && retries < 10) {
            q = generateMentalMathQuestion(
              DEFAULT_MENTAL_MATH_CONFIG.operations,
              DEFAULT_MENTAL_MATH_CONFIG.ranges.addSub,
              DEFAULT_MENTAL_MATH_CONFIG.ranges.multDiv,
              diff
            );
            retries++;
          }
          seenStatements.add(q.statement);
          questions.push(q);
        }
      } else {
        const query = supabase
          .from('questions')
          .select('*')
        .or('theme.is.null,theme.neq.audit:incomplete')
          .eq('topic', topic)
          .limit(500);

        if (topic === 'probability') {
          query.eq('type', 'mcq').gte('difficulty', 2).lte('difficulty', 5);
        }

        const { data } = await query;
        if (data && data.length > 0) {
          const unseen = data.filter((q: any) => !seenIds.has(q.id));
          const picked = shuffle(unseen).slice(0, needed) as Question[];
          picked.forEach(q => seenIds.add(q.id));
          questions.push(...picked);
        }
      }
    }

    return shuffle(questions).slice(0, questionCount);
  };

  const handleStart = async () => {
    if (selectedTopics.length === 0) {
      Alert.alert('Error', 'Select at least one topic');
      return;
    }

    setLoading(true);
    try {
      const questions = await buildQuestions();

      if (questions.length === 0) {
        Alert.alert('Error', 'No questions available. Try selecting different topics.');
        return;
      }

      navigation.navigate('Quiz', {
        questions,
        config: {
          mode: 'daily',
          topic: 'daily_training',
          topics: selectedTopics,
          numberOfQuestions: questions.length,
          timed,
        },
        isMentalMath: false,
      });
    } catch (err) {
      console.error('Error building daily session:', err);
      Alert.alert('Error', 'Failed to load questions');
    } finally {
      setLoading(false);
    }
  };

  return (
    <SafeAreaView style={styles.container} edges={['top', 'bottom']}>
      <View style={styles.header}>
        <TouchableOpacity onPress={() => navigation.goBack()} style={styles.backButton}>
          <Typography variant="bodyBold" color={colors.primary}>← Back</Typography>
        </TouchableOpacity>
        <Typography variant="h2" color={colors.text}>Quick mixed session</Typography>
        <Typography variant="body" color={colors.textSecondary} style={styles.subtitle}>
          One-off practice across topics. Your scheduled routines and streaks live in Daily Workouts.
        </Typography>
      </View>

      <ScrollView style={styles.content} contentContainerStyle={styles.contentContainer}>
        <TouchableOpacity accessibilityRole="button" accessibilityLabel="Open Daily Workouts" onPress={()=>navigation.navigate('Workouts')} style={{padding:16,borderRadius:14,backgroundColor:colors.surface,borderWidth:1,borderColor:colors.border}}>
          <Typography variant="bodyBold" color={colors.primary}>Looking for your daily routine? →</Typography>
          <Typography variant="caption" color={colors.textSecondary}>Open Daily Workouts for your plan, calendar and training streak.</Typography>
        </TouchableOpacity>
        {/* Topics */}
        <View style={styles.section}>
          <Typography variant="bodyBold" color={colors.textSecondary} style={styles.sectionLabel}>
            Topics
          </Typography>
          <View style={styles.topicsGrid}>
            {TOPICS.map(t => (
              <TouchableOpacity
                key={t.key}
                style={[styles.topicButton, selectedTopics.includes(t.key) && styles.topicButtonActive]}
                onPress={() => toggleTopic(t.key)}
              >
                <Typography variant="h3">{t.emoji}</Typography>
                <Typography
                  variant="captionBold"
                  color={selectedTopics.includes(t.key) ? colors.background : colors.text}
                >
                  {t.label}
                </Typography>
              </TouchableOpacity>
            ))}
          </View>
        </View>

        {/* Question Count */}
        <View style={styles.section}>
          <Typography variant="bodyBold" color={colors.textSecondary} style={styles.sectionLabel}>
            Questions
          </Typography>
          <View style={styles.optionsRow}>
            {QUESTION_COUNTS.map(c => (
              <TouchableOpacity
                key={c}
                style={[styles.optionButton, questionCount === c && styles.optionButtonActive]}
                onPress={() => setQuestionCount(c)}
              >
                <Typography
                  variant="h3"
                  color={questionCount === c ? colors.background : colors.text}
                >
                  {c}
                </Typography>
              </TouchableOpacity>
            ))}
          </View>
        </View>

        {/* Mode */}
        <View style={styles.section}>
          <Typography variant="bodyBold" color={colors.textSecondary} style={styles.sectionLabel}>
            Mode
          </Typography>
          <View style={styles.toggleContainer}>
            <TouchableOpacity
              style={[styles.toggleButton, timed && styles.toggleButtonActive]}
              onPress={() => setTimed(true)}
            >
              <Typography variant="bodyBold" color={timed ? colors.background : colors.text}>
                ⏱ Timed
              </Typography>
            </TouchableOpacity>
            <TouchableOpacity
              style={[styles.toggleButton, !timed && styles.toggleButtonActive]}
              onPress={() => setTimed(false)}
            >
              <Typography variant="bodyBold" color={!timed ? colors.background : colors.text}>
                📝 Untimed
              </Typography>
            </TouchableOpacity>
          </View>
        </View>

        {/* Summary */}
        <View style={styles.summaryCard}>
          <Typography variant="caption" color={colors.textSecondary}>
            {questionCount} questions • {selectedTopics.length} topic{selectedTopics.length > 1 ? 's' : ''} • {timed ? 'Timed' : 'Untimed'}
          </Typography>
        </View>
      </ScrollView>

      <View style={styles.footer}>
        {loading ? (
          <ActivityIndicator color={colors.primary} size="large" />
        ) : (
          <Button
            title="Start Session"
            onPress={handleStart}
            variant="primary"
            size="large"
            fullWidth
            disabled={selectedTopics.length === 0}
          />
        )}
      </View>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: colors.background },
  header: { padding: 24, paddingBottom: 16 },
  backButton: { marginBottom: 16 },
  subtitle: { marginTop: 8 },
  content: { flex: 1 },
  contentContainer: { padding: 24, gap: 28 },
  section: { gap: 12 },
  sectionLabel: { marginLeft: 4 },
  topicsGrid: { flexDirection: 'row', flexWrap: 'wrap', gap: 12 },
  topicButton: {
    width: '47%', paddingVertical: 16, paddingHorizontal: 12,
    alignItems: 'center', backgroundColor: colors.surface,
    borderRadius: 12, borderWidth: 2, borderColor: colors.border, gap: 6,
  },
  topicButtonActive: { backgroundColor: colors.primary, borderColor: colors.primary },
  optionsRow: { flexDirection: 'row', gap: 12 },
  optionButton: {
    flex: 1, paddingVertical: 20, alignItems: 'center',
    backgroundColor: colors.surface, borderRadius: 12,
    borderWidth: 2, borderColor: colors.border,
  },
  optionButtonActive: { backgroundColor: colors.primary, borderColor: colors.primary },
  toggleContainer: {
    flexDirection: 'row', backgroundColor: colors.surface,
    borderRadius: 12, padding: 4,
  },
  toggleButton: { flex: 1, paddingVertical: 14, alignItems: 'center', borderRadius: 10 },
  toggleButtonActive: { backgroundColor: colors.primary },
  summaryCard: {
    backgroundColor: colors.surfaceLight, borderRadius: 12,
    padding: 16, alignItems: 'center',
  },
  footer: { padding: 24, paddingTop: 12 },
});
