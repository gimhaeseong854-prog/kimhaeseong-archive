import type { SaveData, StageRecord } from './types';

const STORAGE_KEY = 'cell_guardians_save_v1';
const SAVE_VERSION = 1;

export function createDefaultStageRecord(): StageRecord {
  return {
    cleared: false,
    bestScore: 0,
    stars: 0,
    bestWave: 0,
  };
}

export function createDefaultSaveData(): SaveData {
  return {
    version: SAVE_VERSION,
    highScore: 0,
    totalDefeated: 0,
    muted: false,
    autoWave: false,
    stages: {
      1: createDefaultStageRecord(),
      2: createDefaultStageRecord(),
      3: createDefaultStageRecord(),
      4: createDefaultStageRecord(),
      5: createDefaultStageRecord(),
    },
  };
}

function sanitizeNumber(value: unknown, fallback = 0): number {
  if (typeof value !== 'number' || !Number.isFinite(value) || value < 0) {
    return fallback;
  }
  return Math.floor(value);
}

export function loadSaveData(): SaveData {
  const fallback = createDefaultSaveData();
  if (typeof window === 'undefined') return fallback;
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return fallback;
    const parsed = JSON.parse(raw) as Partial<SaveData>;
    if (!parsed || typeof parsed !== 'object') return fallback;

    const stages: Record<number, StageRecord> = {};
    for (let id = 1; id <= 5; id++) {
      const rec = parsed.stages?.[id];
      stages[id] = {
        cleared: Boolean(rec?.cleared),
        bestScore: sanitizeNumber(rec?.bestScore),
        stars: Math.min(3, sanitizeNumber(rec?.stars)),
        bestWave: sanitizeNumber(rec?.bestWave),
      };
    }

    return {
      version: SAVE_VERSION,
      highScore: sanitizeNumber(parsed.highScore),
      totalDefeated: sanitizeNumber(parsed.totalDefeated),
      muted: Boolean(parsed.muted),
      autoWave: Boolean(parsed.autoWave),
      stages,
    };
  } catch {
    return fallback;
  }
}

export function persistSaveData(data: SaveData): void {
  if (typeof window === 'undefined') return;
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(data));
  } catch {
    // Ignore quota or privacy mode errors gracefully
  }
}

export function isStageUnlocked(data: SaveData, stageId: number): boolean {
  if (stageId <= 1) return true;
  return Boolean(data.stages[stageId - 1]?.cleared);
}

export function getTotalStars(data: SaveData): number {
  let sum = 0;
  for (let id = 1; id <= 5; id++) {
    sum += data.stages[id]?.stars ?? 0;
  }
  return sum;
}

export function recordGameOutcome(
  current: SaveData,
  params: {
    stageId: number;
    score: number;
    waveReached: number;
    defeated: number;
    cleared: boolean;
    stars: number;
  }
): { next: SaveData; isNewRecord: boolean } {
  const prevStage = current.stages[params.stageId] ?? createDefaultStageRecord();
  const isNewStageBest = params.score > prevStage.bestScore;
  const isNewOverallBest = params.score > current.highScore;

  const nextStage: StageRecord = {
    cleared: prevStage.cleared || params.cleared,
    bestScore: Math.max(prevStage.bestScore, params.score),
    stars: Math.max(prevStage.stars, params.cleared ? params.stars : 0),
    bestWave: Math.max(prevStage.bestWave, params.waveReached),
  };

  const next: SaveData = {
    ...current,
    highScore: Math.max(current.highScore, params.score),
    totalDefeated: current.totalDefeated + Math.max(0, params.defeated),
    stages: {
      ...current.stages,
      [params.stageId]: nextStage,
    },
  };

  persistSaveData(next);
  return { next, isNewRecord: isNewOverallBest || (isNewStageBest && params.score > 0) };
}

export function resetSaveData(): SaveData {
  const fresh = createDefaultSaveData();
  persistSaveData(fresh);
  return fresh;
}
