import type {
  BuildingStyleId,
  MaterialPaletteId,
  SoundProfileId,
  StudioThemeId,
} from '../core/themes';

export type BoardSize = 4 | 5 | 6;

export type DifficultyId = 'beginner' | 'easy' | 'medium' | 'hard' | 'expert' | 'master';

export const DIFFICULTIES_BY_SIZE: Record<BoardSize, DifficultyId[]> = {
  4: ['beginner', 'easy', 'medium', 'hard'],
  5: ['easy', 'medium', 'hard', 'expert'],
  6: ['medium', 'hard', 'expert', 'master'],
};

export const DIFFICULTY_LABELS: Record<DifficultyId, string> = {
  beginner: 'Başlangıç',
  easy: 'Kolay',
  medium: 'Orta',
  hard: 'Zor',
  expert: 'Uzman',
  master: 'Usta',
};

export type Direction = 'top' | 'bottom' | 'left' | 'right';

export interface Clues {
  top: (number | null)[];
  bottom: (number | null)[];
  left: (number | null)[];
  right: (number | null)[];
}

export interface DifficultyMetrics {
  clueCount: number;
  maxClues: number;
  emptyClues: number;
  directLineCount: number;
  multiCandidateCells: number;
  chainDepth: number;
  branchCount: number;
  logicSolved: boolean;
  score: number;
}

export interface PuzzleDefinition {
  id: string;
  title: string;
  size: BoardSize;
  difficulty: DifficultyId;
  source: 'catalog' | 'generated' | 'custom';
  clues: Clues;
  solution: number[][];
  parSeconds: number;
  signature: string;
  metrics: DifficultyMetrics;
}

export type LineClueState = 'empty' | 'incomplete' | 'satisfied' | 'violated';

export interface ConflictInfo {
  cells: Set<string>; // "r,c"
  duplicateCells: Set<string>;
  clueViolations: {
    direction: Direction;
    index: number;
    expected: number;
    actual: number | null;
    reason: 'count' | 'impossible';
  }[];
}

export interface LineStatus {
  direction: Direction;
  index: number;
  clue: number | null;
  state: LineClueState;
  visible: number | null;
  complete: boolean;
  hasDuplicate: boolean;
}

export interface ValidationResult {
  isComplete: boolean;
  isSolved: boolean;
  hasErrors: boolean;
  filledCount: number;
  totalCells: number;
  conflicts: ConflictInfo;
  rowComplete: boolean[];
  colComplete: boolean[];
  lineStatuses: Record<Direction, LineStatus[]>;
}

export type HintTier = 1 | 2 | 3 | 4;

export interface HintResult {
  tier: HintTier;
  title: string;
  message: string;
  highlightRow: number | null;
  highlightCol: number | null;
  highlightDirection: Direction | null;
  highlightCell: { row: number; col: number } | null;
  candidates: number[];
  suggestedValue: number | null;
  isConflictFix: boolean;
}

export interface HistoryEntry {
  grid: number[][];
  notes: number[][];
}

export interface PuzzleRecord {
  completed: boolean;
  bestSeconds: number | null;
  bestMoves: number | null;
  stars: 1 | 2 | 3;
  completedCount: number;
  lastPlayedAt: string;
}

export interface PlayerPreferences {
  studioTheme: StudioThemeId;
  materialPalette: MaterialPaletteId;
  soundProfile: SoundProfileId;
  soundMuted: boolean;
  soundVolume: number;
  autoClearNotes: boolean;
  showSightlines: boolean;
  showBuildingNumbers: boolean;
  buildingStyle: BuildingStyleId;
  tutorialSeen: boolean;
}

export interface SavedSession {
  puzzle: PuzzleDefinition;
  grid: number[][];
  notes: number[][];
  elapsedSeconds: number;
  moves: number;
  hintsUsed: number;
  undoStack: HistoryEntry[];
  redoStack: HistoryEntry[];
  savedAt: string;
}

export interface PlayerProgress {
  version: 1;
  preferences: PlayerPreferences;
  records: Record<string, PuzzleRecord>;
  seenSignatures: string[];
  dailyCompletedDates: string[];
  customPuzzles: PuzzleDefinition[];
  activeSession: SavedSession | null;
}

export type ScreenMode = 'title' | 'playing' | 'paused' | 'gameover';

export function cellKey(row: number, col: number): string {
  return `${row},${col}`;
}
