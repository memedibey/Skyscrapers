/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { lazy, Suspense, useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  AlertTriangle,
  ArrowRight,
  BookOpen,
  CheckCircle2,
  Grid3X3,
  Home,
  Info,
  Lightbulb,
  Maximize2,
  Minimize2,
  Palette,
  Pause,
  RotateCcw,
  Shuffle,
  Sparkles,
  Trophy,
  Volume2,
  VolumeX,
} from 'lucide-react';
import { ActionBar, BrushLockToggle, HeightRack, ModeSwitch, type PlacementToolMode } from './components/ActionControls';
import { BrandLogo } from './components/BrandLogo';
import { ConfirmModal, PauseModal, VictoryModal } from './components/GameModals';
import { type ClueHoverInfo, SkyscrapersBoard } from './components/SkyscrapersBoard';
import { SkyscraperSvg } from './components/SkyscraperSvg';
import { StudioBackdrop } from './components/StudioBackdrop';
import { TitleScreen } from './components/TitleScreen';
import { audioEngine, SOUND_PROFILE_ORDER } from './core/audio';
import { triggerHaptic } from './core/haptics';
import {
  applyThemeToDocument,
  BUILDING_STYLE_ORDER,
  type BuildingStyleId,
  MATERIAL_PALETTE_ORDER,
  MATERIAL_PALETTES,
  type MaterialPaletteId,
  type SoundProfileId,
  STUDIO_THEME_ORDER,
  STUDIO_THEMES,
  type StudioThemeId,
  type WeightTier,
} from './core/themes';
import {
  getCatalogByFilter,
  getDefaultPuzzle,
  getNextCatalogPuzzle,
  TOTAL_CATALOG_COUNT,
} from './game/catalog';
import { generatePuzzle } from './game/generator';
import {
  addCustomPuzzle,
  calculateStars,
  computeDailyStreak,
  getLocalDateKey,
  loadProgress,
  markSeenSignature,
  recordPuzzleCompletion,
  resetPlayerProgress,
  saveProgress,
} from './game/progress';
import { cloneGrid, createEmptyGrid, validateGrid } from './game/rules';
import { generateHint, solveSkyscrapers } from './game/solver';

const PuzzleCatalogModal = lazy(() =>
  import('./components/PuzzleCatalogModal').then((m) => ({ default: m.PuzzleCatalogModal }))
);
const SettingsDrawer = lazy(() =>
  import('./components/SettingsDrawer').then((m) => ({ default: m.SettingsDrawer }))
);
const TutorialModal = lazy(() =>
  import('./components/TutorialModal').then((m) => ({ default: m.TutorialModal }))
);
import {
  type BoardSize,
  cellKey,
  DIFFICULTIES_BY_SIZE,
  DIFFICULTY_LABELS,
  type DifficultyId,
  type Direction,
  type HintResult,
  type HintTier,
  type HistoryEntry,
  type PlayerPreferences,
  type PlayerProgress,
  type PuzzleDefinition,
  type ScreenMode,
} from './game/types';

const CLUE_DIR_LABELS: Record<Direction, string> = {
  top: 'Üstten',
  bottom: 'Alttan',
  left: 'Soldan',
  right: 'Sağdan',
};

function formatTime(sec: number): string {
  const m = Math.floor(sec / 60);
  const s = sec % 60;
  return `${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`;
}

function getWeightForHeight(h: number, size: BoardSize): WeightTier {
  const ratio = size <= 1 ? 0.5 : (h - 1) / (size - 1);
  if (ratio < 0.34) return 'light';
  if (ratio < 0.68) return 'medium';
  return 'dark';
}

function computeViewportLayout(
  vw: number,
  vh: number,
  size: BoardSize,
  isFullscreen = false
) {
  const isTouchDevice =
    typeof window !== 'undefined' &&
    typeof window.matchMedia === 'function' &&
    window.matchMedia('(pointer: coarse)').matches;
  const isLandscapeDock =
    vw > vh && vw >= 540 && (vw < 1200 || vh < 680 || (isTouchDevice && vw < 1366));
  const isDesktop = vw >= 1024 && !isLandscapeDock;
  const isPortraitTablet = !isDesktop && !isLandscapeDock && vw >= 640;
  const isPortraitPhone = !isDesktop && !isLandscapeDock && vw < 640;

  // Sıkı çerçeve sayesinde kazanılan alan doğrudan oynanabilir hücrelere aktarılır!
  const effectiveCells = size + 0.9;
  const fixedBoardFrame = size === 6 ? 26 : 28;

  let cellSize = 72;
  if (isLandscapeDock) {
    const isShortPhone = vh < 540;
    const leftPanelW = isShortPhone ? 118 : 98;
    const rightStatusW = vw >= 768 ? 194 : 0;
    const sideOverhead = leftPanelW + rightStatusW + (isShortPhone ? 20 : 32) + fixedBoardFrame;
    const verticalChrome = (isFullscreen ? (isShortPhone ? 102 : 114) : isShortPhone ? 120 : 138) + fixedBoardFrame;
    cellSize = Math.max(
      28,
      Math.min(
        isShortPhone ? 68 : 112,
        Math.floor((vw - sideOverhead) / effectiveCells),
        Math.floor((vh - verticalChrome) / effectiveCells)
      )
    );
  } else if (isPortraitPhone) {
    const sideOverhead = 18 + fixedBoardFrame;
    const verticalChrome = (isFullscreen ? 294 : 314) + fixedBoardFrame;
    cellSize = Math.max(
      36,
      Math.min(
        82,
        Math.floor((vw - sideOverhead) / effectiveCells),
        Math.floor((vh - verticalChrome) / effectiveCells)
      )
    );
  } else if (isPortraitTablet) {
    const sideOverhead = 24 + fixedBoardFrame;
    const verticalChrome = (isFullscreen ? 330 : 356) + fixedBoardFrame;
    cellSize = Math.max(
      48,
      Math.min(
        116,
        Math.floor((vw - sideOverhead) / effectiveCells),
        Math.floor((vh - verticalChrome) / effectiveCells)
      )
    );
  } else {
    // Desktop simetrik kanatlı düzen: gökdelenler alt alta ve tahtanın SAĞLI SOLLU hemen dibinde!
    const wingW = isFullscreen ? (vw >= 1440 ? 112 : 104) : vw >= 1440 ? 118 : 108;
    const sideOverhead = wingW * 2 + (isFullscreen ? 20 : 28) + fixedBoardFrame;
    const verticalChrome = (isFullscreen ? 128 : 154) + fixedBoardFrame;
    cellSize = Math.max(
      52,
      Math.min(
        size === 4
          ? isFullscreen ? 174 : 162
          : size === 5
          ? isFullscreen ? 144 : 134
          : isFullscreen ? 120 : 110,
        Math.floor((Math.min(vw, 1920) - sideOverhead) / effectiveCells),
        Math.floor((vh - verticalChrome) / effectiveCells)
      )
    );
  }

  const clueSize = Math.max(24, Math.min(38, Math.round(cellSize * 0.42)));
  const mode: 'desktop' | 'landscape' | 'portrait' = isDesktop
    ? 'desktop'
    : isLandscapeDock
    ? 'landscape'
    : 'portrait';

  return { mode, isShortPhone: isLandscapeDock && vh < 540, cellSize, clueSize };
}

export default function App() {
  const [progress, setProgress] = useState<PlayerProgress>(() => loadProgress());
  const [screenMode, setScreenMode] = useState<ScreenMode>(() => {
    if (typeof window !== 'undefined' && window.location.search.includes('autostart=1')) {
      return 'playing';
    }
    return 'title';
  });

  const initialPuzzle = useMemo(() => {
    if (
      typeof window !== 'undefined' &&
      window.location.search.includes('autostart=1') &&
      progress.activeSession
    ) {
      return progress.activeSession.puzzle;
    }
    return getDefaultPuzzle();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const [puzzle, setPuzzle] = useState<PuzzleDefinition>(initialPuzzle);
  const [grid, setGrid] = useState<number[][]>(() => createEmptyGrid(initialPuzzle.size));
  const [notes, setNotes] = useState<number[][]>(() => createEmptyGrid(initialPuzzle.size));
  const [selectedCell, setSelectedCell] = useState<{ row: number; col: number } | null>({
    row: 0,
    col: 0,
  });
  const [noteMode, setNoteMode] = useState(false);
  const [eraseMode, setEraseMode] = useState(false);
  const [activeHeight, setActiveHeight] = useState<number | null>(null);
  const [brushLocked, setBrushLocked] = useState(false);
  const toolMode: PlacementToolMode = eraseMode ? 'erase' : noteMode ? 'note' : 'place';
  const [undoStack, setUndoStack] = useState<HistoryEntry[]>([]);
  const [redoStack, setRedoStack] = useState<HistoryEntry[]>([]);
  const [elapsedSeconds, setElapsedSeconds] = useState(0);
  const [moves, setMoves] = useState(0);
  const [hintsUsed, setHintsUsed] = useState(0);
  const [hintTierNext, setHintTierNext] = useState<HintTier>(1);
  const [activeHint, setActiveHint] = useState<HintResult | null>(null);
  const [checkedErrors, setCheckedErrors] = useState<Set<string>>(new Set());
  const [statusMessage, setStatusMessage] = useState<string | null>(null);
  const [hoveredClueInfo, setHoveredClueInfo] = useState<ClueHoverInfo | null>(null);
  const [lastPlacedCell, setLastPlacedCell] = useState<{
    row: number;
    col: number;
    seq: number;
  } | null>(null);
  const seqRef = useRef(0);

  interface DragSession {
    source: 'rack' | 'board';
    height: number;
    fromRow?: number;
    fromCol?: number;
    startX: number;
    startY: number;
    x: number;
    y: number;
    active: boolean;
    hoverCell: { row: number; col: number } | null;
  }
  const [dragState, setDragState] = useState<DragSession | null>(null);
  const dragRef = useRef<DragSession | null>(null);
  const suppressNextClickRef = useRef(false);

  // Modallar ve çekmeceler
  const [showTutorial, setShowTutorial] = useState(false);
  const [showCatalog, setShowCatalog] = useState(false);
  const [showSettings, setShowSettings] = useState(false);
  const [showInfoPopover, setShowInfoPopover] = useState(false);
  const [confirmReveal, setConfirmReveal] = useState(false);
  const [showVictoryModal, setShowVictoryModal] = useState(false);
  const [solutionRevealed, setSolutionRevealed] = useState(false);
  const [isDailySession, setIsDailySession] = useState(false);
  const [zenFullscreen, setZenFullscreen] = useState(false);
  const [nativeFullscreen, setNativeFullscreen] = useState(false);
  const isFullscreen = nativeFullscreen || zenFullscreen;

  const handleToggleFullscreen = useCallback(() => {
    const doc = document as Document & {
      webkitFullscreenElement?: Element | null;
      webkitExitFullscreen?: () => Promise<void> | void;
    };
    const root = document.documentElement as HTMLElement & {
      webkitRequestFullscreen?: () => Promise<void> | void;
    };
    const currentlyNative = Boolean(doc.fullscreenElement || doc.webkitFullscreenElement);

    if (isFullscreen || currentlyNative) {
      setZenFullscreen(false);
      if (currentlyNative) {
        try {
          if (doc.exitFullscreen) {
            Promise.resolve(doc.exitFullscreen()).catch(() => {});
          } else if (doc.webkitExitFullscreen) {
            doc.webkitExitFullscreen();
          }
        } catch {
          // Sandbox ortamında sessizce zen tam ekrandan çık
        }
      }
      return;
    }

    setZenFullscreen(true);
    try {
      if (root.requestFullscreen) {
        Promise.resolve(root.requestFullscreen()).catch(() => {});
      } else if (root.webkitRequestFullscreen) {
        root.webkitRequestFullscreen();
      }
    } catch {
      // Sandbox ortamında zen tam ekran görünümü devrede kalır
    }
  }, [isFullscreen]);

  useEffect(() => {
    const onFsChange = () => {
      const doc = document as Document & { webkitFullscreenElement?: Element | null };
      const active = Boolean(doc.fullscreenElement || doc.webkitFullscreenElement);
      setNativeFullscreen(active);
      if (!active) setZenFullscreen(false);
    };
    document.addEventListener('fullscreenchange', onFsChange);
    document.addEventListener('webkitfullscreenchange', onFsChange);
    return () => {
      document.removeEventListener('fullscreenchange', onFsChange);
      document.removeEventListener('webkitfullscreenchange', onFsChange);
    };
  }, []);

  // Viewport ölçümü
  const [viewport, setViewport] = useState(() => ({
    w: typeof window !== 'undefined' ? window.innerWidth : 1440,
    h: typeof window !== 'undefined' ? window.innerHeight : 900,
  }));

  const theme = STUDIO_THEMES[progress.preferences.studioTheme] ?? STUDIO_THEMES.walnut;
  const prefs = progress.preferences;

  // Tema & ses senkronizasyonu
  useEffect(() => {
    applyThemeToDocument(prefs.studioTheme);
  }, [prefs.studioTheme]);

  useEffect(() => {
    audioEngine.setMuted(prefs.soundMuted);
    audioEngine.setVolume(prefs.soundVolume);
  }, [prefs.soundMuted, prefs.soundVolume]);

  // Oyun durumu -> body[data-state]
  useEffect(() => {
    document.body.dataset.state = screenMode;
  }, [screenMode]);

  // İlerleme otomatik kayıt
  useEffect(() => {
    saveProgress(progress);
  }, [progress]);

  // Viewport resize listener
  useEffect(() => {
    const onResize = () => {
      setViewport({ w: window.innerWidth, h: window.innerHeight });
    };
    window.addEventListener('resize', onResize);
    return () => window.removeEventListener('resize', onResize);
  }, []);

  const validation = useMemo(() => validateGrid(grid, puzzle.clues), [grid, puzzle.clues]);

  // Zamanlayıcı (yalnızca çözülmemiş aktif oyunda çalışır)
  useEffect(() => {
    if (screenMode !== 'playing' || validation.isSolved) return;
    const id = window.setInterval(() => {
      setElapsedSeconds((s) => s + 1);
    }, 1000);
    return () => window.clearInterval(id);
  }, [screenMode, validation.isSolved]);

  const heightCounts = useMemo(() => {
    const counts = new Array<number>(puzzle.size + 1).fill(0);
    for (let r = 0; r < puzzle.size; r++) {
      for (let c = 0; c < puzzle.size; c++) {
        const v = grid[r][c];
        if (v >= 1 && v <= puzzle.size) counts[v]++;
      }
    }
    return counts;
  }, [grid, puzzle.size]);

  const layout = useMemo(
    () => computeViewportLayout(viewport.w, viewport.h, puzzle.size, isFullscreen),
    [viewport.w, viewport.h, puzzle.size, isFullscreen]
  );

  // Aktif oturumu kaydetme (yeniden yüklemede devam etme)
  useEffect(() => {
    if (screenMode !== 'playing' || validation.isSolved) return;
    const hasProgress = moves > 0 || elapsedSeconds > 2;
    if (!hasProgress) return;
    const timer = window.setTimeout(() => {
      setProgress((prev) => ({
        ...prev,
        activeSession: {
          puzzle,
          grid: cloneGrid(grid),
          notes: cloneGrid(notes),
          elapsedSeconds,
          moves,
          hintsUsed,
          undoStack: undoStack.slice(-40),
          redoStack: redoStack.slice(-20),
          savedAt: new Date().toISOString(),
        },
      }));
    }, 350);
    return () => window.clearTimeout(timer);
  }, [screenMode, validation.isSolved, puzzle, grid, notes, elapsedSeconds, moves, hintsUsed, undoStack, redoStack]);

  const loadPuzzleIntoBoard = useCallback((nextPuzzle: PuzzleDefinition, options?: { isDaily?: boolean }) => {
    setPuzzle(nextPuzzle);
    setGrid(createEmptyGrid(nextPuzzle.size));
    setNotes(createEmptyGrid(nextPuzzle.size));
    setSelectedCell({ row: 0, col: 0 });
    setNoteMode(false);
    setEraseMode(false);
    setActiveHeight(null);
    setUndoStack([]);
    setRedoStack([]);
    setElapsedSeconds(0);
    setMoves(0);
    setHintsUsed(0);
    setHintTierNext(1);
    setActiveHint(null);
    setCheckedErrors(new Set());
    setStatusMessage(null);
    setHoveredClueInfo(null);
    setLastPlacedCell(null);
    setShowVictoryModal(false);
    setSolutionRevealed(false);
    setIsDailySession(Boolean(options?.isDaily));
    setScreenMode('playing');
    setProgress((prev) => markSeenSignature(prev, nextPuzzle.signature));
  }, []);

  const handleContinueSaved = useCallback(() => {
    const sess = progress.activeSession;
    if (!sess) {
      loadPuzzleIntoBoard(getDefaultPuzzle());
      return;
    }
    setPuzzle(sess.puzzle);
    setGrid(cloneGrid(sess.grid));
    setNotes(cloneGrid(sess.notes));
    setSelectedCell({ row: 0, col: 0 });
    setUndoStack(sess.undoStack ?? []);
    setRedoStack(sess.redoStack ?? []);
    setElapsedSeconds(sess.elapsedSeconds ?? 0);
    setMoves(sess.moves ?? 0);
    setHintsUsed(sess.hintsUsed ?? 0);
    setHintTierNext(1);
    setActiveHint(null);
    setCheckedErrors(new Set());
    setStatusMessage('Kaldığınız oyundan devam ediliyor.');
    setShowVictoryModal(false);
    setSolutionRevealed(false);
    setScreenMode('playing');
  }, [progress.activeSession, loadPuzzleIntoBoard]);

  const handleStartFresh = useCallback(() => {
    triggerHaptic('pickup');
    audioEngine.playTap(prefs.soundProfile);
    loadPuzzleIntoBoard(getDefaultPuzzle());
  }, [loadPuzzleIntoBoard, prefs.soundProfile]);

  const handleUpdatePrefs = useCallback((patch: Partial<PlayerPreferences>) => {
    setProgress((prev) => ({
      ...prev,
      preferences: { ...prev.preferences, ...patch },
    }));
  }, []);

  const handleSelectPaletteWithHarmony = useCallback((paletteId: MaterialPaletteId) => {
    const pal = MATERIAL_PALETTES[paletteId];
    if (!pal) return;
    triggerHaptic('slider');
    audioEngine.playTap(pal.harmonySound, true);
    setProgress((prev) => ({
      ...prev,
      preferences: {
        ...prev.preferences,
        materialPalette: paletteId,
        studioTheme: pal.harmonyTheme,
        soundProfile: pal.harmonySound,
      },
    }));
  }, []);

  const recentHarmonyKeysRef = useRef<string[]>([]);

  const handleCycleHarmony = useCallback(() => {
    const pickOther = <T extends string>(pool: readonly T[], avoid: T): T => {
      const candidates = pool.filter((item) => item !== avoid);
      if (candidates.length === 0) return pool[0];
      return candidates[Math.floor(Math.random() * candidates.length)];
    };

    let nextPalette: MaterialPaletteId = prefs.materialPalette;
    let nextTheme: StudioThemeId = prefs.studioTheme;
    let nextStyle: BuildingStyleId = prefs.buildingStyle;
    let nextSound: SoundProfileId = prefs.soundProfile;

    for (let attempt = 0; attempt < 24; attempt++) {
      nextPalette = pickOther(MATERIAL_PALETTE_ORDER, prefs.materialPalette);
      nextTheme = pickOther(STUDIO_THEME_ORDER, prefs.studioTheme);
      nextStyle = pickOther(BUILDING_STYLE_ORDER, prefs.buildingStyle);
      nextSound = SOUND_PROFILE_ORDER[Math.floor(Math.random() * SOUND_PROFILE_ORDER.length)];
      const key = `${nextTheme}|${nextPalette}|${nextStyle}`;
      if (!recentHarmonyKeysRef.current.includes(key)) {
        recentHarmonyKeysRef.current = [...recentHarmonyKeysRef.current.slice(-11), key];
        break;
      }
    }

    triggerHaptic('slider');
    audioEngine.playTap(nextSound, true);
    setProgress((prev) => ({
      ...prev,
      preferences: {
        ...prev.preferences,
        studioTheme: nextTheme,
        materialPalette: nextPalette,
        buildingStyle: nextStyle,
        soundProfile: nextSound,
      },
    }));
  }, [prefs.materialPalette, prefs.studioTheme, prefs.buildingStyle, prefs.soundProfile]);

  const handleChangeToolMode = useCallback((mode: PlacementToolMode) => {
    if (mode === 'place') {
      setNoteMode(false);
      setEraseMode(false);
    } else if (mode === 'note') {
      setNoteMode(true);
      setEraseMode(false);
      setActiveHeight(null);
    } else {
      setNoteMode(false);
      setEraseMode(true);
      setActiveHeight(null);
    }
    triggerHaptic('rotate');
    audioEngine.playTap(prefs.soundProfile);
  }, [prefs.soundProfile]);

  const commitValueAt = useCallback(
    (r: number, c: number, height: number) => {
      if (screenMode !== 'playing' || validation.isSolved) return;

      if (noteMode && height > 0) {
        if (grid[r][c] !== 0) return;
        setUndoStack((prev) => [...prev.slice(-60), { grid: cloneGrid(grid), notes: cloneGrid(notes) }]);
        setRedoStack([]);
        const nextNotes = cloneGrid(notes);
        nextNotes[r][c] ^= 1 << (height - 1);
        setNotes(nextNotes);
        triggerHaptic('rotate');
        audioEngine.playTap(prefs.soundProfile, true);
        return;
      }

      const nextVal = height === 0 || grid[r][c] === height ? 0 : height;
      setUndoStack((prev) => [...prev.slice(-60), { grid: cloneGrid(grid), notes: cloneGrid(notes) }]);
      setRedoStack([]);

      const nextGrid = cloneGrid(grid);
      nextGrid[r][c] = nextVal;
      const nextNotes = cloneGrid(notes);
      if (nextVal > 0) {
        nextNotes[r][c] = 0;
        if (prefs.autoClearNotes) {
          const bit = ~(1 << (nextVal - 1));
          for (let i = 0; i < puzzle.size; i++) {
            nextNotes[r][i] &= bit;
            nextNotes[i][c] &= bit;
          }
        }
      }

      setGrid(nextGrid);
      setNotes(nextNotes);
      setMoves((m) => m + 1);
      setCheckedErrors((prev) => {
        if (!prev.has(cellKey(r, c))) return prev;
        const copy = new Set(prev);
        copy.delete(cellKey(r, c));
        return copy;
      });
      setActiveHint(null);
      setHintTierNext(1);
      setStatusMessage(null);

      if (nextVal > 0) {
        seqRef.current += 1;
        setLastPlacedCell({ row: r, col: c, seq: seqRef.current });
        const nextValResult = validateGrid(nextGrid, puzzle.clues);
        const pan = ((c + 0.5) / puzzle.size) * 1.6 - 0.8;

        if (nextValResult.isSolved) {
          triggerHaptic('victory');
          audioEngine.playVictory(prefs.soundProfile);
          setScreenMode('gameover');
          setShowVictoryModal(true);
          setProgress((prev) =>
            recordPuzzleCompletion(prev, puzzle, elapsedSeconds, moves + 1, hintsUsed, {
              isDaily: isDailySession,
            })
          );
        } else if (nextValResult.conflicts.duplicateCells.has(cellKey(r, c))) {
          triggerHaptic('invalid');
          audioEngine.playInvalid(prefs.soundProfile);
        } else {
          triggerHaptic('place');
          audioEngine.playPlace({
            profile: prefs.soundProfile,
            theme: prefs.studioTheme,
            palette: prefs.materialPalette,
            weight: getWeightForHeight(nextVal, puzzle.size),
            pan,
          });
        }
      } else {
        triggerHaptic('pickup');
        audioEngine.playTap(prefs.soundProfile);
      }
    },
    [
      screenMode,
      validation.isSolved,
      noteMode,
      grid,
      notes,
      prefs,
      puzzle,
      elapsedSeconds,
      moves,
      hintsUsed,
    ]
  );

  const handleReleaseBrush = useCallback(() => {
    setActiveHeight(null);
    triggerHaptic('pickup');
  }, []);

  const commitMoveOrSwap = useCallback(
    (fromR: number, fromC: number, toR: number, toC: number) => {
      if (screenMode !== 'playing' || validation.isSolved) return;
      if (fromR === toR && fromC === toC) return;
      const movingVal = grid[fromR][fromC];
      if (movingVal === 0) return;
      const targetVal = grid[toR][toC];

      setUndoStack((prev) => [...prev.slice(-60), { grid: cloneGrid(grid), notes: cloneGrid(notes) }]);
      setRedoStack([]);
      const nextGrid = cloneGrid(grid);
      const nextNotes = cloneGrid(notes);
      nextGrid[fromR][fromC] = targetVal;
      nextGrid[toR][toC] = movingVal;
      nextNotes[toR][toC] = 0;
      if (targetVal > 0) nextNotes[fromR][fromC] = 0;
      setGrid(nextGrid);
      setNotes(nextNotes);
      setSelectedCell({ row: toR, col: toC });
      setMoves((m) => m + 1);
      setCheckedErrors((prev) => {
        if (!prev.has(cellKey(fromR, fromC)) && !prev.has(cellKey(toR, toC))) return prev;
        const copy = new Set(prev);
        copy.delete(cellKey(fromR, fromC));
        copy.delete(cellKey(toR, toC));
        return copy;
      });
      setActiveHint(null);
      setHintTierNext(1);
      setStatusMessage(null);

      seqRef.current += 1;
      setLastPlacedCell({ row: toR, col: toC, seq: seqRef.current });
      const nextValResult = validateGrid(nextGrid, puzzle.clues);
      const pan = ((toC + 0.5) / puzzle.size) * 1.6 - 0.8;
      if (nextValResult.isSolved) {
        triggerHaptic('victory');
        audioEngine.playVictory(prefs.soundProfile);
        setScreenMode('gameover');
        setShowVictoryModal(true);
        setProgress((prev) =>
          recordPuzzleCompletion(prev, puzzle, elapsedSeconds, moves + 1, hintsUsed, {
            isDaily: isDailySession,
          })
        );
      } else if (nextValResult.conflicts.duplicateCells.has(cellKey(toR, toC))) {
        triggerHaptic('invalid');
        audioEngine.playInvalid(prefs.soundProfile);
      } else {
        triggerHaptic('place');
        audioEngine.playPlace({
          profile: prefs.soundProfile,
          theme: prefs.studioTheme,
          palette: prefs.materialPalette,
          weight: getWeightForHeight(movingVal, puzzle.size),
          pan,
        });
      }
    },
    [screenMode, validation.isSolved, grid, notes, puzzle, elapsedSeconds, moves, hintsUsed, prefs, isDailySession]
  );

  const startDragFromRack = useCallback(
    (h: number, e: React.PointerEvent<HTMLButtonElement>) => {
      if (screenMode !== 'playing' || validation.isSolved || noteMode) return;
      const session: DragSession = {
        source: 'rack',
        height: h,
        startX: e.clientX,
        startY: e.clientY,
        x: e.clientX,
        y: e.clientY,
        active: false,
        hoverCell: null,
      };
      dragRef.current = session;
    },
    [screenMode, validation.isSolved, noteMode]
  );

  const startDragFromCell = useCallback(
    (r: number, c: number, e: React.PointerEvent<HTMLButtonElement>) => {
      if (screenMode !== 'playing' || validation.isSolved || noteMode || eraseMode) return;
      const val = grid[r][c];
      if (val <= 0) return;
      const session: DragSession = {
        source: 'board',
        height: val,
        fromRow: r,
        fromCol: c,
        startX: e.clientX,
        startY: e.clientY,
        x: e.clientX,
        y: e.clientY,
        active: false,
        hoverCell: { row: r, col: c },
      };
      dragRef.current = session;
    },
    [screenMode, validation.isSolved, noteMode, eraseMode, grid]
  );

  useEffect(() => {
    const findCellAtPoint = (clientX: number, clientY: number): { row: number; col: number } | null => {
      const els = document.elementsFromPoint(clientX, clientY);
      for (const el of els) {
        if (el instanceof HTMLElement && el.dataset.cell) {
          const [rs, cs] = el.dataset.cell.split('-');
          const row = Number(rs);
          const col = Number(cs);
          if (Number.isInteger(row) && Number.isInteger(col)) return { row, col };
        }
      }
      return null;
    };

    const handlePointerMove = (e: PointerEvent) => {
      const cur = dragRef.current;
      if (!cur) return;
      const dx = e.clientX - cur.startX;
      const dy = e.clientY - cur.startY;
      if (!cur.active && Math.hypot(dx, dy) < 6) return;
      const hoverCell = findCellAtPoint(e.clientX, e.clientY);
      const next: DragSession = {
        ...cur,
        x: e.clientX,
        y: e.clientY,
        active: true,
        hoverCell,
      };
      dragRef.current = next;
      setDragState(next);
    };

    const finishDrag = (cancelled: boolean) => {
      const cur = dragRef.current;
      dragRef.current = null;
      if (!cur) return;
      if (!cur.active) {
        setDragState(null);
        return;
      }
      setDragState(null);
      suppressNextClickRef.current = true;
      window.setTimeout(() => {
        suppressNextClickRef.current = false;
      }, 60);

      if (cancelled) return;
      if (cur.source === 'rack') {
        if (cur.hoverCell) {
          const { row, col } = cur.hoverCell;
          if (eraseMode) setEraseMode(false);
          setSelectedCell({ row, col });
          commitValueAt(row, col, cur.height);
          if (!brushLocked) setActiveHeight(null);
        }
      } else if (cur.source === 'board' && cur.fromRow !== undefined && cur.fromCol !== undefined) {
        if (cur.hoverCell) {
          commitMoveOrSwap(cur.fromRow, cur.fromCol, cur.hoverCell.row, cur.hoverCell.col);
        } else {
          // Tahta dışına bırakılan bina yumuşakça rafa geri kaldırılır
          commitValueAt(cur.fromRow, cur.fromCol, 0);
        }
      }
    };

    const handlePointerUp = () => finishDrag(false);
    const handlePointerCancel = () => finishDrag(true);

    window.addEventListener('pointermove', handlePointerMove);
    window.addEventListener('pointerup', handlePointerUp);
    window.addEventListener('pointercancel', handlePointerCancel);
    return () => {
      window.removeEventListener('pointermove', handlePointerMove);
      window.removeEventListener('pointerup', handlePointerUp);
      window.removeEventListener('pointercancel', handlePointerCancel);
    };
  }, [eraseMode, brushLocked, commitValueAt, commitMoveOrSwap]);

  const handleSelectCell = useCallback(
    (r: number, c: number, shiftKey = false) => {
      if (suppressNextClickRef.current) return;
      if (screenMode !== 'playing') return;
      const wasAlreadySelected = selectedCell?.row === r && selectedCell?.col === c;
      setSelectedCell({ row: r, col: c });
      if (eraseMode) {
        if (grid[r][c] !== 0) {
          setUndoStack((prev) => [...prev.slice(-60), { grid: cloneGrid(grid), notes: cloneGrid(notes) }]);
          setRedoStack([]);
          const nextGrid = cloneGrid(grid);
          nextGrid[r][c] = 0;
          setGrid(nextGrid);
          setMoves((m) => m + 1);
          setCheckedErrors((prev) => {
            if (!prev.has(cellKey(r, c))) return prev;
            const copy = new Set(prev);
            copy.delete(cellKey(r, c));
            return copy;
          });
          setActiveHint(null);
          triggerHaptic('pickup');
          audioEngine.playTap(prefs.soundProfile);
          return;
        }
        if (notes[r][c] !== 0) {
          setUndoStack((prev) => [...prev.slice(-60), { grid: cloneGrid(grid), notes: cloneGrid(notes) }]);
          setRedoStack([]);
          const nextNotes = cloneGrid(notes);
          nextNotes[r][c] = 0;
          setNotes(nextNotes);
          triggerHaptic('pickup');
          audioEngine.playTap(prefs.soundProfile);
          return;
        }
      } else if (!noteMode && activeHeight !== null) {
        // Ergonomik tekli yerleşim: varsayılan olarak 1 tıkta yerleştirir ve eli boşa çıkarır.
        // Seri mod (Pin) açıkken veya Shift basılıyken çoklu boyama sürer; tüm kopyalar bitince otomatik bırakır.
        const valToPlace = activeHeight;
        const usedAfter =
          grid[r][c] === valToPlace
            ? heightCounts[valToPlace] ?? 0
            : (heightCounts[valToPlace] ?? 0) + 1;
        commitValueAt(r, c, valToPlace);
        if ((!brushLocked && !shiftKey) || usedAfter >= puzzle.size) {
          setActiveHeight(null);
        }
        return;
      } else if (!noteMode && wasAlreadySelected && grid[r][c] !== 0) {
        // İkinci tıkla yuvadan sökme: zaten seçili dolu yuvaya tekrar tıklanınca bina rafa kalkar!
        commitValueAt(r, c, 0);
        return;
      }
      triggerHaptic('pickup');
      audioEngine.playTap(prefs.soundProfile);
    },
    [
      screenMode,
      eraseMode,
      noteMode,
      activeHeight,
      brushLocked,
      selectedCell,
      grid,
      notes,
      heightCounts,
      puzzle.size,
      prefs.soundProfile,
      commitValueAt,
    ]
  );

  const handlePickHeight = useCallback(
    (h: number) => {
      if (suppressNextClickRef.current) return;
      if (eraseMode) setEraseMode(false);
      // Eldeki aynı kat yüksekliğine tekrar tıklanırsa temizce bırakılır
      if (activeHeight === h) {
        setActiveHeight(null);
        triggerHaptic('pickup');
        return;
      }
      if (noteMode) {
        if (selectedCell) {
          commitValueAt(selectedCell.row, selectedCell.col, h);
        } else {
          setActiveHeight(h);
        }
        return;
      }
      // Seri kilit kapalıyken: seçili hücreye hemen yerleştir ve fareyi serbest bırak!
      if (!brushLocked && selectedCell) {
        commitValueAt(selectedCell.row, selectedCell.col, h);
        setActiveHeight(null);
        return;
      }
      // Seçili hücre yoksa veya Seri mod açıksa parçayı ele al
      setActiveHeight(h);
      if (brushLocked && selectedCell) {
        const usedAfter =
          grid[selectedCell.row][selectedCell.col] === h
            ? heightCounts[h] ?? 0
            : (heightCounts[h] ?? 0) + 1;
        commitValueAt(selectedCell.row, selectedCell.col, h);
        if (usedAfter >= puzzle.size) setActiveHeight(null);
      }
    },
    [eraseMode, activeHeight, noteMode, brushLocked, selectedCell, grid, heightCounts, puzzle.size, commitValueAt]
  );

  const handleErase = useCallback(() => {
    if (!selectedCell) return;
    if (grid[selectedCell.row][selectedCell.col] !== 0) {
      commitValueAt(selectedCell.row, selectedCell.col, 0);
    } else if (notes[selectedCell.row][selectedCell.col] !== 0) {
      setUndoStack((prev) => [...prev.slice(-60), { grid: cloneGrid(grid), notes: cloneGrid(notes) }]);
      setRedoStack([]);
      const nextNotes = cloneGrid(notes);
      nextNotes[selectedCell.row][selectedCell.col] = 0;
      setNotes(nextNotes);
      triggerHaptic('pickup');
      audioEngine.playTap(prefs.soundProfile);
    }
  }, [selectedCell, grid, notes, commitValueAt, prefs.soundProfile]);

  const handleUndo = useCallback(() => {
    if (undoStack.length === 0) return;
    const prev = undoStack[undoStack.length - 1];
    setRedoStack((r) => [...r, { grid: cloneGrid(grid), notes: cloneGrid(notes) }]);
    setUndoStack((u) => u.slice(0, -1));
    setGrid(prev.grid);
    setNotes(prev.notes);
    setCheckedErrors(new Set());
    setActiveHint(null);
    triggerHaptic('rotate');
    audioEngine.playTap(prefs.soundProfile);
  }, [undoStack, grid, notes, prefs.soundProfile]);

  const handleRedo = useCallback(() => {
    if (redoStack.length === 0) return;
    const next = redoStack[redoStack.length - 1];
    setUndoStack((u) => [...u, { grid: cloneGrid(grid), notes: cloneGrid(notes) }]);
    setRedoStack((r) => r.slice(0, -1));
    setGrid(next.grid);
    setNotes(next.notes);
    setCheckedErrors(new Set());
    setActiveHint(null);
    triggerHaptic('rotate');
    audioEngine.playTap(prefs.soundProfile, true);
  }, [redoStack, grid, notes, prefs.soundProfile]);

  const handleCheckErrors = useCallback(() => {
    const errors = new Set<string>();
    const branchCheck = solveSkyscrapers(puzzle.clues, puzzle.size, 1, grid);

    if (branchCheck.solutions.length === 0) {
      for (let r = 0; r < puzzle.size; r++) {
        for (let c = 0; c < puzzle.size; c++) {
          if (grid[r][c] !== 0 && grid[r][c] !== puzzle.solution[r][c]) {
            errors.add(cellKey(r, c));
          }
        }
      }
    }

    setCheckedErrors(errors);
    if (errors.size > 0) {
      triggerHaptic('invalid');
      audioEngine.playInvalid(prefs.soundProfile);
      setStatusMessage(`${errors.size} hücre tek çözümle uyuşmuyor. İşaretlenen hücreleri gözden geçir.`);
    } else if (validation.hasErrors) {
      triggerHaptic('invalid');
      audioEngine.playInvalid(prefs.soundProfile);
      setStatusMessage('Kenar ipuçlarında veya satır/sütun tekrarlarında çelişki var.');
    } else {
      triggerHaptic('place');
      audioEngine.playTap(prefs.soundProfile, true);
      setStatusMessage('Şu ana kadarki tüm yerleşimler doğru.');
    }
  }, [grid, puzzle, validation.hasErrors, prefs.soundProfile]);

  const handleHint = useCallback(() => {
    const result = generateHint(grid, puzzle.clues, puzzle.solution, hintTierNext);
    setActiveHint(result);
    setStatusMessage(result.message);
    if (result.highlightCell) {
      setSelectedCell(result.highlightCell);
    }
    if (hintTierNext === 1) {
      setHintsUsed((h) => h + 1);
    }
    setHintTierNext((t) => (t < 4 ? ((t + 1) as HintTier) : 4));
    triggerHaptic('slider');
    audioEngine.playTap(prefs.soundProfile, true);
  }, [grid, puzzle, hintTierNext, prefs.soundProfile]);

  const handleResetBoard = useCallback(() => {
    if (moves === 0 && grid.every((row) => row.every((v) => v === 0))) return;
    setUndoStack((prev) => [...prev.slice(-60), { grid: cloneGrid(grid), notes: cloneGrid(notes) }]);
    setRedoStack([]);
    setGrid(createEmptyGrid(puzzle.size));
    setNotes(createEmptyGrid(puzzle.size));
    setCheckedErrors(new Set());
    setActiveHint(null);
    setActiveHeight(null);
    setHintTierNext(1);
    setSolutionRevealed(false);
    setStatusMessage('Tahta temizlendi.');
    triggerHaptic('slider');
    audioEngine.playTap(prefs.soundProfile);
  }, [moves, grid, notes, puzzle.size, prefs.soundProfile]);

  const handleRevealSolution = useCallback(() => {
    setConfirmReveal(false);
    setGrid(cloneGrid(puzzle.solution));
    setNotes(createEmptyGrid(puzzle.size));
    setCheckedErrors(new Set());
    setActiveHint(null);
    setActiveHeight(null);
    setSolutionRevealed(true);
    setStatusMessage('Doğru çözüm gösterildi. Yeni bir bulmaca deneyebilirsiniz.');
    setScreenMode('playing');
    triggerHaptic('slider');
  }, [puzzle]);

  const handleGenerateNew = useCallback(
    (size: BoardSize, difficulty: DifficultyId) => {
      const excluded = new Set(progress.seenSignatures);
      excluded.add(puzzle.signature);
      const next = generatePuzzle({
        size,
        difficulty,
        excludedSignatures: excluded,
      });
      loadPuzzleIntoBoard(next);
      setStatusMessage(`Yeni tek çözümlü ${size}×${size} bulmaca hazır.`);
    },
    [progress.seenSignatures, puzzle.signature, loadPuzzleIntoBoard]
  );

  // Klavye kısayolları
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      const target = e.target as HTMLElement | null;
      if (
        target &&
        (target.tagName === 'INPUT' || target.tagName === 'TEXTAREA' || target.isContentEditable)
      ) {
        return;
      }

      if (screenMode === 'title') {
        if ((e.key === 'Enter' || e.key === ' ') && !showTutorial) {
          e.preventDefault();
          if (progress.activeSession) handleContinueSaved();
          else handleStartFresh();
        }
        return;
      }

      if (e.key === 'Escape') {
        if (showInfoPopover) setShowInfoPopover(false);
        else if (confirmReveal) setConfirmReveal(false);
        else if (showTutorial) setShowTutorial(false);
        else if (showCatalog) setShowCatalog(false);
        else if (showSettings) setShowSettings(false);
        else if (showVictoryModal) {
          setShowVictoryModal(false);
          setScreenMode('playing');
        } else if (activeHeight !== null) setActiveHeight(null);
        else if (screenMode === 'playing') setScreenMode('paused');
        else if (screenMode === 'paused') setScreenMode('playing');
        return;
      }

      if (e.key === 'm' || e.key === 'M') {
        handleUpdatePrefs({ soundMuted: !prefs.soundMuted });
        return;
      }

      if (e.key === 'f' || e.key === 'F') {
        e.preventDefault();
        handleToggleFullscreen();
        return;
      }

      if (showTutorial || showCatalog || showSettings || confirmReveal) return;

      if (e.key === 'p' || e.key === 'P') {
        if (screenMode === 'playing') setScreenMode('paused');
        else if (screenMode === 'paused') setScreenMode('playing');
        return;
      }

      if (screenMode !== 'playing') return;

      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'z') {
        e.preventDefault();
        if (e.shiftKey) handleRedo();
        else handleUndo();
        return;
      }
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'y') {
        e.preventDefault();
        handleRedo();
        return;
      }

      if (e.key === 'n' || e.key === 'N') {
        setNoteMode((v) => !v);
        triggerHaptic('rotate');
        return;
      }
      if (e.key === 'h' || e.key === 'H') {
        handleHint();
        return;
      }
      if (e.key === 'c' || e.key === 'C') {
        handleCheckErrors();
        return;
      }

      const sel = selectedCell ?? { row: 0, col: 0 };
      if (e.key === 'ArrowUp') {
        e.preventDefault();
        setSelectedCell({ row: (sel.row - 1 + puzzle.size) % puzzle.size, col: sel.col });
      } else if (e.key === 'ArrowDown') {
        e.preventDefault();
        setSelectedCell({ row: (sel.row + 1) % puzzle.size, col: sel.col });
      } else if (e.key === 'ArrowLeft') {
        e.preventDefault();
        setSelectedCell({ row: sel.row, col: (sel.col - 1 + puzzle.size) % puzzle.size });
      } else if (e.key === 'ArrowRight') {
        e.preventDefault();
        setSelectedCell({ row: sel.row, col: (sel.col + 1) % puzzle.size });
      } else if (e.key === 'Backspace' || e.key === 'Delete' || e.key === '0') {
        e.preventDefault();
        handleErase();
      } else {
        const num = Number(e.key);
        if (Number.isInteger(num) && num >= 1 && num <= puzzle.size) {
          e.preventDefault();
          commitValueAt(sel.row, sel.col, num);
        }
      }
    };

    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [
    screenMode,
    showTutorial,
    showCatalog,
    showSettings,
    showInfoPopover,
    confirmReveal,
    showVictoryModal,
    activeHeight,
    progress.activeSession,
    prefs.soundMuted,
    selectedCell,
    puzzle.size,
    handleContinueSaved,
    handleStartFresh,
    handleUpdatePrefs,
    handleUndo,
    handleRedo,
    handleHint,
    handleCheckErrors,
    handleErase,
    handleToggleFullscreen,
    commitValueAt,
  ]);

  const starsEarned = calculateStars(puzzle.parSeconds, elapsedSeconds, hintsUsed);
  const nextCatalogPuzzle = useMemo(() => getNextCatalogPuzzle(puzzle.id), [puzzle.id]);

  // Canlı durum metni (renk tek başına bilgi taşımaz)
  const liveStatus = useMemo(() => {
    if (validation.isSolved) {
      return {
        kind: 'success' as const,
        text: 'Tüm satırlar, sütunlar ve kenar ipuçları doğrulandı.',
      };
    }
    if (hoveredClueInfo) {
      const dirLabel = CLUE_DIR_LABELS[hoveredClueInfo.dir];
      const expectedText =
        hoveredClueInfo.expected !== null
          ? ` (hedef ${hoveredClueInfo.expected})`
          : '';
      return {
        kind:
          hoveredClueInfo.expected !== null &&
          hoveredClueInfo.visibleCount === hoveredClueInfo.expected
            ? ('success' as const)
            : ('hint' as const),
        text: `${dirLabel} ${hoveredClueInfo.index + 1}. ipucu bakışı: ${hoveredClueInfo.visibleCount} bina görünür${expectedText}`,
      };
    }
    if (validation.conflicts.duplicateCells.size > 0) {
      return {
        kind: 'warn' as const,
        text: 'Aynı satır veya sütunda tekrar eden bina var.',
      };
    }
    if (validation.conflicts.clueViolations.length > 0) {
      const first = validation.conflicts.clueViolations[0];
      const dirLabel = CLUE_DIR_LABELS[first.direction];
      const extra =
        validation.conflicts.clueViolations.length > 1
          ? ` (+${validation.conflicts.clueViolations.length - 1} ipucu daha)`
          : '';
      const text =
        first.actual !== null
          ? `${dirLabel} ${first.index + 1}. ipucu (${first.expected}) ile çelişiyor: ${first.actual} bina görünüyor.${extra}`
          : `${dirLabel} ${first.index + 1}. ipucu (${first.expected}) bu dizilimle sağlanamıyor.${extra}`;
      return {
        kind: 'warn' as const,
        text,
      };
    }
    if (activeHint) {
      return {
        kind: 'hint' as const,
        text:
          layout.mode === 'desktop'
            ? `${activeHint.title}${
                activeHint.highlightCell
                  ? ` · (${activeHint.highlightCell.row + 1}. satır, ${activeHint.highlightCell.col + 1}. sütun)`
                  : ''
              }`
            : activeHint.message,
      };
    }
    if (statusMessage) {
      return {
        kind: 'info' as const,
        text: statusMessage,
      };
    }
    return {
      kind: 'info' as const,
      text: `${validation.filledCount}/${validation.totalCells} hücre dolu · ${
        eraseMode
          ? 'Silgi modu açık · silmek istediğiniz hücreye dokunun'
          : noteMode
          ? 'Not modu açık'
          : activeHeight !== null
          ? brushLocked
            ? `${activeHeight} kat seri elde · bırakmak için Esc / sağ tık`
            : `${activeHeight} kat elde · yerleştirmek için bir hücreye dokunun`
          : brushLocked
          ? 'Seri yerleştirme açık'
          : 'Tekli mod · hücre seçip kat seçin'
      }`,
    };
  }, [validation, hoveredClueInfo, activeHint, statusMessage, noteMode, eraseMode, activeHeight, brushLocked, layout.mode]);

  const totalCatalogCount = TOTAL_CATALOG_COUNT;
  const completedCatalogCount = useMemo(
    () =>
      Object.values(progress.records).filter((rec) => rec && rec.bestSeconds !== null).length,
    [progress.records]
  );

  const handleQuickPlay = useCallback(
    (size: BoardSize, difficulty: DifficultyId) => {
      const list = getCatalogByFilter(size, difficulty);
      if (list.length > 0) {
        const nextUnsolved = list.find((p) => !progress.records[p.id]?.completed) ?? list[0];
        loadPuzzleIntoBoard(nextUnsolved);
      } else {
        handleGenerateNew(size, difficulty);
      }
    },
    [progress.records, loadPuzzleIntoBoard, handleGenerateNew]
  );

  const handlePlayDaily = useCallback(() => {
    const now = new Date();
    const dayKey = now.getFullYear() * 1000 + now.getMonth() * 32 + now.getDate();
    const sizes: BoardSize[] = [4, 5, 6];
    const size = sizes[dayKey % sizes.length];
    const diffs = DIFFICULTIES_BY_SIZE[size];
    const diff = diffs[Math.floor(dayKey / 3) % diffs.length];
    const tier = getCatalogByFilter(size, diff);
    const pick = tier[dayKey % tier.length] ?? getDefaultPuzzle();
    loadPuzzleIntoBoard(pick, { isDaily: true });
  }, [loadPuzzleIntoBoard]);

  const dailyCompletedToday = progress.dailyCompletedDates.includes(getLocalDateKey());
  const dailyStreak = useMemo(
    () => computeDailyStreak(progress.dailyCompletedDates),
    [progress.dailyCompletedDates]
  );

  if (screenMode === 'title') {
    return (
      <>
        <TitleScreen
          theme={theme}
          paletteId={prefs.materialPalette}
          soundProfile={prefs.soundProfile}
          hasSavedSession={Boolean(progress.activeSession)}
          savedLabel={
            progress.activeSession
              ? `${progress.activeSession.puzzle.size}×${progress.activeSession.puzzle.size}`
              : null
          }
          totalCatalogCount={totalCatalogCount}
          completedCount={completedCatalogCount}
          onStart={handleStartFresh}
          onContinue={handleContinueSaved}
          onQuickPlay={handleQuickPlay}
          onPlayDaily={handlePlayDaily}
          onOpenCatalog={() => setShowCatalog(true)}
          onOpenTutorial={() => setShowTutorial(true)}
          onOpenSettings={() => setShowSettings(true)}
          onCycleHarmony={handleCycleHarmony}
          onSelectTheme={(tid: StudioThemeId) => {
            triggerHaptic('slider');
            audioEngine.playTap(prefs.soundProfile, true);
            handleUpdatePrefs({ studioTheme: tid });
          }}
          onSelectPalette={(pid: MaterialPaletteId) => {
            triggerHaptic('slider');
            audioEngine.playTap(prefs.soundProfile, true);
            handleUpdatePrefs({ materialPalette: pid });
          }}
          buildingStyle={prefs.buildingStyle}
          onSelectBuildingStyle={(sid: BuildingStyleId) => {
            triggerHaptic('slider');
            audioEngine.playTap(prefs.soundProfile, true);
            handleUpdatePrefs({ buildingStyle: sid });
          }}
          dailyCompletedToday={dailyCompletedToday}
          dailyStreak={dailyStreak}
          isFullscreen={isFullscreen}
          onToggleFullscreen={handleToggleFullscreen}
        />
        <Suspense fallback={null}>
          {showTutorial && (
            <TutorialModal
              theme={theme}
              paletteId={prefs.materialPalette}
              buildingStyle={prefs.buildingStyle}
              onClose={() => setShowTutorial(false)}
              onStartPlaying={() => {
                setShowTutorial(false);
                handleUpdatePrefs({ tutorialSeen: true });
                handleStartFresh();
              }}
            />
          )}
          {showCatalog && (
            <PuzzleCatalogModal
              theme={theme}
              currentPuzzle={puzzle}
              records={progress.records}
              customPuzzles={progress.customPuzzles}
              onSelectPuzzle={loadPuzzleIntoBoard}
              onGenerateNew={handleGenerateNew}
              onAddCustomPuzzle={(p) => setProgress((prev) => addCustomPuzzle(prev, p))}
              onClose={() => setShowCatalog(false)}
            />
          )}
          {showSettings && (
            <SettingsDrawer
              theme={theme}
              preferences={prefs}
              onUpdatePrefs={handleUpdatePrefs}
              onSelectPaletteWithHarmony={handleSelectPaletteWithHarmony}
              onPreviewSound={(profile: SoundProfileId) =>
                audioEngine.playPlace({
                  profile,
                  theme: prefs.studioTheme,
                  palette: prefs.materialPalette,
                  weight: 'medium',
                })
              }
              onResetProgress={() => {
                setProgress((prev) => resetPlayerProgress(prev, true));
                setStatusMessage('İlerleme sıfırlandı; tema ve ses ayarları korundu.');
              }}
              onClose={() => setShowSettings(false)}
            />
          )}
        </Suspense>
      </>
    );
  }

  const panelShadow = theme.isDark
    ? '0 14px 34px -12px rgba(0,0,0,0.45), inset 0 1px 0 rgba(255,255,255,0.06)'
    : '0 14px 34px -12px rgba(28,25,23,0.10), inset 0 1px 0 rgba(255,255,255,0.9)';

  const renderStatusPillIcon = () => {
    if (liveStatus.kind === 'success') {
      return <CheckCircle2 className="w-4 h-4 shrink-0" style={{ color: theme.semantic.successIcon }} />;
    }
    if (liveStatus.kind === 'warn') {
      return <AlertTriangle className="w-4 h-4 shrink-0" style={{ color: theme.semantic.warnIcon }} />;
    }
    if (liveStatus.kind === 'hint') {
      return <Lightbulb className="w-4 h-4 shrink-0" style={{ color: theme.semantic.hintText }} />;
    }
    return <Info className="w-4 h-4 shrink-0" style={{ color: theme.studioTextMuted }} />;
  };

  const renderSolvedActions = (variant: 'dock' | 'portrait') => {
    const hasNext = Boolean(nextCatalogPuzzle);
    const primaryBtnClass =
      variant === 'portrait'
        ? 'flex items-center justify-center gap-2 w-full py-2.5 px-4 rounded-xl text-sm font-semibold transition-transform active:scale-95 cursor-pointer'
        : 'flex items-center justify-center gap-1.5 h-9 px-3.5 rounded-xl text-xs font-semibold whitespace-nowrap transition-transform active:scale-95 cursor-pointer';
    const secondaryBtnClass =
      variant === 'portrait'
        ? 'flex items-center justify-center gap-1.5 py-2.5 px-3 rounded-xl text-xs font-semibold whitespace-nowrap transition-transform active:scale-95 cursor-pointer'
        : 'flex items-center justify-center gap-1.5 h-9 px-3 rounded-xl text-xs font-semibold whitespace-nowrap transition-transform active:scale-95 cursor-pointer';
    const secondaryStyle = {
      backgroundColor: theme.panelSurface,
      border: `1px solid ${theme.panelBorder}`,
      color: theme.studioTextPrimary,
    };

    const primaryAction = hasNext ? (
      <button
        type="button"
        onClick={() => nextCatalogPuzzle && loadPuzzleIntoBoard(nextCatalogPuzzle)}
        className={primaryBtnClass}
        style={{
          backgroundColor: theme.semantic.primary,
          color: theme.semantic.primaryText,
        }}
      >
        <span>Sonraki Bulmaca</span>
        <ArrowRight className="w-4 h-4 shrink-0" />
      </button>
    ) : (
      <button
        type="button"
        onClick={() => handleGenerateNew(puzzle.size, puzzle.difficulty)}
        className={primaryBtnClass}
        style={{
          backgroundColor: theme.semantic.primary,
          color: theme.semantic.primaryText,
        }}
      >
        <Shuffle className="w-4 h-4 shrink-0" />
        <span>Yeni Bulmaca Üret</span>
      </button>
    );

    const secondaryActions = (
      <>
        {hasNext && (
          <button
            type="button"
            onClick={() => handleGenerateNew(puzzle.size, puzzle.difficulty)}
            className={secondaryBtnClass}
            style={secondaryStyle}
          >
            <Shuffle className="w-3.5 h-3.5 shrink-0" />
            <span>Yeni Bulmaca</span>
          </button>
        )}
        <button
          type="button"
          onClick={() => loadPuzzleIntoBoard(puzzle)}
          className={secondaryBtnClass}
          style={secondaryStyle}
        >
          <RotateCcw className="w-3.5 h-3.5 shrink-0" />
          <span>Tekrar Oyna</span>
        </button>
        {!solutionRevealed && (
          <button
            type="button"
            onClick={() => setShowVictoryModal(true)}
            className={secondaryBtnClass}
            style={secondaryStyle}
          >
            <Trophy className="w-3.5 h-3.5 shrink-0" style={{ color: theme.swatchAccent }} />
            <span>Özeti Aç</span>
          </button>
        )}
      </>
    );

    if (variant === 'portrait') {
      return (
        <div className="flex flex-col gap-2">
          {primaryAction}
          <div className="flex flex-wrap items-center justify-center gap-2 [&>button]:flex-1 [&>button]:min-w-[105px]">
            {secondaryActions}
          </div>
        </div>
      );
    }

    return (
      <div className="flex flex-wrap items-center justify-center gap-1.5 sm:gap-2">
        {primaryAction}
        {secondaryActions}
      </div>
    );
  };

  return (
    <div
      className="studio-safe-shell relative h-full w-full flex flex-col overflow-x-hidden overflow-y-auto"
      style={{
        backgroundColor: theme.studioBg,
        backgroundImage: theme.studioRadial,
        color: theme.studioTextPrimary,
      }}
    >
      <StudioBackdrop theme={theme} />
      {/* YÜZEN ATÖLYE BAŞLIĞI */}
      <header
        className={`relative z-10 shrink-0 mx-1.5 sm:mx-3 flex items-center justify-between gap-1.5 sm:gap-2 px-2 sm:px-3.5 rounded-2xl ${
          isFullscreen ? 'mt-1 py-1' : 'mt-1.5 py-1.5'
        }`}
        style={{
          border: `1px solid ${theme.panelBorder}`,
          backgroundColor: theme.panelBg,
          boxShadow: theme.isDark
            ? '0 10px 28px -12px rgba(0,0,0,0.48), inset 0 1px 0 rgba(255,255,255,0.06)'
            : '0 10px 26px -12px rgba(28,25,23,0.12), inset 0 1px 0 rgba(255,255,255,0.88)',
        }}
      >
        <div className="flex items-center gap-1.5 sm:gap-2.5 min-w-0 shrink">
          <button
            type="button"
            onClick={() => setScreenMode('title')}
            className="flex items-center shrink-0 p-0.5 rounded-xl hover:opacity-85 transition-opacity cursor-pointer"
            aria-label="Ana sayfaya dön"
            title="Ana sayfaya dön"
          >
            <BrandLogo
              theme={theme}
              palette={MATERIAL_PALETTES[prefs.materialPalette] ?? MATERIAL_PALETTES.natural}
              className="w-7 h-7 sm:w-8 sm:h-8"
            />
          </button>

          <span
            aria-hidden="true"
            className="h-5 w-px shrink-0 opacity-60"
            style={{ backgroundColor: theme.panelBorder }}
          />

          <button
            type="button"
            onClick={() => setScreenMode('title')}
            aria-label="Ana sayfa"
            title="Ana sayfaya git"
            className="flex items-center justify-center gap-1.5 h-7 sm:h-8 px-2 sm:px-2.5 rounded-lg text-xs font-semibold transition-transform active:scale-95 cursor-pointer whitespace-nowrap"
            style={{
              backgroundColor: theme.panelWell,
              border: `1px solid ${theme.panelBorder}`,
              color: theme.studioTextPrimary,
            }}
          >
            <Home className="w-3.5 h-3.5 sm:w-4 sm:h-4 shrink-0" style={{ color: theme.sliderFrom }} />
            <span className="hidden sm:inline">Ana Sayfa</span>
          </button>

          <button
            type="button"
            onClick={() => setShowCatalog(true)}
            className="hidden md:flex items-center gap-1.5 px-2 py-1 rounded-lg text-xs font-mono-num whitespace-nowrap hover:opacity-85 transition-opacity cursor-pointer"
            style={{ color: theme.studioTextMuted }}
            aria-label="Bulmaca seçiciyi aç"
            title={`${puzzle.title} — bulmaca seçiciyi aç`}
          >
            <span>{puzzle.size}×{puzzle.size}</span>
            <span className="opacity-45">·</span>
            <span>{DIFFICULTY_LABELS[puzzle.difficulty]}</span>
          </button>
        </div>

        {/* Orta sayaçlar */}
        <div
          className="flex items-center gap-2 sm:gap-4 text-xs sm:text-sm font-mono-num shrink-0"
          aria-live="off"
        >
          <span title="Geçen süre" className="font-semibold">
            {formatTime(elapsedSeconds)}
          </span>
          <span className="hidden lg:inline opacity-40">·</span>
          <span className="hidden lg:inline text-xs" style={{ color: theme.studioTextMuted }}>
            Hamle {moves}
          </span>
          <span className="hidden lg:inline opacity-40">·</span>
          <span className="hidden lg:inline text-xs" style={{ color: theme.studioTextMuted }}>
            {validation.filledCount}/{validation.totalCells}
          </span>
        </div>

        {/* Sağ araçlar */}
        <div className="flex items-center gap-1 sm:gap-1.5 shrink-0">
          {layout.mode === 'landscape' && (
            <div className="relative">
              <button
                type="button"
                onClick={() => setShowInfoPopover((v) => !v)}
                aria-label="Durum bilgisini göster"
                className="flex items-center justify-center w-7 h-7 sm:w-8 sm:h-8 rounded-lg"
                style={{
                  backgroundColor: theme.panelWell,
                  color:
                    liveStatus.kind === 'warn'
                      ? theme.semantic.warnIcon
                      : theme.studioTextPrimary,
                }}
              >
                <Info className="w-3.5 h-3.5 sm:w-4 sm:h-4" />
              </button>
              {showInfoPopover && (
                <div
                  className="absolute right-0 top-10 z-40 w-64 p-3 rounded-xl text-xs leading-relaxed"
                  style={{
                    backgroundColor: theme.panelSurface,
                    color: theme.studioTextPrimary,
                    border: `1px solid ${theme.panelBorder}`,
                    boxShadow: '0 16px 38px rgba(0,0,0,0.28)',
                  }}
                >
                  <div className="font-semibold mb-1">
                    {puzzle.size}×{puzzle.size} · {DIFFICULTY_LABELS[puzzle.difficulty]} · {puzzle.title}
                  </div>
                  <div style={{ color: theme.studioTextMuted }}>{liveStatus.text}</div>
                </div>
              )}
            </div>
          )}

          <button
            type="button"
            onClick={() => setShowCatalog(true)}
            aria-label="Bulmaca koleksiyonu"
            className="flex items-center justify-center gap-1.5 w-7 h-7 sm:w-auto sm:h-8 sm:px-2 lg:px-2.5 rounded-lg text-xs font-semibold"
            style={{ backgroundColor: theme.panelWell }}
          >
            <Grid3X3 className="w-3.5 h-3.5 sm:w-4 sm:h-4" />
            <span className="hidden lg:inline">Seviyeler</span>
          </button>

          <button
            type="button"
            onClick={() => setShowTutorial(true)}
            aria-label="Öğretici"
            className="hidden sm:flex items-center justify-center w-8 h-8 rounded-lg"
            style={{ backgroundColor: theme.panelWell }}
          >
            <BookOpen className="w-4 h-4" />
          </button>

          <button
            type="button"
            onClick={handleCycleHarmony}
            aria-label="Ahenk: rastgele tema, malzeme, mimari ve ses kombinasyonu"
            title={`Ahenk değiştir (${STUDIO_THEMES[prefs.studioTheme]?.label ?? ''} · ${MATERIAL_PALETTES[prefs.materialPalette]?.label ?? ''})`}
            className="flex items-center justify-center gap-1.5 w-7 h-7 sm:w-auto sm:h-8 sm:px-2.5 rounded-lg text-xs font-semibold transition-transform active:scale-95"
            style={{
              backgroundColor: theme.panelWell,
              border: `1px solid ${theme.panelBorder}`,
              color: theme.studioTextPrimary,
            }}
          >
            <Sparkles className="w-3.5 h-3.5 sm:w-4 sm:h-4 shrink-0" style={{ color: theme.sliderFrom }} />
            <span className="hidden sm:inline whitespace-nowrap">Ahenk</span>
          </button>

          <button
            type="button"
            onClick={() => handleUpdatePrefs({ soundMuted: !prefs.soundMuted })}
            aria-label={prefs.soundMuted ? 'Sesi aç' : 'Sesi kapat'}
            className="flex items-center justify-center w-7 h-7 sm:w-8 sm:h-8 rounded-lg"
            style={{ backgroundColor: theme.panelWell }}
          >
            {prefs.soundMuted ? (
              <VolumeX className="w-3.5 h-3.5 sm:w-4 sm:h-4" />
            ) : (
              <Volume2 className="w-3.5 h-3.5 sm:w-4 sm:h-4" />
            )}
          </button>

          <button
            type="button"
            onClick={() => setShowSettings(true)}
            aria-label="Tema ve ayarlar"
            className="flex items-center justify-center gap-1.5 w-7 h-7 sm:w-auto sm:h-8 sm:px-2 lg:px-2.5 rounded-lg text-xs font-semibold"
            style={{ backgroundColor: theme.panelWell }}
          >
            <Palette className="w-3.5 h-3.5 sm:w-4 sm:h-4" />
            <span className="hidden lg:inline">Tema</span>
          </button>

          <button
            type="button"
            onClick={handleToggleFullscreen}
            aria-label={isFullscreen ? 'Tam ekrandan çık' : 'Tam ekran'}
            title={isFullscreen ? 'Tam ekrandan çık (F)' : 'Tam ekran (F)'}
            className="flex items-center justify-center w-7 h-7 sm:w-8 sm:h-8 rounded-lg"
            style={{
              backgroundColor: isFullscreen ? theme.semantic.hintBg : theme.panelWell,
              color: isFullscreen ? theme.semantic.hintText : theme.studioTextPrimary,
            }}
          >
            {isFullscreen ? (
              <Minimize2 className="w-3.5 h-3.5 sm:w-4 sm:h-4" />
            ) : (
              <Maximize2 className="w-3.5 h-3.5 sm:w-4 sm:h-4" />
            )}
          </button>

          <button
            type="button"
            onClick={() => setScreenMode('paused')}
            aria-label="Duraklat"
            className="flex items-center justify-center w-7 h-7 sm:w-8 sm:h-8 rounded-lg"
            style={{ backgroundColor: theme.panelWell }}
          >
            <Pause className="w-3.5 h-3.5 sm:w-4 sm:h-4" />
          </button>
        </div>
      </header>

      {/* === MOD 1: GENİŞ MASAÜSTÜ (SİMETRİK SAĞLI SOLLU GÖKDELEN KANATLARI + TAM OTURAN TAHTA) === */}
      {layout.mode === 'desktop' && (() => {
        const splitAt = Math.ceil(puzzle.size / 2);
        const leftHeights = Array.from({ length: splitAt }, (_, i) => i + 1);
        const rightHeights = Array.from({ length: puzzle.size - splitAt }, (_, i) => splitAt + i + 1);

        return (
          <main
            className={`relative z-10 flex-1 min-h-0 flex flex-col items-center justify-center gap-2 ${
              isFullscreen ? 'px-2.5 py-1' : 'px-3.5 py-1.5'
            }`}
          >
            {/* Merkez üçlü: Sol Gökdelen Kanadı + Tahta + Sağ Gökdelen Kanadı (tahtaya bitişik, alt alta!) */}
            <div className="flex items-center justify-center gap-1.5 xl:gap-2 max-w-full">
              {/* Sol Kanat: 1..splitAt gökdelenleri alt alta tahtanın dibinde */}
              <aside
                aria-label="Sol bina rafı"
                className={`shrink-0 rounded-2xl flex flex-col gap-1.5 ${
                  isFullscreen
                    ? 'w-[104px] xl:w-[112px] p-1.5'
                    : 'w-[108px] xl:w-[118px] p-1.5 xl:p-2'
                }`}
                style={{
                  backgroundColor: theme.panelBg,
                  border: `1px solid ${theme.panelBorder}`,
                  boxShadow: panelShadow,
                }}
              >
                <div className="flex items-center justify-between gap-1 px-0.5 whitespace-nowrap">
                  <span
                    className="text-[10px] font-mono-num font-bold tracking-tight whitespace-nowrap"
                    style={{ color: theme.studioTextMuted }}
                  >
                    1–{splitAt} Kat
                  </span>
                  <BrushLockToggle
                    theme={theme}
                    locked={brushLocked}
                    compact
                    onToggle={() =>
                      setBrushLocked((prev) => {
                        if (prev) setActiveHeight(null);
                        return !prev;
                      })
                    }
                  />
                </div>
                <HeightRack
                  size={puzzle.size}
                  heights={leftHeights}
                  columns={1}
                  largePreview
                  theme={theme}
                  paletteId={prefs.materialPalette}
                  buildingStyle={prefs.buildingStyle}
                  noteMode={noteMode}
                  activeHeight={activeHeight}
                  draggingHeight={dragState?.active && dragState.source === 'rack' ? dragState.height : null}
                  counts={heightCounts}
                  orientation="vertical"
                  onPickHeight={handlePickHeight}
                  onPointerDownHeight={startDragFromRack}
                />
              </aside>

              {/* Merkez: Tahta ekrana tam oturur */}
              <section className="flex flex-col items-center min-w-0">
                <SkyscrapersBoard
                  size={puzzle.size}
                  grid={grid}
                  notes={notes}
                  clues={puzzle.clues}
                  validation={validation}
                  selectedCell={selectedCell}
                  checkedErrors={checkedErrors}
                  activeHint={activeHint}
                  lastPlacedCell={lastPlacedCell}
                  showSightlines={prefs.showSightlines}
                  showBuildingNumbers={prefs.showBuildingNumbers}
                  activeHeight={activeHeight}
                  toolMode={toolMode}
                  isVictory={validation.isSolved}
                  theme={theme}
                  paletteId={prefs.materialPalette}
                  buildingStyle={prefs.buildingStyle}
                  cellSize={layout.cellSize}
                  clueSize={layout.clueSize}
                  onSelectCell={handleSelectCell}
                  onPointerDownCell={startDragFromCell}
                  onReleaseBrush={handleReleaseBrush}
                  onHoverClue={setHoveredClueInfo}
                  dragOriginCell={
                    dragState?.active && dragState.source === 'board' && dragState.fromRow !== undefined && dragState.fromCol !== undefined
                      ? { row: dragState.fromRow, col: dragState.fromCol }
                      : null
                  }
                  dragHoverCell={dragState?.active ? dragState.hoverCell : null}
                  dragPreviewHeight={dragState?.active ? dragState.height : null}
                />
              </section>

              {/* Sağ Kanat: splitAt+1..size gökdelenleri alt alta tahtanın dibinde */}
              <aside
                aria-label="Sağ bina rafı"
                className={`shrink-0 rounded-2xl flex flex-col gap-1.5 ${
                  isFullscreen
                    ? 'w-[104px] xl:w-[112px] p-1.5'
                    : 'w-[108px] xl:w-[118px] p-1.5 xl:p-2'
                }`}
                style={{
                  backgroundColor: theme.panelBg,
                  border: `1px solid ${theme.panelBorder}`,
                  boxShadow: panelShadow,
                }}
              >
                <div className="flex items-center justify-between gap-1 px-0.5 whitespace-nowrap">
                  <span
                    className="text-[10px] font-mono-num font-bold tracking-tight whitespace-nowrap"
                    style={{ color: theme.studioTextMuted }}
                  >
                    {splitAt + 1}–{puzzle.size} Kat
                  </span>
                  {selectedCell && (
                    <span
                      className="text-[10px] font-mono-num opacity-75"
                      style={{ color: theme.studioTextMuted }}
                    >
                      S{selectedCell.row + 1}·{selectedCell.col + 1}
                    </span>
                  )}
                </div>
                <HeightRack
                  size={puzzle.size}
                  heights={rightHeights}
                  columns={1}
                  largePreview
                  theme={theme}
                  paletteId={prefs.materialPalette}
                  buildingStyle={prefs.buildingStyle}
                  noteMode={noteMode}
                  activeHeight={activeHeight}
                  draggingHeight={dragState?.active && dragState.source === 'rack' ? dragState.height : null}
                  counts={heightCounts}
                  orientation="vertical"
                  onPickHeight={handlePickHeight}
                  onPointerDownHeight={startDragFromRack}
                />
              </aside>
            </div>

            {/* Alt birleşik kontrol çubuğu + ince durum satırı */}
            <div className="flex flex-col items-center gap-1.5 max-w-full">
              {validation.isSolved ? (
                <div
                  aria-label="Tamamlanan bulmaca eylemleri"
                  className="flex items-center justify-center px-3 py-1.5 rounded-2xl"
                  style={{
                    backgroundColor: theme.panelBg,
                    border: `1px solid ${theme.panelBorder}`,
                    boxShadow: panelShadow,
                  }}
                >
                  {renderSolvedActions('dock')}
                </div>
              ) : (
                <div
                  className="flex items-center justify-center gap-2.5 px-2.5 py-1.5 rounded-2xl"
                  style={{
                    backgroundColor: theme.panelBg,
                    border: `1px solid ${theme.panelBorder}`,
                    boxShadow: panelShadow,
                  }}
                >
                  <ModeSwitch
                    theme={theme}
                    toolMode={toolMode}
                    compact
                    inline
                    onChangeMode={handleChangeToolMode}
                  />
                  <span
                    aria-hidden="true"
                    className="h-5 w-px shrink-0 opacity-60"
                    style={{ backgroundColor: theme.panelBorder }}
                  />
                  <ActionBar
                    theme={theme}
                    canUndo={undoStack.length > 0}
                    canRedo={redoStack.length > 0}
                    layout="dock"
                    hintTierNext={hintTierNext}
                    onUndo={handleUndo}
                    onRedo={handleRedo}
                    onErase={handleErase}
                    onCheck={handleCheckErrors}
                    onHint={handleHint}
                    onReset={handleResetBoard}
                    onRevealSolution={() => setConfirmReveal(true)}
                  />
                </div>
              )}

              <div
                className="flex items-center gap-2 px-3.5 py-1 rounded-xl max-w-2xl text-[11.5px] font-medium"
                style={{
                  backgroundColor:
                    liveStatus.kind === 'warn'
                      ? theme.semantic.warnBg
                      : liveStatus.kind === 'success'
                      ? theme.semantic.successBg
                      : liveStatus.kind === 'hint'
                      ? theme.semantic.hintBg
                      : theme.panelBg,
                  color:
                    liveStatus.kind === 'warn'
                      ? theme.semantic.warnText
                      : liveStatus.kind === 'success'
                      ? theme.semantic.successText
                      : liveStatus.kind === 'hint'
                      ? theme.semantic.hintText
                      : theme.studioTextMuted,
                  border: `1px solid ${
                    liveStatus.kind === 'warn'
                      ? theme.semantic.warnBorder
                      : liveStatus.kind === 'success'
                      ? theme.semantic.successBorder
                      : liveStatus.kind === 'hint'
                      ? theme.semantic.hintBorder
                      : theme.panelBorder
                  }`,
                }}
              >
                {renderStatusPillIcon()}
                <span className="truncate">
                  {activeHint ? `${activeHint.title}: ${activeHint.message}` : liveStatus.text}
                </span>
              </div>
            </div>
          </main>
        );
      })()}

      {/* === MOD 2: YATAY TELEFON / TABLET (2 SÜTUN L-KOKPİT) === */}
      {layout.mode === 'landscape' && (() => {
        const useTwoColsLandscape = layout.isShortPhone;
        const landscapeAsideW = useTwoColsLandscape ? '118px' : '98px';
        const showLandscapeStatusCard =
          !showInfoPopover &&
          (liveStatus.kind === 'warn' ||
            liveStatus.kind === 'hint' ||
            liveStatus.kind === 'success' ||
            Boolean(statusMessage));

        const statusCardBg =
          liveStatus.kind === 'warn'
            ? theme.semantic.warnBg
            : liveStatus.kind === 'success'
            ? theme.semantic.successBg
            : liveStatus.kind === 'hint'
            ? theme.semantic.hintBg
            : theme.panelSurface;
        const statusCardText =
          liveStatus.kind === 'warn'
            ? theme.semantic.warnText
            : liveStatus.kind === 'success'
            ? theme.semantic.successText
            : liveStatus.kind === 'hint'
            ? theme.semantic.hintText
            : theme.studioTextPrimary;
        const statusCardBorder =
          liveStatus.kind === 'warn'
            ? theme.semantic.warnBorder
            : liveStatus.kind === 'success'
            ? theme.semantic.successBorder
            : liveStatus.kind === 'hint'
            ? theme.semantic.hintBorder
            : theme.panelBorder;

        return (
        <main className="relative z-10 flex-1 min-h-0 flex flex-col items-center justify-center gap-1.5 px-2 py-1">
          {showLandscapeStatusCard && (
            <div
              role="status"
              className="pointer-events-none fixed right-2 top-[50px] z-30 hidden sm:flex md:hidden items-start gap-1.5 max-w-[180px] px-2.5 py-1.5 rounded-xl text-[10.5px] leading-snug font-medium"
              style={{
                backgroundColor: statusCardBg,
                color: statusCardText,
                border: `1px solid ${statusCardBorder}`,
                boxShadow: '0 10px 26px -8px rgba(0,0,0,0.28)',
              }}
            >
              {renderStatusPillIcon()}
              <span className="line-clamp-3">
                {activeHint ? `${activeHint.title}: ${activeHint.message}` : liveStatus.text}
              </span>
            </div>
          )}

          <div className="flex items-center justify-center gap-2.5 max-w-full min-h-0">
            <aside
              aria-label="Gökdelenler paneli"
              className="shrink-0 p-1.5 rounded-2xl overflow-y-auto max-h-full studio-scroll space-y-1.5"
              style={{
                width: landscapeAsideW,
                backgroundColor: theme.panelBg,
                border: `1px solid ${theme.panelBorder}`,
              }}
            >
              <div className="flex items-center justify-center px-0.5">
                <BrushLockToggle
                  theme={theme}
                  locked={brushLocked}
                  compact
                  onToggle={() => setBrushLocked((prev) => {
                    if (prev) setActiveHeight(null);
                    return !prev;
                  })}
                />
              </div>
              <HeightRack
                size={puzzle.size}
                columns={useTwoColsLandscape ? 2 : 1}
                slimStack={!useTwoColsLandscape}
                theme={theme}
                paletteId={prefs.materialPalette}
                buildingStyle={prefs.buildingStyle}
                noteMode={noteMode}
                activeHeight={activeHeight}
                draggingHeight={dragState?.active && dragState.source === 'rack' ? dragState.height : null}
                counts={heightCounts}
                orientation="vertical"
                compact={layout.isShortPhone}
                onPickHeight={handlePickHeight}
                onPointerDownHeight={startDragFromRack}
              />
            </aside>

            <section className="shrink-0 flex flex-col items-center justify-center">
              <SkyscrapersBoard
                size={puzzle.size}
                grid={grid}
                notes={notes}
                clues={puzzle.clues}
                validation={validation}
                selectedCell={selectedCell}
                checkedErrors={checkedErrors}
                activeHint={activeHint}
                lastPlacedCell={lastPlacedCell}
                showSightlines={prefs.showSightlines}
                showBuildingNumbers={prefs.showBuildingNumbers}
                activeHeight={activeHeight}
                toolMode={toolMode}
                isVictory={validation.isSolved}
                theme={theme}
                paletteId={prefs.materialPalette}
                buildingStyle={prefs.buildingStyle}
                cellSize={layout.cellSize}
                clueSize={layout.clueSize}
                onSelectCell={handleSelectCell}
                onPointerDownCell={startDragFromCell}
                onReleaseBrush={handleReleaseBrush}
                onHoverClue={setHoveredClueInfo}
                dragOriginCell={
                  dragState?.active && dragState.source === 'board' && dragState.fromRow !== undefined && dragState.fromCol !== undefined
                    ? { row: dragState.fromRow, col: dragState.fromCol }
                    : null
                }
                dragHoverCell={dragState?.active ? dragState.hoverCell : null}
                dragPreviewHeight={dragState?.active ? dragState.height : null}
              />
            </section>

            <aside
              role="status"
              aria-label="Durum ve ipucu bilgisi"
              className="hidden md:flex shrink-0 flex-col gap-1.5 w-[184px] p-2.5 rounded-2xl text-[11px] leading-snug font-medium transition-colors duration-150"
              style={{
                backgroundColor: showLandscapeStatusCard ? statusCardBg : theme.panelBg,
                color: showLandscapeStatusCard ? statusCardText : theme.studioTextMuted,
                border: `1px solid ${showLandscapeStatusCard ? statusCardBorder : theme.panelBorder}`,
                boxShadow: showLandscapeStatusCard
                  ? '0 10px 24px -10px rgba(0,0,0,0.24)'
                  : panelShadow,
              }}
            >
              <div
                className="flex items-center justify-between gap-1.5 font-semibold"
                style={{
                  color: showLandscapeStatusCard ? statusCardText : theme.studioTextPrimary,
                }}
              >
                <div className="flex items-center gap-1.5 min-w-0">
                  {renderStatusPillIcon()}
                  <span className="truncate">
                    {hoveredClueInfo
                      ? 'Görüş Bakışı'
                      : liveStatus.kind === 'warn'
                      ? 'Dikkat'
                      : activeHint
                      ? activeHint.title
                      : liveStatus.kind === 'success'
                      ? 'Harika'
                      : 'Durum'}
                  </span>
                </div>
                <span className="font-mono-num text-[10px] opacity-80 shrink-0">
                  {formatTime(puzzle.parSeconds)}
                </span>
              </div>
              <p className="leading-relaxed">
                {liveStatus.kind === 'warn'
                  ? liveStatus.text
                  : activeHint
                  ? activeHint.message
                  : liveStatus.text}
              </p>
            </aside>
          </div>
          {validation.isSolved ? (
            <div
              aria-label="Tamamlanan bulmaca eylemleri"
              className="flex items-center justify-center px-2.5 py-1.5 rounded-2xl max-w-full"
              style={{
                backgroundColor: theme.panelBg,
                border: `1px solid ${theme.panelBorder}`,
                boxShadow: panelShadow,
              }}
            >
              {renderSolvedActions('dock')}
            </div>
          ) : (
            <div
              className="flex items-center justify-center gap-2 px-2 py-1 rounded-2xl max-w-full overflow-x-auto"
              style={{
                backgroundColor: theme.panelBg,
                border: `1px solid ${theme.panelBorder}`,
              }}
            >
              <ModeSwitch
                theme={theme}
                toolMode={toolMode}
                compact
                inline
                iconOnly={layout.isShortPhone}
                onChangeMode={handleChangeToolMode}
              />
              <span
                aria-hidden="true"
                className="h-5 w-px shrink-0 opacity-60"
                style={{ backgroundColor: theme.panelBorder }}
              />
              <ActionBar
                theme={theme}
                canUndo={undoStack.length > 0}
                canRedo={redoStack.length > 0}
                layout="dock"
                hintTierNext={hintTierNext}
                onUndo={handleUndo}
                onRedo={handleRedo}
                onErase={handleErase}
                onCheck={handleCheckErrors}
                onHint={handleHint}
                onReset={handleResetBoard}
                onRevealSolution={() => setConfirmReveal(true)}
              />
            </div>
          )}
        </main>
        );
      })()}

      {/* === MOD 3: DİKEY TELEFON / TABLET (4 KATMANLI AKIŞ) === */}
      {layout.mode === 'portrait' && (
        <main className="relative z-10 flex-1 min-h-0 flex flex-col items-center justify-start sm:justify-center gap-2.5 sm:gap-3.5 px-3 py-2 sm:py-3 overflow-x-hidden overflow-y-auto">
          {/* Tahtanın HEMEN üstünde ince aksiyon şeridi */}
          {!validation.isSolved && (
            <div className="w-full max-w-lg shrink-0">
              <ActionBar
                theme={theme}
                canUndo={undoStack.length > 0}
                canRedo={redoStack.length > 0}
                layout="strip"
                hintTierNext={hintTierNext}
                onUndo={handleUndo}
                onRedo={handleRedo}
                onErase={handleErase}
                onCheck={handleCheckErrors}
                onHint={handleHint}
                onReset={handleResetBoard}
                onRevealSolution={() => setConfirmReveal(true)}
              />
            </div>
          )}

          {/* Merkez: Tahta */}
          <div className="shrink-0 flex items-center justify-center">
            <SkyscrapersBoard
              size={puzzle.size}
              grid={grid}
              notes={notes}
              clues={puzzle.clues}
              validation={validation}
              selectedCell={selectedCell}
              checkedErrors={checkedErrors}
              activeHint={activeHint}
              lastPlacedCell={lastPlacedCell}
              showSightlines={prefs.showSightlines}
              showBuildingNumbers={prefs.showBuildingNumbers}
              activeHeight={activeHeight}
              toolMode={toolMode}
              isVictory={validation.isSolved}
              theme={theme}
              paletteId={prefs.materialPalette}
              buildingStyle={prefs.buildingStyle}
              cellSize={layout.cellSize}
              clueSize={layout.clueSize}
              onSelectCell={handleSelectCell}
              onPointerDownCell={startDragFromCell}
              onReleaseBrush={handleReleaseBrush}
              onHoverClue={setHoveredClueInfo}
              dragOriginCell={
                dragState?.active && dragState.source === 'board' && dragState.fromRow !== undefined && dragState.fromCol !== undefined
                  ? { row: dragState.fromRow, col: dragState.fromCol }
                  : null
              }
              dragHoverCell={dragState?.active ? dragState.hoverCell : null}
              dragPreviewHeight={dragState?.active ? dragState.height : null}
            />
          </div>

          {/* Alt ergonomik kontrol grubu: Mod Kapsülü + Bina Seçim Rafı + Durum */}
          <div className="w-full max-w-xl shrink-0 flex flex-col gap-2">
            {validation.isSolved ? (
              <div
                aria-label="Tamamlanan bulmaca eylemleri"
                className="w-full p-3 rounded-2xl"
                style={{
                  backgroundColor: theme.panelBg,
                  border: `1px solid ${theme.panelBorder}`,
                  boxShadow: panelShadow,
                }}
              >
                {renderSolvedActions('portrait')}
              </div>
            ) : (
              <>
                <ModeSwitch
                  theme={theme}
                  toolMode={toolMode}
                  compact={viewport.w < 420}
                  onChangeMode={handleChangeToolMode}
                />
                <div
                  className="w-full p-2.5 rounded-2xl space-y-1.5"
                  style={{
                    backgroundColor: theme.panelBg,
                    border: `1px solid ${theme.panelBorder}`,
                    boxShadow: panelShadow,
                  }}
                >
                  <div className="flex items-center justify-between gap-2 px-0.5">
                    <span className="text-[11px] font-semibold" style={{ color: theme.studioTextMuted }}>
                      Bina Seç (1–{puzzle.size} Kat)
                    </span>
                    <BrushLockToggle
                      theme={theme}
                      locked={brushLocked}
                      compact
                      onToggle={() => setBrushLocked((prev) => {
                        if (prev) setActiveHeight(null);
                        return !prev;
                      })}
                    />
                  </div>
                  <HeightRack
                    size={puzzle.size}
                    theme={theme}
                    paletteId={prefs.materialPalette}
                    buildingStyle={prefs.buildingStyle}
                    noteMode={noteMode}
                    activeHeight={activeHeight}
                    draggingHeight={dragState?.active && dragState.source === 'rack' ? dragState.height : null}
                    counts={heightCounts}
                    orientation="horizontal"
                    compact={viewport.w < 420}
                    onPickHeight={handlePickHeight}
                    onPointerDownHeight={startDragFromRack}
                  />
                </div>
              </>
            )}

            {/* Alt canlı durum ve hedef kartı */}
            <div
              className="w-full flex items-center justify-between gap-2 px-3.5 py-2.5 rounded-xl text-xs"
              style={{
                backgroundColor:
                  liveStatus.kind === 'warn'
                    ? theme.semantic.warnBg
                    : liveStatus.kind === 'success'
                    ? theme.semantic.successBg
                    : liveStatus.kind === 'hint'
                    ? theme.semantic.hintBg
                    : theme.panelBg,
                color:
                  liveStatus.kind === 'warn'
                    ? theme.semantic.warnText
                    : liveStatus.kind === 'success'
                    ? theme.semantic.successText
                    : liveStatus.kind === 'hint'
                    ? theme.semantic.hintText
                    : theme.studioTextMuted,
                border: `1px solid ${
                  liveStatus.kind === 'warn'
                    ? theme.semantic.warnBorder
                    : liveStatus.kind === 'success'
                    ? theme.semantic.successBorder
                    : liveStatus.kind === 'hint'
                    ? theme.semantic.hintBorder
                    : theme.panelBorder
                }`,
              }}
            >
              <div className="flex items-start gap-1.5 min-w-0">
                <span className="mt-0.5 shrink-0">{renderStatusPillIcon()}</span>
                <span className="leading-snug line-clamp-2">
                  {activeHint ? `${activeHint.title}: ${activeHint.message}` : liveStatus.text}
                </span>
              </div>
              <span className="font-mono-num shrink-0 font-semibold">
                Hedef {formatTime(puzzle.parSeconds)}
              </span>
            </div>
          </div>
        </main>
      )}

      {/* MODALLAR VE ÇEKMECELER */}
      <Suspense fallback={null}>
        {showTutorial && (
          <TutorialModal
            theme={theme}
            paletteId={prefs.materialPalette}
            buildingStyle={prefs.buildingStyle}
            isPlayingContext
            onClose={() => setShowTutorial(false)}
            onStartPlaying={() => {
              setShowTutorial(false);
              handleUpdatePrefs({ tutorialSeen: true });
            }}
          />
        )}

        {showCatalog && (
          <PuzzleCatalogModal
            theme={theme}
            currentPuzzle={puzzle}
            records={progress.records}
            customPuzzles={progress.customPuzzles}
            onSelectPuzzle={loadPuzzleIntoBoard}
            onGenerateNew={handleGenerateNew}
            onAddCustomPuzzle={(p) => setProgress((prev) => addCustomPuzzle(prev, p))}
            onClose={() => setShowCatalog(false)}
          />
        )}

        {showSettings && (
          <SettingsDrawer
            theme={theme}
            preferences={prefs}
            onUpdatePrefs={handleUpdatePrefs}
            onSelectPaletteWithHarmony={handleSelectPaletteWithHarmony}
            onPreviewSound={(profile: SoundProfileId) =>
              audioEngine.playPlace({
                profile,
                theme: prefs.studioTheme,
                palette: prefs.materialPalette,
                weight: 'medium',
              })
            }
            onResetProgress={() => {
              setProgress((prev) => resetPlayerProgress(prev, true));
              setStatusMessage('İlerleme sıfırlandı; tema ve ses ayarları korundu.');
            }}
            onClose={() => setShowSettings(false)}
          />
        )}
      </Suspense>

      {screenMode === 'paused' && (
        <PauseModal
          theme={theme}
          puzzle={puzzle}
          onResume={() => setScreenMode('playing')}
          onRestart={() => {
            handleResetBoard();
            setElapsedSeconds(0);
            setMoves(0);
            setHintsUsed(0);
            setScreenMode('playing');
          }}
          onHome={() => setScreenMode('title')}
        />
      )}

      {showVictoryModal && (
        <VictoryModal
          theme={theme}
          puzzle={puzzle}
          elapsedSeconds={elapsedSeconds}
          moves={moves}
          hintsUsed={hintsUsed}
          stars={starsEarned}
          hasNext={Boolean(nextCatalogPuzzle)}
          onNext={() => nextCatalogPuzzle && loadPuzzleIntoBoard(nextCatalogPuzzle)}
          onGenerateNew={() => handleGenerateNew(puzzle.size, puzzle.difficulty)}
          onReplay={() => loadPuzzleIntoBoard(puzzle)}
          onClose={() => {
            setShowVictoryModal(false);
            setScreenMode('playing');
          }}
        />
      )}

      {confirmReveal && (
        <ConfirmModal
          theme={theme}
          title="Çözümü göster"
          description="Mevcut tahtadaki hamlelerinizin yerine doğrulanmış çözüm yerleştirilecek. Devam etmek istiyor musunuz?"
          confirmLabel="Çözümü Göster"
          onConfirm={handleRevealSolution}
          onCancel={() => setConfirmReveal(false)}
        />
      )}

      {/* Sürükle-bırak sırasında imleci izleyen yüzen 3B gökdelen gölgesi */}
      {dragState?.active && (
        <div
          aria-hidden="true"
          className="fixed pointer-events-none select-none z-50"
          style={{
            left: `${dragState.x}px`,
            top: `${dragState.y}px`,
            width: `${Math.max(58, Math.min(86, layout.cellSize))}px`,
            height: `${Math.max(58, Math.min(86, layout.cellSize))}px`,
            transform: 'translate(-50%, -62%) scale(1.08)',
            filter: 'drop-shadow(0 18px 24px rgba(0, 0, 0, 0.36))',
            opacity: dragState.hoverCell ? 0.96 : 0.72,
            transition: 'opacity 100ms ease',
          }}
        >
          <SkyscraperSvg
            height={dragState.height}
            maxHeight={puzzle.size}
            paletteId={prefs.materialPalette}
            buildingStyle={prefs.buildingStyle}
            seed={dragState.height * 19}
            showNumber={prefs.showBuildingNumbers}
            showFloorSlots={false}
            isLightBoard={!theme.isDark}
          />
        </div>
      )}
    </div>
  );
}
