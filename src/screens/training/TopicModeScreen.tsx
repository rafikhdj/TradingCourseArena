import React from 'react';
import { View, StyleSheet, TouchableOpacity, ScrollView } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useNavigation, useRoute, RouteProp } from '@react-navigation/native';
import { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { TrainingStackParamList } from '../../navigation/types';
import { Typography } from '../../components/Typography';
import { Card } from '../../components/Card';
import { colors } from '../../theme/colors';
import { Topic } from '../../types';

type NavigationProp = NativeStackNavigationProp<TrainingStackParamList, 'TopicMode'>;
type RoutePropType = RouteProp<TrainingStackParamList, 'TopicMode'>;

const TOPIC_META: Record<
  string,
  { label: string; emoji: string; description: string }
> = {
  probability: {
    label: 'Probabilités',
    emoji: '🎲',
    description: 'Maîtrisez les probabilités, loi normale, et distributions.',
  },
  brainteaser: {
    label: 'Brainteaser',
    emoji: '🧠',
    description: "Exercices de logique et questions d'entretien de trading.",
  },
};

export const TopicModeScreen = () => {
  const navigation = useNavigation<NavigationProp>();
  const route = useRoute<RoutePropType>();
  const { topic } = route.params;

  const meta = TOPIC_META[topic] ?? {
    label: topic,
    emoji: '📖',
    description: '',
  };

  return (
    <SafeAreaView style={styles.container} edges={['top', 'bottom']}>
      <View style={styles.header}>
        <TouchableOpacity onPress={() => navigation.goBack()} style={styles.backButton}>
          <Typography variant="bodyBold" color={colors.primary}>
            ← Back
          </Typography>
        </TouchableOpacity>
        <Typography variant="h2" color={colors.text}>
          {meta.emoji}  {meta.label}
        </Typography>
        <Typography variant="body" color={colors.textSecondary} style={styles.subtitle}>
          Choisissez votre mode d'entraînement
        </Typography>
      </View>

      <ScrollView contentContainerStyle={styles.content}>
        {/* Entraînement */}
        <TouchableOpacity
          onPress={() => navigation.navigate('PracticeSetup', { topic: topic as Topic })}
          activeOpacity={0.8}
        >
          <Card style={styles.modeCard}>
            <View style={styles.modeIcon}>
              <Typography variant="h1">🏋️</Typography>
            </View>
            <Typography variant="h3" color={colors.text}>
              Entraînement
            </Typography>
            <Typography variant="body" color={colors.textSecondary} style={styles.modeDescription}>
              Lance un quiz chronométré ou libre sur ce thème.
            </Typography>
          </Card>
        </TouchableOpacity>

        {/* Cours */}
        <TouchableOpacity
          onPress={() =>
            navigation.navigate('QuestionBank', { topic: topic as Topic })
          }
          activeOpacity={0.8}
        >
          <Card style={styles.modeCard}>
            <View style={styles.modeIcon}>
              <Typography variant="h1">📚</Typography>
            </View>
            <Typography variant="h3" color={colors.text}>
              Cours
            </Typography>
            <Typography variant="body" color={colors.textSecondary} style={styles.modeDescription}>
              Parcourez toutes les questions, marquez-les comme vues ou sauvegardez celles à retravailler.
            </Typography>
          </Card>
        </TouchableOpacity>
        <TouchableOpacity onPress={() => navigation.navigate('StudySheets', { topic })} activeOpacity={0.8}>
          <Card style={styles.modeCard}>
            <Typography variant="h3">Fiches</Typography>
            <Typography variant="body" color={colors.textSecondary} style={styles.modeDescription}>Retrouvez les séries à mémoriser, les distributions et les méthodes de l’appendice, avec formules et exemples.</Typography>
          </Card>
        </TouchableOpacity>
      </ScrollView>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: colors.background,
  },
  header: {
    padding: 24,
    paddingBottom: 16,
  },
  backButton: {
    marginBottom: 16,
  },
  subtitle: {
    marginTop: 8,
  },
  content: {
    flexGrow: 1,
    padding: 24,
    gap: 20,
  },
  modeCard: {
    padding: 24,
    alignItems: 'center',
    gap: 12,
  },
  modeIcon: {
    marginBottom: 8,
  },
  modeDescription: {
    textAlign: 'center',
    marginTop: 4,
  },
});
