/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  AlertTriangle,
  BookOpen,
  CheckCircle2,
  Grid3X3,
  Info,
  Lightbulb,
  Palette,
  Pause,
  Volume2,
  VolumeX,
} from 'lucide-react';
import { ActionBar, HeightRack } from './components/ActionControls';
import { ConfirmModal, PauseModal, VictoryModal } from './components/GameModals';
import { PuzzleCatalogModal } from './components/PuzzleCatalogModal';
import { SettingsDrawer } from './components/SettingsDrawer';
import { SkyscrapersBoard } from './components/SkyscrapersBoard';
import { TitleScreen } from './components/TitleScreen';
import { TutorialModal } from './components/TutorialModal';
import { audioEngine } from './core/audio';
import { triggerHaptic } from './core/haptics';
import {
  applyThemeToDocument,
  MATERIAL_PALETTES,
  type MaterialPaletteId,
  type SoundProfileId,
  STUDIO_THEMES,
  type WeightTier,
} from './core/themes';
import {
  getDefaultPuzzle,
  getNextCatalogPuzzle,
} from './game/catalog';
import { generatePuzzle } from './game/generator';
import {
  addCustomPuzzle,
  calculateStars,
  loadProgress,
  markSeenSignature,
  recordPuzzleCompletion,
  resetPlayerProgress,
  saveProgress,
} from './game/progress';
import { cloneGrid, createEmptyGrid, validateGrid } from './game/rules';
import { generateHint } from './game/solver';
import {
  type BoardSize,
  cellKey,
  DIFFICULTY_LABELS,
  type DifficultyId,
  type HintResult,
  type HintTier,
  type HistoryEntry,
  type PlayerPreferences,
  type PlayerProgress,
  type PuzzleDefinition,
  type ScreenMode,
} from './game/types';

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

function computeViewportLayout(vw: number, vh: number, size: BoardSize) {
  const isLandscapeDock = vw > vh && vh < 680 && vw >= 540;
  const isDesktop = vw >= 1024 && !isLandscapeDock;
  const isPortraitTablet = !isDesktop && !isLandscapeDock && vw >= 640;
  const isPortraitPhone = !isDesktop && !isLandscapeDock && vw < 640;

  // 4 yönlü ipucu şeritleri + şasi + hazne + aralıklar için gerçek piksel oranı:
  // Bir kenar = size*cell + 2*clue(0.60*cell) + sabit boşluklar(~40-56px)
  const effectiveCells = size + 1.24;
  const fixedBoardFrame = size === 6 ? 48 : 54;

  let cellSize = 56;
  if (isLandscapeDock) {
    const isShortPhone = vh < 540;
    const leftPanelW = isShortPhone ? 136 : 172;
    const sideOverhead = leftPanelW + (isShortPhone ? 46 : 74) + fixedBoardFrame;
    const verticalChrome = (isShortPhone ? 114 : 132) + fixedBoardFrame;
    cellSize = Math.max(
      26,
      Math.min(
        isShortPhone ? 54 : 76,
        Math.floor((vw - sideOverhead) / effectiveCells),
        Math.floor((vh - verticalChrome) / effectiveCells)
      )
    );
  } else if (isPortraitPhone) {
    const sideOverhead = 24 + fixedBoardFrame;
    const verticalChrome = 266 + fixedBoardFrame;
    cellSize = Math.max(
      30,
      Math.min(
        60,
        Math.floor((vw - sideOverhead) / effectiveCells),
        Math.floor((vh - verticalChrome) / effectiveCells)
      )
    );
  } else if (isPortraitTablet) {
    const sideOverhead = 48 + fixedBoardFrame;
    const verticalChrome = 270 + fixedBoardFrame;
    cellSize = Math.max(
      38,
      Math.min(
        82,
        Math.floor((vw - sideOverhead) / effectiveCells),
        Math.floor((vh - verticalChrome) / effectiveCells)
      )
    );
  } else {
    // Desktop 3-sütun kokpit
    const leftW = vw >= 1440 ? 210 : 190;
    const rightW = vw >= 1440 ? 228 : 202;
    const sideOverhead = leftW + rightW + 96 + fixedBoardFrame;
    const verticalChrome = 148 + fixedBoardFrame;
    cellSize = Math.max(
      36,
      Math.min(
        size === 4 ? 92 : size === 5 ? 78 : 66,
        Math.floor((Math.min(vw, 1760) - sideOverhead) / effectiveCells),
        Math.floor((vh - verticalChrome) / effectiveCells)
      )
    );
  }

  const clueSize = Math.max(22, Math.min(44, Math.round(cellSize * 0.6)));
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
  const [undoStack, setUndoStack] = useState<HistoryEntry[]>([]);
  const [redoStack, setRedoStack] = useState<HistoryEntry[]>([]);
  const [elapsedSeconds, setElapsedSeconds] = useState(0);
  const [moves, setMoves] = useState(0);
  const [hintsUsed, setHintsUsed] = useState(0);
  const [hintTierNext, setHintTierNext] = useState<HintTier>(1);
  const [activeHint, setActiveHint] = useState<HintResult | null>(null);
  const [checkedErrors, setCheckedErrors] = useState<Set<string>>(new Set());
  const [statusMessage, setStatusMessage] = useState<string | null>(null);
  const [lastPlacedCell, setLastPlacedCell] = useState<{
    row: number;
    col: number;
    seq: number;
  } | null>(null);
  const seqRef = useRef(0);

  // Modallar ve çekmeceler
  const [showTutorial, setShowTutorial] = useState(false);
  const [showCatalog, setShowCatalog] = useState(false);
  const [showSettings, setShowSettings] = useState(false);
  const [showInfoPopover, setShowInfoPopover] = useState(false);
  const [confirmReveal, setConfirmReveal] = useState(false);
  const [showVictoryModal, setShowVictoryModal] = useState(false);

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

  // Zamanlayıcı (yalnızca aktif oynarken)
  useEffect(() => {
    if (screenMode !== 'playing') return;
    const id = window.setInterval(() => {
      setElapsedSeconds((s) => s + 1);
    }, 1000);
    return () => window.clearInterval(id);
  }, [screenMode]);

  const validation = useMemo(() => validateGrid(grid, puzzle.clues), [grid, puzzle.clues]);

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
    () => computeViewportLayout(viewport.w, viewport.h, puzzle.size),
    [viewport.w, viewport.h, puzzle.size]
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

  const loadPuzzleIntoBoard = useCallback((nextPuzzle: PuzzleDefinition) => {
    setPuzzle(nextPuzzle);
    setGrid(createEmptyGrid(nextPuzzle.size));
    setNotes(createEmptyGrid(nextPuzzle.size));
    setSelectedCell({ row: 0, col: 0 });
    setNoteMode(false);
    setUndoStack([]);
    setRedoStack([]);
    setElapsedSeconds(0);
    setMoves(0);
    setHintsUsed(0);
    setHintTierNext(1);
    setActiveHint(null);
    setCheckedErrors(new Set());
    setStatusMessage(null);
    setLastPlacedCell(null);
    setShowVictoryModal(false);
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

  const handleSelectCell = useCallback(
    (r: number, c: number) => {
      if (screenMode !== 'playing') return;
      setSelectedCell({ row: r, col: c });
      triggerHaptic('pickup');
      audioEngine.playTap(prefs.soundProfile);
    },
    [screenMode, prefs.soundProfile]
  );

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
            recordPuzzleCompletion(prev, puzzle, elapsedSeconds, moves + 1, hintsUsed)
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

  const handlePickHeight = useCallback(
    (h: number) => {
      if (!selectedCell) return;
      commitValueAt(selectedCell.row, selectedCell.col, h);
    },
    [selectedCell, commitValueAt]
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
    for (let r = 0; r < puzzle.size; r++) {
      for (let c = 0; c < puzzle.size; c++) {
        if (grid[r][c] !== 0 && grid[r][c] !== puzzle.solution[r][c]) {
          errors.add(cellKey(r, c));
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
    setHintTierNext(1);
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
        else if (screenMode === 'playing') setScreenMode('paused');
        else if (screenMode === 'paused') setScreenMode('playing');
        return;
      }

      if (e.key === 'm' || e.key === 'M') {
        handleUpdatePrefs({ soundMuted: !prefs.soundMuted });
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
    if (validation.conflicts.duplicateCells.size > 0) {
      return {
        kind: 'warn' as const,
        text: 'Aynı satır veya sütunda tekrar eden bina var.',
      };
    }
    if (validation.conflicts.clueViolations.length > 0) {
      return {
        kind: 'warn' as const,
        text: `${validation.conflicts.clueViolations.length} kenar ipucu mevcut dizilimle çelişiyor.`,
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
        noteMode ? 'Not modu açık' : 'Bina yerleştirme modu'
      }`,
    };
  }, [validation, activeHint, statusMessage, noteMode]);

  if (screenMode === 'title') {
    return (
      <>
        <TitleScreen
          theme={theme}
          paletteId={prefs.materialPalette}
          hasSavedSession={Boolean(progress.activeSession)}
          savedLabel={
            progress.activeSession
              ? `${progress.activeSession.puzzle.size}×${progress.activeSession.puzzle.size}`
              : null
          }
          onStart={handleStartFresh}
          onContinue={handleContinueSaved}
          onOpenTutorial={() => setShowTutorial(true)}
        />
        {showTutorial && (
          <TutorialModal
            theme={theme}
            paletteId={prefs.materialPalette}
            onClose={() => setShowTutorial(false)}
            onStartPlaying={() => {
              setShowTutorial(false);
              handleUpdatePrefs({ tutorialSeen: true });
              handleStartFresh();
            }}
          />
        )}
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

  return (
    <div
      className="studio-safe-shell h-full w-full flex flex-col overflow-x-hidden overflow-y-auto transition-colors duration-200"
      style={{ backgroundColor: theme.studioBg, color: theme.studioTextPrimary }}
    >
      {/* KOMPAKT OYUN BAŞLIĞI */}
      <header
        className="shrink-0 flex items-center justify-between gap-2 px-3 sm:px-5 py-2 sm:py-2.5"
        style={{ borderBottom: `1px solid ${theme.panelBorder}`, backgroundColor: theme.panelBg }}
      >
        <div className="flex items-center gap-2 min-w-0">
          <button
            type="button"
            onClick={() => setShowCatalog(true)}
            className="flex items-center gap-2 min-w-0 px-2 py-1 rounded-lg hover:opacity-85 transition-opacity"
            aria-label="Bulmaca seçiciyi aç"
          >
            <span className="font-display text-base sm:text-lg font-bold whitespace-nowrap">
              Gökdelenler
            </span>
            <span
              className="hidden sm:inline text-xs font-mono-num whitespace-nowrap"
              style={{ color: theme.studioTextMuted }}
            >
              {puzzle.size}×{puzzle.size} · {DIFFICULTY_LABELS[puzzle.difficulty]}
            </span>
          </button>
        </div>

        {/* Orta sayaçlar */}
        <div
          className="flex items-center gap-2.5 sm:gap-4 text-xs sm:text-sm font-mono-num shrink-0"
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
          {layout.mode !== 'desktop' && (
            <div className="relative">
              <button
                type="button"
                onClick={() => setShowInfoPopover((v) => !v)}
                aria-label="Durum bilgisini göster"
                className="flex items-center justify-center w-8 h-8 rounded-lg"
                style={{
                  backgroundColor: theme.panelWell,
                  color:
                    liveStatus.kind === 'warn'
                      ? theme.semantic.warnIcon
                      : theme.studioTextPrimary,
                }}
              >
                <Info className="w-4 h-4" />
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
            className="flex items-center gap-1.5 h-8 px-2 lg:px-2.5 rounded-lg text-xs font-semibold"
            style={{ backgroundColor: theme.panelWell }}
          >
            <Grid3X3 className="w-4 h-4" />
            <span className="hidden lg:inline">Seviyeler</span>
          </button>

          <button
            type="button"
            onClick={() => setShowTutorial(true)}
            aria-label="Öğretici"
            className="flex items-center justify-center w-8 h-8 rounded-lg"
            style={{ backgroundColor: theme.panelWell }}
          >
            <BookOpen className="w-4 h-4" />
          </button>

          <button
            type="button"
            onClick={() => handleUpdatePrefs({ soundMuted: !prefs.soundMuted })}
            aria-label={prefs.soundMuted ? 'Sesi aç' : 'Sesi kapat'}
            className="flex items-center justify-center w-8 h-8 rounded-lg"
            style={{ backgroundColor: theme.panelWell }}
          >
            {prefs.soundMuted ? <VolumeX className="w-4 h-4" /> : <Volume2 className="w-4 h-4" />}
          </button>

          <button
            type="button"
            onClick={() => setShowSettings(true)}
            aria-label="Tema ve ayarlar"
            className="flex items-center gap-1.5 h-8 px-2 lg:px-2.5 rounded-lg text-xs font-semibold"
            style={{ backgroundColor: theme.panelWell }}
          >
            <Palette className="w-4 h-4" />
            <span className="hidden lg:inline">Tema</span>
          </button>

          <button
            type="button"
            onClick={() => setScreenMode('paused')}
            aria-label="Duraklat"
            className="flex items-center justify-center w-8 h-8 rounded-lg"
            style={{ backgroundColor: theme.panelWell }}
          >
            <Pause className="w-4 h-4" />
          </button>
        </div>
      </header>

      {/* === MOD 1: GENİŞ MASAÜSTÜ (3 SÜTUN KOKPİT) === */}
      {layout.mode === 'desktop' && (
        <main className="flex-1 min-h-0 flex items-center justify-center px-6 py-4">
          <div className="w-full max-w-[1640px] flex items-center justify-center gap-6 xl:gap-8">
            {/* Sol Raf: Bina Yükseklikleri */}
            <aside
              className="w-[192px] xl:w-[210px] shrink-0 p-4 rounded-2xl"
              style={{
                backgroundColor: theme.panelBg,
                border: `1px solid ${theme.panelBorder}`,
                boxShadow: panelShadow,
              }}
            >
              <h2 className="text-xs font-semibold mb-3" style={{ color: theme.studioTextMuted }}>
                Bina Yükseklikleri
              </h2>
              <HeightRack
                size={puzzle.size}
                theme={theme}
                paletteId={prefs.materialPalette}
                noteMode={noteMode}
                counts={heightCounts}
                orientation="vertical"
                onPickHeight={handlePickHeight}
                onToggleNoteMode={() => setNoteMode((v) => !v)}
              />
            </aside>

            {/* Orta: Tahta + Canlı Durum Satırı */}
            <section className="flex flex-col items-center gap-3 min-w-0">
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
                isVictory={validation.isSolved}
                theme={theme}
                paletteId={prefs.materialPalette}
                cellSize={layout.cellSize}
                clueSize={layout.clueSize}
                onSelectCell={handleSelectCell}
              />

              <div
                className="flex items-center gap-2 px-4 py-2 rounded-xl max-w-xl text-xs font-medium"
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
                <span>{liveStatus.text}</span>
              </div>
            </section>

            {/* Sağ Konsol */}
            <aside
              className="w-[202px] xl:w-[228px] shrink-0 p-4 rounded-2xl flex flex-col gap-4"
              style={{
                backgroundColor: theme.panelBg,
                border: `1px solid ${theme.panelBorder}`,
                boxShadow: panelShadow,
              }}
            >
              <div className="space-y-1">
                <div className="font-display text-base font-bold leading-snug">{puzzle.title}</div>
                <div className="text-xs font-mono-num" style={{ color: theme.studioTextMuted }}>
                  {puzzle.metrics.clueCount}/{puzzle.metrics.maxClues} ipucu · Hedef{' '}
                  {formatTime(puzzle.parSeconds)}
                </div>
                <div className="text-xs" style={{ color: theme.studioTextMuted }}>
                  İpucu kullanımı: <span className="font-mono-num">{hintsUsed}</span>
                </div>
              </div>

              <ActionBar
                theme={theme}
                canUndo={undoStack.length > 0}
                canRedo={redoStack.length > 0}
                layout="column"
                hintTierNext={hintTierNext}
                onUndo={handleUndo}
                onRedo={handleRedo}
                onErase={handleErase}
                onCheck={handleCheckErrors}
                onHint={handleHint}
                onReset={handleResetBoard}
                onRevealSolution={() => setConfirmReveal(true)}
              />

              {activeHint && (
                <div
                  className="p-3 rounded-xl text-xs leading-relaxed space-y-1"
                  style={{
                    backgroundColor: theme.semantic.hintBg,
                    color: theme.semantic.hintText,
                    border: `1px solid ${theme.semantic.hintBorder}`,
                  }}
                >
                  <div className="font-semibold">{activeHint.title}</div>
                  <div>{activeHint.message}</div>
                </div>
              )}
            </aside>
          </div>
        </main>
      )}

      {/* === MOD 2: YATAY TELEFON / TABLET (2 SÜTUN L-KOKPİT) === */}
      {layout.mode === 'landscape' && (
        <main className="flex-1 min-h-0 flex items-center justify-center gap-3 px-3 py-2">
          <aside
            className="shrink-0 p-2 rounded-2xl overflow-y-auto max-h-full studio-scroll"
            style={{
              width: layout.isShortPhone ? '136px' : '172px',
              backgroundColor: theme.panelBg,
              border: `1px solid ${theme.panelBorder}`,
            }}
          >
            <HeightRack
              size={puzzle.size}
              theme={theme}
              paletteId={prefs.materialPalette}
              noteMode={noteMode}
              counts={heightCounts}
              orientation="vertical"
              compact={layout.isShortPhone}
              onPickHeight={handlePickHeight}
              onToggleNoteMode={() => setNoteMode((v) => !v)}
            />
          </aside>

          <section className="flex-1 min-w-0 flex flex-col items-center justify-center gap-2">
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
              isVictory={validation.isSolved}
              theme={theme}
              paletteId={prefs.materialPalette}
              cellSize={layout.cellSize}
              clueSize={layout.clueSize}
              onSelectCell={handleSelectCell}
            />
            <ActionBar
              theme={theme}
              canUndo={undoStack.length > 0}
              canRedo={redoStack.length > 0}
              layout="row"
              hintTierNext={hintTierNext}
              onUndo={handleUndo}
              onRedo={handleRedo}
              onErase={handleErase}
              onCheck={handleCheckErrors}
              onHint={handleHint}
              onReset={handleResetBoard}
              onRevealSolution={() => setConfirmReveal(true)}
            />
          </section>
        </main>
      )}

      {/* === MOD 3: DİKEY TELEFON / TABLET (4 KATMANLI AKIŞ) === */}
      {layout.mode === 'portrait' && (
        <main className="flex-1 min-h-0 flex flex-col items-center justify-between gap-3 px-3 py-3 overflow-x-hidden overflow-y-auto">
          {/* Tahtanın HEMEN üstünde ince aksiyon şeridi */}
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

          {/* Merkez: Tahta */}
          <div className="flex-1 min-h-0 flex items-center justify-center">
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
              isVictory={validation.isSolved}
              theme={theme}
              paletteId={prefs.materialPalette}
              cellSize={layout.cellSize}
              clueSize={layout.clueSize}
              onSelectCell={handleSelectCell}
            />
          </div>

          {/* Alt kontrol grubu: Bina tepsisi + canlı durum kartı */}
          <div className="w-full max-w-lg shrink-0 flex flex-col gap-2.5">
            <div
              className="w-full p-3 rounded-2xl"
              style={{
                backgroundColor: theme.panelBg,
                border: `1px solid ${theme.panelBorder}`,
                boxShadow: panelShadow,
              }}
            >
              <HeightRack
                size={puzzle.size}
                theme={theme}
                paletteId={prefs.materialPalette}
                noteMode={noteMode}
                counts={heightCounts}
                orientation="horizontal"
                compact={viewport.w < 420}
                onPickHeight={handlePickHeight}
                onToggleNoteMode={() => setNoteMode((v) => !v)}
              />
            </div>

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
              <div className="flex items-center gap-1.5 min-w-0">
                {renderStatusPillIcon()}
                <span className="truncate">{liveStatus.text}</span>
              </div>
              <span className="font-mono-num shrink-0 font-semibold">
                Hedef {formatTime(puzzle.parSeconds)}
              </span>
            </div>
          </div>
        </main>
      )}

      {/* MODALLAR VE ÇEKMECELER */}
      {showTutorial && (
        <TutorialModal
          theme={theme}
          paletteId={prefs.materialPalette}
          onClose={() => setShowTutorial(false)}
          onStartPlaying={() => {
            setShowTutorial(false);
            handleUpdatePrefs({ tutorialSeen: true });
            loadPuzzleIntoBoard(getDefaultPuzzle());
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
    </div>
  );
}
