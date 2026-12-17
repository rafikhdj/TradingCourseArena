import React from 'react';
import { View, StyleSheet, TouchableOpacity } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useNavigation } from '@react-navigation/native';
import { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { TrainingStackParamList } from '../../navigation/types';
import { Typography } from '../../components/Typography';
import { colors } from '../../theme/colors';

type NavigationProp = NativeStackNavigationProp<TrainingStackParamList, 'DerivativesMode'>;

export const DerivativesModeScreen = () => {
  const navigation = useNavigation<NavigationProp>();

  return (
    <SafeAreaView style={styles.container} edges={['top', 'bottom']}>
      <View style={styles.header}>
        <TouchableOpacity onPress={() => navigation.goBack()}>
          <Typography variant="bodyBold" color={colors.primary}>← Back</Typography>
        </TouchableOpacity>
      </View>

      <View style={styles.content}>
        <Typography variant="h2" color={colors.primary} style={styles.title}>
          Derivatives
        </Typography>
        <Typography variant="body" color={colors.textSecondary} style={styles.subtitle}>
          Choose your study mode
        </Typography>

        <View style={styles.cards}>
          <TouchableOpacity
            style={styles.modeCard}
            onPress={() => navigation.navigate('FlashcardDecks', { topic: 'derivatives' })}
            activeOpacity={0.7}
          >
            <View style={styles.modeIcon}>
              <Typography variant="h1">📚</Typography>
            </View>
            <Typography variant="h3" color={colors.text}>Cours</Typography>
            <Typography variant="caption" color={colors.textSecondary} style={styles.modeDescription}>
              Flashcards to learn definitions, formulas, and key concepts
            </Typography>
          </TouchableOpacity>

          <TouchableOpacity
            style={styles.modeCard}
            onPress={() => navigation.navigate('PracticeSetup', { topic: 'derivatives' })}
            activeOpacity={0.7}
          >
            <View style={styles.modeIcon}>
              <Typography variant="h1">🎯</Typography>
            </View>
            <Typography variant="h3" color={colors.text}>Entraînement</Typography>
            <Typography variant="caption" color={colors.textSecondary} style={styles.modeDescription}>
              Quiz with MCQ and numeric questions to test your knowledge
            </Typography>
          </TouchableOpacity>
        </View>
      </View>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: colors.background,
  },
  header: {
    padding: 16,
  },
  content: {
    flex: 1,
    padding: 24,
    alignItems: 'center',
  },
  title: {
    marginBottom: 8,
  },
  subtitle: {
    marginBottom: 40,
  },
  cards: {
    width: '100%',
    gap: 20,
  },
  modeCard: {
    backgroundColor: colors.surfaceLight,
    borderRadius: 20,
    padding: 28,
    alignItems: 'center',
    gap: 12,
    borderWidth: 2,
    borderColor: colors.border,
  },
  modeIcon: {
    width: 64,
    height: 64,
    borderRadius: 16,
    backgroundColor: colors.primary + '15',
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 4,
  },
  modeDescription: {
    textAlign: 'center',
    lineHeight: 18,
  },
});
