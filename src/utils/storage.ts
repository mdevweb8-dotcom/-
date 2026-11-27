import { TableProgress, UserProgressState } from '../types';

const STORAGE_KEY = 'wamdat_aldarb_progress_v1';

export function createInitialProgress(): UserProgressState {
  const tables: Record<number, TableProgress> = {};
  for (let i = 1; i <= 12; i++) {
    tables[i] = {
      table: i,
      unlocked: i === 1,
      passed: false,
      bestScore: 0,
      bestAvgTimeSec: null,
      fastMastery: false,
      attempts: 0,
      weakFacts: [],
      lastPracticedAt: null,
    };
  }

  return {
    tables,
    factStats: {},
    totalSolved: 0,
    totalUnder5s: 0,
    gamesPlayed: 0,
    bestBlitzScore: 0,
    fastestSingleAnswerMs: null,
    soundEnabled: true,
    voiceEnabled: false,
  };
}

export function loadProgress(): UserProgressState {
  if (typeof window === 'undefined') return createInitialProgress();
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return createInitialProgress();
    const parsed = JSON.parse(raw) as Partial<UserProgressState>;
    const base = createInitialProgress();

    const mergedTables: Record<number, TableProgress> = { ...base.tables };
    if (parsed.tables) {
      for (let i = 1; i <= 12; i++) {
        if (parsed.tables[i]) {
          mergedTables[i] = {
            ...base.tables[i],
            ...parsed.tables[i],
            unlocked: i === 1 ? true : Boolean(parsed.tables[i].unlocked),
          };
        }
      }
      // Enforce sequential invariant: table i is unlocked if table i-1 is passed
      for (let i = 2; i <= 12; i++) {
        if (mergedTables[i - 1]?.passed) {
          mergedTables[i].unlocked = true;
        }
      }
    }

    return {
      ...base,
      ...parsed,
      tables: mergedTables,
    };
  } catch {
    return createInitialProgress();
  }
}

export function saveProgress(state: UserProgressState): void {
  if (typeof window === 'undefined') return;
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
  } catch {
    // Ignore storage quota errors
  }
}

export function getNextTargetTable(state: UserProgressState): number {
  for (let i = 1; i <= 12; i++) {
    if (state.tables[i]?.unlocked && !state.tables[i]?.passed) {
      return i;
    }
  }
  return 12;
}

export function getUnlockedTablesList(state: UserProgressState): number[] {
  const list: number[] = [];
  for (let i = 1; i <= 12; i++) {
    if (state.tables[i]?.unlocked) list.push(i);
  }
  return list.length > 0 ? list : [1];
}
