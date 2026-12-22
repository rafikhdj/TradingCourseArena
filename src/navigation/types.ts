import type { WorkoutLaunch } from '../services/workouts';
import type { NavigatorScreenParams } from '@react-navigation/native';
import { Topic, Difficulty, MarketMakingScenario, SpreadType } from '../types';

export type AuthStackParamList = {
  Welcome: undefined;
  SignIn: undefined;
  SignUp: undefined;
};

export type HomeStackParamList = {
  Home: undefined; // Infinite quiz screen
};

export type TrainingStackParamList = {
  Training: undefined;
  Workouts: undefined;
  PracticeSetup: { topic?: Topic; numberOfQuestions?: number; difficulty?:Difficulty|'all'; workout?: WorkoutLaunch } | undefined;
  Quiz: { 
    questions: any[]; 
    config: any; 
    isMentalMath?: boolean;
    workout?: WorkoutLaunch;
  };
  QuizResult: { attempts: any[]; questions: any[]; config: any; timeSpent: number; isMentalMath?: boolean; workout?: WorkoutLaunch };
  // Mental Math new screens
  MentalMathMode: undefined;
  MentalMathTraining: undefined;
  MentalMathCours: undefined;
  MentalMathQuiz: {
    mode: 'easy' | 'hard' | 'cours' | 'drill' | 'zetamac';
    durationSeconds: number;
    operations?: string[];
    methodIds?: string[];
    multSize?: '1x1' | '1x2' | '2x2';
    drillPairs?: { a: number; b: number }[];
    workout?: WorkoutLaunch;
  };
  WeakSpots: undefined;
  MentalMathHeatmap: undefined;
  // Market Making screens
  MarketMakingSetup: { workout?: WorkoutLaunch; spreadType?:SpreadType; category?:'all'|'fact'|'guesstimate'; preferUnplayed?:boolean } | undefined;
  MarketMakingGame: {
    ownerUserId?: string | null;
    scenario: MarketMakingScenario;
    spreadType: SpreadType;
    workout?: WorkoutLaunch;
  };
  // Daily Training
  DailyTrainingSetup: undefined;
  // Planning
  Planning: undefined;
  // Derivatives / Flashcards
  DerivativesMode: undefined;
  FlashcardDecks: { topic: string };
  FlashcardViewer: { deckId: string; deckTitle: string };
  // Topic mode (Proba / Brainteaser)
  TopicMode: { topic: Topic };
  // Question Bank (Cours)
  QuestionBank: { topic: Topic };
  StudySheets: { topic: Topic };
  // Task Library
  TaskLibrary: undefined;
  // Question Editor
  QuestionEditor: { questionId: string; topic: string };
};

export type ArenaStackParamList = {
  ArenaHome: undefined;
  MockBattle: undefined;
};

export type ProfileStackParamList = {
  Profile: undefined;
  EditProfile: undefined;
  MentalMathStats: undefined;
};

export type MainTabParamList = {
  HomeTab: NavigatorScreenParams<HomeStackParamList>;
  TrainingTab: NavigatorScreenParams<TrainingStackParamList>;
  ProfileTab: NavigatorScreenParams<ProfileStackParamList>;
};

export type RootStackParamList = {
  Auth: NavigatorScreenParams<AuthStackParamList>;
  Main: NavigatorScreenParams<MainTabParamList>;
};

