import type {
  BuildingStyleId,
  MaterialPaletteId,
  SoundProfileId,
  StudioThemeId,
} from '../core/themes';
import type {
  PlayerPreferences,
  PlayerProgress,
  PuzzleDefinition,
  SavedSession,
} from './types';

export const STORAGE_KEY = 'skyscrapers_progress_v1';

export const DEFAULT_PREFERENCES: PlayerPreferences = {
  studioTheme: 'walnut',
  materialPalette: 'natural',
  soundProfile: 'wood',
  soundMuted: false,
  soundVolume: 0.85,
  autoClearNotes: true,
  showSightlines: true,
  showBuildingNumbers: false,
  buildingStyle: 'classic',
  tutorialSeen: false,
};

export function createInitialProgress(): PlayerProgress {
  return {
    version: 1,
    preferences: { ...DEFAULT_PREFERENCES },
    records: {},
    seenSignatures: [],
    dailyCompletedDates: [],
    customPuzzles: [],
    activeSession: null,
  };
}

/**
 * 3-Yıldız Kuralı (Pentamus Atölyesi Standardı):
 * 3★: 0 ipucu & süre <= parSeconds
 * 2★: <= 1 ipucu & süre <= parSeconds * 1.8
 * 1★: diğer tamamlanmalar
 */
export function calculateStars(
  parSeconds: number,
  elapsedSeconds: number,
  hintsUsed: number
): 1 | 2 | 3 {
  if (hintsUsed === 0 && elapsedSeconds <= parSeconds) return 3;
  if (hintsUsed <= 1 && elapsedSeconds <= parSeconds * 1.8) return 2;
  return 1;
}

const VALID_THEMES: Set<string> = new Set<StudioThemeId>([
  'birch',
  'walnut',
  'olive',
  'pomegranate',
  'cedar',
  'carrara',
  'night',
  'obsidian',
  'velvet',
  'sapphire',
  'slate',
]);

const VALID_PALETTES: Set<string> = new Set<MaterialPaletteId>([
  'natural',
  'classic',
  'marble',
  'iznik',
  'sunset',
  'magma',
  'stained',
  'metallic',
  'pastel',
  'marshmallow',
]);

const VALID_SOUNDS: Set<string> = new Set<SoundProfileId>([
  'wood',
  'marble',
  'wind',
  'crystal',
  'bamboo',
  'brass',
]);

const VALID_BUILDING_STYLES: Set<string> = new Set<BuildingStyleId>([
  'classic',
  'newyork',
  'paris',
  'istanbul',
  'china',
  'russia',
  'dubai',
  'london',
]);

export function loadProgress(storage?: Pick<Storage, 'getItem'>): PlayerProgress {
  const store = storage ?? (typeof localStorage !== 'undefined' ? localStorage : undefined);
  if (!store) return createInitialProgress();
  try {
    const raw = store.getItem(STORAGE_KEY);
    if (!raw) return createInitialProgress();
    const parsed = JSON.parse(raw) as Partial<PlayerProgress>;
    if (!parsed || typeof parsed !== 'object') return createInitialProgress();

    const p = parsed.preferences ?? ({} as Partial<PlayerPreferences>);
    const preferences: PlayerPreferences = {
      studioTheme:
        p.studioTheme && VALID_THEMES.has(p.studioTheme) ? p.studioTheme : DEFAULT_PREFERENCES.studioTheme,
      materialPalette:
        p.materialPalette && VALID_PALETTES.has(p.materialPalette)
          ? p.materialPalette
          : DEFAULT_PREFERENCES.materialPalette,
      soundProfile:
        p.soundProfile && VALID_SOUNDS.has(p.soundProfile)
          ? p.soundProfile
          : DEFAULT_PREFERENCES.soundProfile,
      soundMuted: typeof p.soundMuted === 'boolean' ? p.soundMuted : DEFAULT_PREFERENCES.soundMuted,
      soundVolume:
        typeof p.soundVolume === 'number' && Number.isFinite(p.soundVolume)
          ? Math.max(0, Math.min(1, p.soundVolume))
          : DEFAULT_PREFERENCES.soundVolume,
      autoClearNotes:
        typeof p.autoClearNotes === 'boolean' ? p.autoClearNotes : DEFAULT_PREFERENCES.autoClearNotes,
      showSightlines:
        typeof p.showSightlines === 'boolean' ? p.showSightlines : DEFAULT_PREFERENCES.showSightlines,
      showBuildingNumbers:
        typeof p.showBuildingNumbers === 'boolean'
          ? p.showBuildingNumbers
          : DEFAULT_PREFERENCES.showBuildingNumbers,
      buildingStyle:
        p.buildingStyle && VALID_BUILDING_STYLES.has(p.buildingStyle)
          ? p.buildingStyle
          : DEFAULT_PREFERENCES.buildingStyle,
      tutorialSeen: typeof p.tutorialSeen === 'boolean' ? p.tutorialSeen : false,
    };

    return {
      version: 1,
      preferences,
      records: parsed.records && typeof parsed.records === 'object' ? parsed.records : {},
      seenSignatures: Array.isArray(parsed.seenSignatures) ? parsed.seenSignatures.slice(-500) : [],
      dailyCompletedDates: Array.isArray(parsed.dailyCompletedDates)
        ? parsed.dailyCompletedDates
        : [],
      customPuzzles: Array.isArray(parsed.customPuzzles) ? parsed.customPuzzles : [],
      activeSession: isValidSavedSession(parsed.activeSession) ? parsed.activeSession : null,
    };
  } catch {
    return createInitialProgress();
  }
}

function isValidSavedSession(value: unknown): value is SavedSession {
  if (!value || typeof value !== 'object') return false;
  const s = value as Partial<SavedSession>;
  if (!s.puzzle || !Array.isArray(s.grid) || !Array.isArray(s.notes)) return false;
  const n = s.puzzle.size;
  if (n !== 4 && n !== 5 && n !== 6) return false;
  return s.grid.length === n && s.notes.length === n;
}

export function saveProgress(
  progress: PlayerProgress,
  storage?: Pick<Storage, 'setItem'>
): void {
  const store = storage ?? (typeof localStorage !== 'undefined' ? localStorage : undefined);
  if (!store) return;
  try {
    store.setItem(STORAGE_KEY, JSON.stringify(progress));
  } catch {
    // Depolama kotası dolarsa sessizce devam et
  }
}

export function getLocalDateKey(date = new Date()): string {
  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, '0');
  const d = String(date.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

export function computeDailyStreak(
  dailyCompletedDates: readonly string[],
  now = new Date()
): number {
  if (!dailyCompletedDates.length) return 0;
  const set = new Set(dailyCompletedDates);
  const cursor = new Date(now.getFullYear(), now.getMonth(), now.getDate());
  if (!set.has(getLocalDateKey(cursor))) {
    cursor.setDate(cursor.getDate() - 1);
  }
  let streak = 0;
  while (set.has(getLocalDateKey(cursor))) {
    streak++;
    cursor.setDate(cursor.getDate() - 1);
  }
  return streak;
}

export function recordPuzzleCompletion(
  prev: PlayerProgress,
  puzzle: PuzzleDefinition,
  elapsedSeconds: number,
  moves: number,
  hintsUsed: number,
  options?: { isDaily?: boolean }
): PlayerProgress {
  const stars = calculateStars(puzzle.parSeconds, elapsedSeconds, hintsUsed);
  const existing = prev.records[puzzle.id];
  const today = getLocalDateKey();

  const seenSet = new Set(prev.seenSignatures);
  seenSet.add(puzzle.signature);

  const dailySet = new Set(prev.dailyCompletedDates);
  if (options?.isDaily) {
    dailySet.add(today);
  }

  return {
    ...prev,
    records: {
      ...prev.records,
      [puzzle.id]: {
        completed: true,
        bestSeconds:
          existing?.bestSeconds != null
            ? Math.min(existing.bestSeconds, elapsedSeconds)
            : elapsedSeconds,
        bestMoves:
          existing?.bestMoves != null ? Math.min(existing.bestMoves, moves) : moves,
        stars: existing ? (Math.max(existing.stars, stars) as 1 | 2 | 3) : stars,
        completedCount: (existing?.completedCount ?? 0) + 1,
        lastPlayedAt: new Date().toISOString(),
      },
    },
    seenSignatures: Array.from(seenSet).slice(-500),
    dailyCompletedDates: Array.from(dailySet).slice(-120),
    activeSession: null,
  };
}

export function addCustomPuzzle(
  prev: PlayerProgress,
  puzzle: PuzzleDefinition
): PlayerProgress {
  const filtered = prev.customPuzzles.filter((p) => p.signature !== puzzle.signature);
  return {
    ...prev,
    customPuzzles: [puzzle, ...filtered],
  };
}

export function markSeenSignature(prev: PlayerProgress, signature: string): PlayerProgress {
  if (prev.seenSignatures.includes(signature)) return prev;
  return {
    ...prev,
    seenSignatures: [...prev.seenSignatures.slice(-499), signature],
  };
}

/**
 * Tercihleri (tema, palet, ses, görünüm) koruyarak ilerlemeyi sıfırlar.
 */
export function resetPlayerProgress(
  prev: PlayerProgress,
  keepPreferences = true
): PlayerProgress {
  return {
    version: 1,
    preferences: keepPreferences ? { ...prev.preferences } : { ...DEFAULT_PREFERENCES },
    records: {},
    seenSignatures: [],
    dailyCompletedDates: [],
    customPuzzles: keepPreferences ? prev.customPuzzles : [],
    activeSession: null,
  };
}
