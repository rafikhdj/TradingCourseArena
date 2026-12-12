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
  PracticeSetup: { topic?: Topic } | undefined;
  Quiz: { 
    questions: any[]; 
    config: any; 
    isMentalMath?: boolean;
  };
  QuizResult: { attempts: any[]; questions: any[]; config: any; timeSpent: number; isMentalMath?: boolean };
  // Mental Math new screens
  MentalMathMode: undefined;
  MentalMathTraining: undefined;
  MentalMathCours: undefined;
  MentalMathQuiz: {
    mode: 'easy' | 'hard' | 'cours' | 'drill';
    durationSeconds: number;
    operations?: string[];
    methodIds?: string[];
    multSize?: '1x1' | '1x2' | '2x2';
    drillPairs?: { a: number; b: number }[];
  };
  WeakSpots: undefined;
  MentalMathHeatmap: undefined;
  // Market Making screens
  MarketMakingSetup: undefined;
  MarketMakingGame: {
    scenario: MarketMakingScenario;
    spreadType: SpreadType;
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

