export type AppSection = 'levels' | 'speed-lab' | 'games' | 'plan';

export interface TableProgress {
  table: number;
  unlocked: boolean;
  passed: boolean;
  bestScore: number; // out of 12
  bestAvgTimeSec: number | null; // average seconds per question
  fastMastery: boolean; // passed with >= 10/12 and avgTimeSec <= 5.0
  attempts: number;
  weakFacts: number[]; // factors 1..12 where user was slow (>5s) or wrong
  lastPracticedAt: number | null;
}

export interface FactStat {
  attempts: number;
  correct: number;
  avgTimeMs: number;
}

export interface UserProgressState {
  tables: Record<number, TableProgress>;
  factStats: Record<string, FactStat>; // key: "a_b"
  totalSolved: number;
  totalUnder5s: number;
  gamesPlayed: number;
  bestBlitzScore: number;
  fastestSingleAnswerMs: number | null;
  soundEnabled: boolean;
  voiceEnabled: boolean;
}

export type NotificationKind = 'unlock' | 'record' | 'milestone';

export interface AppNotification {
  id: string;
  kind: NotificationKind;
  title: string;
  message: string;
  metric?: string;
  actionLabel?: string;
  actionTable?: number;
}

export interface MentalStep {
  label: string;
  expression: string;
  note: string;
}

export interface MentalTrickBreakdown {
  a: number;
  b: number;
  product: number;
  strategyTitle: string;
  estimatedSeconds: string;
  summary: string;
  steps: MentalStep[];
  splitParts?: {
    leftLabel: string;
    leftCount: number;
    leftValue: number;
    rightLabel: string;
    rightCount: number;
    rightValue: number;
  };
  commutedNote?: string;
}

export interface TableCurriculum {
  table: number;
  title: string;
  trickName: string;
  trickSummary: string;
  targetSeconds: string;
  dayGroup: 1 | 2;
  dayOrderLabel: string;
  estimatedMinutes: number;
  visualKind: 'identity' | 'doubling' | 'halving' | 'fingers9' | 'split' | 'tens' | 'eleven';
  keyExample: { a: number; b: number };
}
