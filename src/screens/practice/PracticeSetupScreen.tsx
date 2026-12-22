import React, { useState, useEffect, useRef } from 'react';
import { View, StyleSheet, ScrollView, TouchableOpacity, Alert } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useNavigation, useRoute } from '@react-navigation/native';
import { NativeStackNavigationProp } from '@react-navigation/native-stack';
import type { RouteProp } from '@react-navigation/native';
import { TrainingStackParamList } from '../../navigation/types';
import { Button } from '../../components/Button';
import { Typography } from '../../components/Typography';
import { Card } from '../../components/Card';
import { colors } from '../../theme/colors';
import { Topic, Difficulty, MentalMathOperation, MentalMathConfig } from '../../types';
import { topicLabels } from '../../utils/topic';
import { useQuestions } from '../../hooks/useQuestions';

type NavigationProp = NativeStackNavigationProp<TrainingStackParamList, 'PracticeSetup'>;
type PracticeSetupRouteProp = RouteProp<TrainingStackParamList, 'PracticeSetup'>;

export const PracticeSetupScreen = () => {
  const navigation = useNavigation<NavigationProp>();
  const route = useRoute<PracticeSetupRouteProp>();
  const initialTopic = route.params?.topic;
  const workout = route.params?.workout;
  const loadingWorkout = useRef(false);
  const [workoutError, setWorkoutError] = useState<string>();

  const [topic, setTopic] = useState<Topic | undefined>(initialTopic);
  const [difficulty, setDifficulty] = useState<Difficulty>(route.params?.difficulty && route.params.difficulty!=='all'?route.params.difficulty:'easy');
  const [numberOfQuestions, setNumberOfQuestions] = useState(route.params?.numberOfQuestions ?? 10);

  // Mental Math specific state
  const [operations, setOperations] = useState<MentalMathOperation[]>(['addition', 'subtraction', 'multiplication', 'division']);
  const [durationSeconds, setDurationSeconds] = useState(120);
  const [addSubRange, setAddSubRange] = useState({ minA: 2, maxA: 100, minB: 2, maxB: 100 });
  const [multDivMode, setMultDivMode] = useState<'1x1' | '1x2' | '2x2'>('1x1');
  const [multDivRange, setMultDivRange] = useState({ minA: 2, maxA: 12, minB: 2, maxB: 12 });

  const multDivModes: { key: '1x1' | '1x2' | '2x2'; label: string; range: typeof multDivRange }[] = [
    { key: '1x1', label: '1×1', range: { minA: 2, maxA: 12, minB: 2, maxB: 12 } },
    { key: '1x2', label: '1×2', range: { minA: 2, maxA: 12, minB: 10, maxB: 99 } },
    { key: '2x2', label: '2×2', range: { minA: 10, maxA: 99, minB: 10, maxB: 99 } },
  ];

  const handleMultDivMode = (mode: '1x1' | '1x2' | '2x2') => {
    const found = multDivModes.find((m) => m.key === mode);
    if (found) {
      setMultDivMode(mode);
      setMultDivRange(found.range);
    }
  };

  const { refetch, isFetching } = useQuestions({
    topic,
    difficulty: workout ? route.params?.difficulty==='all'?undefined:route.params?.difficulty : difficulty,
    limit: numberOfQuestions,
    enabled: false,
  });

  // Set topic from route params on mount
  useEffect(() => {
    if (initialTopic) {
      setTopic(initialTopic);
    }
  }, [initialTopic]);

  const toggleOperation = (op: MentalMathOperation) => {
    setOperations((prev) =>
      prev.includes(op) ? prev.filter((o) => o !== op) : [...prev, op]
    );
  };

  const handleStart = async () => {
    if (!topic) {
      Alert.alert('Error', 'Please select a topic');
      return;
    }

    // Mental Math uses different config
    if (topic === 'mental_math') {
      if (operations.length === 0) {
        Alert.alert('Error', 'Please select at least one operation');
        return;
      }

      const mentalMathConfig: MentalMathConfig = {
        topic: 'mental_math',
        mode: 'timed_infinite',
        operations,
        ranges: {
          addSub: addSubRange,
          multDiv: multDivRange,
        },
        durationSeconds,
      };

      navigation.navigate('Quiz', {
        questions: [], // Will be generated dynamically
        config: mentalMathConfig,
        isMentalMath: true,
      });
      return;
    }

    if (workout && loadingWorkout.current) return;
    if (workout) loadingWorkout.current = true;
    setWorkoutError(undefined);
    // Regular quiz flow
    try {
      const { data: questions, error } = await refetch();
      if (workout && !navigation.isFocused()) return;

      if (error) {
        if (workout) { setWorkoutError('Could not load questions. Please try again.'); return; }
        console.error('Error fetching questions:', error);
        Alert.alert(
          'Error',
          `Failed to load questions: ${error.message || 'Unknown error'}`
        );
        return;
      }

      if (!questions || questions.length === 0) {
        if (workout) { setWorkoutError('No questions are available at the selected difficulty. Edit the workout to choose another level.'); return; }
        Alert.alert(
          'No Questions Found',
          `No questions found for ${topicLabels[topic]} with ${difficulty} difficulty. Please try a different difficulty or topic.`
        );
        return;
      }

      const params = {
        questions,
        config: {
          topic,
          difficulty: workout ? route.params?.difficulty??'all' : difficulty,
          numberOfQuestions,
        },
        isMentalMath: false,
        workout,
      };
      if (workout) navigation.replace('Quiz', params);
      else navigation.navigate('Quiz', params);
    } catch (err) {
      if (workout) {
        if (navigation.isFocused()) setWorkoutError('Could not load questions. Please try again.');
        return;
      }
      console.error('Exception fetching questions:', err);
      Alert.alert(
        'Error',
        `An error occurred while loading questions: ${err instanceof Error ? err.message : 'Unknown error'}`
      );
    } finally {
      loadingWorkout.current = false;
    }
  };

  const difficulties: Difficulty[] = ['easy', 'medium', 'hard'];
  const questionCounts = [5, 10, 20];
  const durationOptions = [60, 120, 180];
  const operationLabels: Record<MentalMathOperation, string> = {
    addition: 'Addition',
    subtraction: 'Subtraction',
    multiplication: 'Multiplication',
    division: 'Division',
  };

  const isMentalMath = topic === 'mental_math';

  if (workout && topic) return (
    <SafeAreaView style={styles.container}>
      <ScrollView contentContainerStyle={[styles.content, {gap: 12}]}>
        <Typography variant="h2">{topicLabels[topic]}</Typography>
        <Typography variant="body">{numberOfQuestions} questions</Typography>
        <Typography variant="caption" color={colors.textSecondary}>{route.params?.difficulty && route.params.difficulty!=='all'?`${route.params.difficulty} difficulty`:'All difficulties'}</Typography>
        {!!workoutError && <Typography variant="body">{workoutError}</Typography>}
        <Button title="Start Practice" onPress={handleStart} loading={isFetching} disabled={isFetching} />
        <Button title="Back to workout" onPress={() => navigation.goBack()} variant="outline" />
      </ScrollView>
    </SafeAreaView>
  );
  return (
    <SafeAreaView style={styles.container} edges={['top', 'bottom']}>
      <ScrollView contentContainerStyle={styles.content}>
        <View style={styles.header}>
          <Typography variant="h2" style={styles.title}>
            Practice Setup
          </Typography>
        </View>

        <Card style={styles.card}>
          {/* Topic display - not editable if passed from Home */}
          <View style={styles.section}>
            <Typography variant="h3" style={styles.sectionTitle}>
              Topic
            </Typography>
            {initialTopic ? (
              <View style={styles.topicLabel}>
                <Typography variant="bodyBold" color={colors.primary}>
                  {topicLabels[initialTopic]}
                </Typography>
              </View>
            ) : (
              <View style={styles.optionsGrid}>
                {(['mental_math', 'probability', 'brainteaser', 'derivatives'] as Topic[]).map((t) => (
                  <TouchableOpacity
                    key={t}
                    style={[
                      styles.option,
                      topic === t && styles.optionSelected,
                      { borderColor: topic === t ? colors.primary : colors.border },
                    ]}
                    onPress={() => setTopic(t)}
                  >
                    <Typography
                      variant="bodyBold"
                      color={topic === t ? colors.primary : colors.text}
                    >
                      {topicLabels[t]}
                    </Typography>
                  </TouchableOpacity>
                ))}
              </View>
            )}
          </View>

          {isMentalMath ? (
            <>
              {/* Mental Math Operations */}
              <View style={styles.section}>
                <Typography variant="h3" style={styles.sectionTitle}>
                  Operations
                </Typography>
                <View style={styles.optionsGrid}>
                  {(['addition', 'subtraction', 'multiplication', 'division'] as MentalMathOperation[]).map((op) => (
                    <TouchableOpacity
                      key={op}
                      style={[
                        styles.option,
                        operations.includes(op) && styles.optionSelected,
                        { borderColor: operations.includes(op) ? colors.primary : colors.border },
                      ]}
                      onPress={() => toggleOperation(op)}
                    >
                      <Typography
                        variant="bodyBold"
                        color={operations.includes(op) ? colors.primary : colors.text}
                      >
                        {operationLabels[op]}
                      </Typography>
                    </TouchableOpacity>
                  ))}
                </View>
              </View>

              {/* Multiplication/Division mode */}
              <View style={styles.section}>
                <Typography variant="h3" style={styles.sectionTitle}>
                  Multiplication/Division
                </Typography>
                <View style={styles.optionsRow}>
                  {multDivModes.map((m) => (
                    <TouchableOpacity
                      key={m.key}
                      style={[
                        styles.option,
                        styles.optionSmall,
                        multDivMode === m.key && styles.optionSelected,
                        { borderColor: multDivMode === m.key ? colors.primary : colors.border },
                      ]}
                      onPress={() => handleMultDivMode(m.key)}
                    >
                      <Typography
                        variant="bodyBold"
                        color={multDivMode === m.key ? colors.primary : colors.text}
                      >
                        {m.label}
                      </Typography>
                    </TouchableOpacity>
                  ))}
                </View>
                <Typography variant="caption" color={colors.textSecondary} style={{ marginTop: 8 }}>
                  {multDivMode === '1x1' && '2–12 × 2–12'}
                  {multDivMode === '1x2' && '2–12 × 10–99'}
                  {multDivMode === '2x2' && '10–99 × 10–99'}
                </Typography>
              </View>

              {/* Duration */}
              <View style={styles.section}>
                <Typography variant="h3" style={styles.sectionTitle}>
                  Duration
                </Typography>
                <View style={styles.optionsRow}>
                  {durationOptions.map((dur) => (
                    <TouchableOpacity
                      key={dur}
                      style={[
                        styles.option,
                        styles.optionSmall,
                        durationSeconds === dur && styles.optionSelected,
                        { borderColor: durationSeconds === dur ? colors.primary : colors.border },
                      ]}
                      onPress={() => setDurationSeconds(dur)}
                    >
                      <Typography
                        variant="bodyBold"
                        color={durationSeconds === dur ? colors.primary : colors.text}
                      >
                        {dur}s
                      </Typography>
                    </TouchableOpacity>
                  ))}
                </View>
              </View>
            </>
          ) : (
            <>
              {/* Difficulty */}
              <View style={styles.section}>
                <Typography variant="h3" style={styles.sectionTitle}>
                  Difficulty
                </Typography>
                <View style={styles.optionsRow}>
                  {difficulties.map((d) => (
                    <TouchableOpacity
                      key={d}
                      style={[
                        styles.option,
                        styles.optionSmall,
                        difficulty === d && styles.optionSelected,
                        { borderColor: difficulty === d ? colors.primary : colors.border },
                      ]}
                      onPress={() => setDifficulty(d)}
                    >
                      <Typography
                        variant="bodyBold"
                        color={difficulty === d ? colors.primary : colors.text}
                      >
                        {d.charAt(0).toUpperCase() + d.slice(1)}
                      </Typography>
                    </TouchableOpacity>
                  ))}
                </View>
              </View>

              {/* Number of Questions */}
              <View style={styles.section}>
                <Typography variant="h3" style={styles.sectionTitle}>
                  Number of Questions
                </Typography>
                <View style={styles.optionsRow}>
                  {questionCounts.map((count) => (
                    <TouchableOpacity
                      key={count}
                      style={[
                        styles.option,
                        styles.optionSmall,
                        numberOfQuestions === count && styles.optionSelected,
                        { borderColor: numberOfQuestions === count ? colors.primary : colors.border },
                      ]}
                      onPress={() => setNumberOfQuestions(count)}
                    >
                      <Typography
                        variant="bodyBold"
                        color={numberOfQuestions === count ? colors.primary : colors.text}
                      >
                        {count}
                      </Typography>
                    </TouchableOpacity>
                  ))}
                </View>
              </View>
            </>
          )}

          <Button
            title={isMentalMath ? 'Start Game' : 'Start Practice'}
            onPress={handleStart}
            variant="primary"
            size="large"
            fullWidth
            disabled={!topic || (isMentalMath && operations.length === 0)}
            loading={isFetching && !isMentalMath}
            style={styles.startButton}
          />
        </Card>

        <Button
          title="Back"
          onPress={() => navigation.goBack()}
          variant="outline"
          size="medium"
          fullWidth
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
    padding: 24,
  },
  header: {
    marginBottom: 24,
  },
  title: {
    textAlign: 'center',
  },
  card: {
    marginBottom: 16,
  },
  section: {
    marginBottom: 24,
  },
  sectionTitle: {
    marginBottom: 12,
  },
  topicLabel: {
    backgroundColor: colors.surfaceLight,
    borderRadius: 12,
    padding: 16,
    alignItems: 'center',
  },
  optionsGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 12,
  },
  optionsRow: {
    flexDirection: 'row',
    gap: 12,
  },
  option: {
    flex: 1,
    minWidth: '30%',
    backgroundColor: colors.surfaceLight,
    borderRadius: 12,
    padding: 16,
    borderWidth: 2,
    alignItems: 'center',
    justifyContent: 'center',
  },
  optionSmall: {
    flex: 1,
    minWidth: 0,
  },
  optionSelected: {
    backgroundColor: colors.surface,
  },
  startButton: {
    marginTop: 8,
  },
});
