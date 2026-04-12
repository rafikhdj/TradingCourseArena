export type Subject = 'mental_math' | 'options' | 'probas' | 'brain_teasers' | 'market_making';
export type DayType = 'bureau' | 'teletravail' | 'weekend';

export type Block = {
  id: string;
  subject: Subject;
  label: string;
  duration: number; // minutes
  time: string;
  note: string;
};

export const SUBJECT_COLORS: Record<Subject, string> = {
  mental_math:   '#F59E0B',
  options:       '#3B82F6',
  probas:        '#10B981',
  brain_teasers: '#FF6B6B',
  market_making: '#7B61FF',
};

export const SUBJECT_LABELS: Record<Subject, string> = {
  mental_math:   'Mental Math',
  options:       'Options',
  probas:        'Probas',
  brain_teasers: 'Brain Teasers',
  market_making: 'Market Making',
};

export const DAY_TYPE_LABELS: Record<DayType, string> = {
  bureau:      'Bureau',
  teletravail: 'Télétravail',
  weekend:     'Weekend',
};

export const PLANNING_BLOCKS: Record<DayType, Block[]> = {
  bureau: [
    {
      id: 'bureau_1',
      subject: 'mental_math',
      label: 'Mental Math',
      duration: 20,
      time: '6h30',
      note: 'Zetamach sprint',
    },
    {
      id: 'bureau_2',
      subject: 'options',
      label: 'Options',
      duration: 45,
      time: '6h50',
      note: 'Greeks / vol surface',
    },
    {
      id: 'bureau_3',
      subject: 'probas',
      label: 'Probabilités',
      duration: 45,
      time: '19h15',
      note: 'Bayes / combinatoire',
    },
    {
      id: 'bureau_4',
      subject: 'brain_teasers',
      label: 'Brain Teasers',
      duration: 45,
      time: '20h10',
      note: '1 exercice chronométré',
    },
    {
      id: 'bureau_5',
      subject: 'market_making',
      label: 'Market Making',
      duration: 20,
      time: '20h55',
      note: 'Flashcards review',
    },
  ],

  teletravail: [
    {
      id: 'teletravail_1',
      subject: 'mental_math',
      label: 'Mental Math',
      duration: 20,
      time: '8h30',
      note: 'Avant ouverture',
    },
    {
      id: 'teletravail_2',
      subject: 'options',
      label: 'Options',
      duration: 45,
      time: '12h00',
      note: 'Maturité → Vega/Gamma links',
    },
    {
      id: 'teletravail_3',
      subject: 'probas',
      label: 'Probabilités',
      duration: 45,
      time: '18h30',
      note: 'Markov / EV / Bayes',
    },
    {
      id: 'teletravail_4',
      subject: 'brain_teasers',
      label: 'Brain Teasers',
      duration: 45,
      time: '19h25',
      note: '2 puzzles + explication',
    },
    {
      id: 'teletravail_5',
      subject: 'market_making',
      label: 'Market Making',
      duration: 35,
      time: '20h20',
      note: 'Simulation / scénarios',
    },
  ],

  weekend: [
    {
      id: 'weekend_1',
      subject: 'mental_math',
      label: 'Mental Math',
      duration: 20,
      time: '9h00',
      note: 'Zetamach + record',
    },
    {
      id: 'weekend_2',
      subject: 'options',
      label: 'Options',
      duration: 60,
      time: '9h20',
      note: 'Vol skew / smile / impact temps',
    },
    {
      id: 'weekend_3',
      subject: 'probas',
      label: 'Probabilités',
      duration: 60,
      time: '10h30',
      note: 'Exercices type Mako / Wintermute',
    },
    {
      id: 'weekend_4',
      subject: 'brain_teasers',
      label: 'Brain Teasers',
      duration: 45,
      time: '11h30',
      note: '3 puzzles difficulté croissante',
    },
    {
      id: 'weekend_5',
      subject: 'market_making',
      label: 'Market Making',
      duration: 60,
      time: '14h00',
      note: 'Simulation complète P&L',
    },
  ],
};
