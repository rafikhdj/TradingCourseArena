import React from 'react';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { TrainingStackParamList } from './types';
import { TrainingScreen } from '../screens/training/TrainingScreen';
import { PracticeSetupScreen } from '../screens/practice/PracticeSetupScreen';
import { QuizScreen } from '../screens/practice/QuizScreen';
import { QuizResultScreen } from '../screens/practice/QuizResultScreen';
import { MentalMathModeScreen } from '../screens/training/MentalMathModeScreen';
import { MentalMathTrainingScreen } from '../screens/training/MentalMathTrainingScreen';
import { MentalMathCoursScreen } from '../screens/training/MentalMathCoursScreen';
import { MentalMathQuizScreen } from '../screens/training/MentalMathQuizScreen';
import { MarketMakingSetupScreen } from '../screens/market-making/MarketMakingSetupScreen';
import { MarketMakingGameScreen } from '../screens/market-making/MarketMakingGameScreen';
import { DerivativesModeScreen } from '../screens/training/DerivativesModeScreen';
import { DailyTrainingSetupScreen } from '../screens/training/DailyTrainingSetupScreen';
import { PlanningScreen } from '../screens/training/PlanningScreen';
import { FlashcardDecksScreen } from '../screens/flashcards/FlashcardDecksScreen';
import { FlashcardViewerScreen } from '../screens/flashcards/FlashcardViewerScreen';
import { TopicModeScreen } from '../screens/training/TopicModeScreen';
import { QuestionBankScreen } from '../screens/training/QuestionBankScreen';
import { TaskLibraryScreen } from '../screens/training/TaskLibraryScreen';
import { WeakSpotsScreen } from '../screens/training/WeakSpotsScreen';
import { MentalMathHeatmapScreen } from '../screens/training/MentalMathHeatmapScreen';
import { QuestionEditorScreen } from '../screens/training/QuestionEditorScreen';

import { WorkoutScreen } from '../screens/training/WorkoutScreen';

import { StudySheetsScreen } from '../screens/training/StudySheetsScreen';

const Stack = createNativeStackNavigator<TrainingStackParamList>();

export const TrainingNavigator = () => {
  return (
    <Stack.Navigator
      initialRouteName="Training"
      screenOptions={{
        headerShown: false,
        contentStyle: { backgroundColor: '#0A0E27' },
      }}
    >
      <Stack.Screen name="StudySheets" component={StudySheetsScreen} />
      <Stack.Screen name="Training" component={TrainingScreen} />
      <Stack.Screen name="Workouts" component={WorkoutScreen} />
      <Stack.Screen name="PracticeSetup" component={PracticeSetupScreen} />
      <Stack.Screen name="Quiz" component={QuizScreen} />
      <Stack.Screen name="QuizResult" component={QuizResultScreen} />
      <Stack.Screen name="MentalMathMode" component={MentalMathModeScreen} />
      <Stack.Screen name="MentalMathTraining" component={MentalMathTrainingScreen} />
      <Stack.Screen name="MentalMathCours" component={MentalMathCoursScreen} />
      <Stack.Screen name="MentalMathQuiz" component={MentalMathQuizScreen} />
      <Stack.Screen name="MarketMakingSetup" component={MarketMakingSetupScreen} />
      <Stack.Screen name="MarketMakingGame" component={MarketMakingGameScreen} />
      <Stack.Screen name="DailyTrainingSetup" component={DailyTrainingSetupScreen} />
      <Stack.Screen name="Planning" component={PlanningScreen} />
      <Stack.Screen name="DerivativesMode" component={DerivativesModeScreen} />
      <Stack.Screen name="FlashcardDecks" component={FlashcardDecksScreen} />
      <Stack.Screen name="FlashcardViewer" component={FlashcardViewerScreen} />
      <Stack.Screen name="TopicMode" component={TopicModeScreen} />
      <Stack.Screen name="QuestionBank" component={QuestionBankScreen} />
      <Stack.Screen name="TaskLibrary" component={TaskLibraryScreen} />
      <Stack.Screen name="WeakSpots" component={WeakSpotsScreen} />
      <Stack.Screen name="MentalMathHeatmap" component={MentalMathHeatmapScreen} />
      <Stack.Screen name="QuestionEditor" component={QuestionEditorScreen} />
    </Stack.Navigator>
  );
};

