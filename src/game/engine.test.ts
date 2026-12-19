import assert from 'node:assert/strict';
import test from 'node:test';
import { getCatalogPuzzles, parseAndValidateCustomPuzzle } from './catalog';
import { generatePuzzle } from './generator';
import {
  calculateStars,
  createInitialProgress,
  loadProgress,
  recordPuzzleCompletion,
  resetPlayerProgress,
  saveProgress,
  STORAGE_KEY,
} from './progress';
import {
  cluesMatchSolution,
  computeAllClues,
  countVisible,
  createEmptyGrid,
  getVisibleMask,
  isPartialLineFeasible,
  isValidLatinSquare,
  validateGrid,
} from './rules';
import { analyzeDifficulty, countSolutions, generateHint, hasUniqueSolution } from './solver';
import { type BoardSize, type Clues, DIFFICULTIES_BY_SIZE } from './types';

test('görünür bina sayısı hesabı — temel örnek 2-1-4-3 ve uç durumlar', () => {
  assert.equal(countVisible([2, 1, 4, 3]), 2);
  assert.equal(countVisible([3, 4, 1, 2]), 2);
  assert.equal(countVisible([4, 3, 2, 1]), 1);
  assert.equal(countVisible([1, 2, 3, 4]), 4);
  assert.equal(countVisible([1, 2, 3, 4, 5]), 5);
  assert.equal(countVisible([6, 1, 2, 3, 4, 5]), 1);
  assert.deepEqual(getVisibleMask([2, 1, 4, 3]), [true, false, true, false]);
});

test('kısmi satır tutarlılık kontrolü', () => {
  assert.equal(isPartialLineFeasible([4, 0, 0, 0], 1), true);
  assert.equal(isPartialLineFeasible([2, 0, 0, 0], 1), false);
  assert.equal(isPartialLineFeasible([1, 2, 0, 0], 4), true);
  assert.equal(isPartialLineFeasible([1, 3, 0, 0], 4), false);
  assert.equal(isPartialLineFeasible([2, 2, 0, 0], null), false);
  assert.equal(isPartialLineFeasible([2, 0, 4, 0], null), true);
});

test('çakışma tespiti — satır ve sütun tekrarı + kenar ipucu ihlali', () => {
  const clues: Clues = {
    top: [2, 2, 1, 3],
    bottom: [2, 1, 3, 2],
    left: [2, 1, 3, 2],
    right: [2, 3, 1, 2],
  };

  const grid = createEmptyGrid(4);
  grid[0][0] = 2;
  grid[0][1] = 2; // satır tekrarı
  const v1 = validateGrid(grid, clues);
  assert.equal(v1.hasErrors, true);
  assert.equal(v1.conflicts.duplicateCells.has('0,0'), true);
  assert.equal(v1.conflicts.duplicateCells.has('0,1'), true);

  const grid2 = createEmptyGrid(4);
  grid2[0][2] = 3; // top[2] === 1 olduğu için ilk hücre 4 olmalı
  const v2 = validateGrid(grid2, clues);
  assert.equal(v2.hasErrors, true);
  assert.ok(v2.conflicts.clueViolations.some((c) => c.direction === 'top' && c.index === 2));
});

test('çözücü — tek çözüm, çoklu çözüm ve çözümsüz tahtaları ayırt eder', () => {
  const emptyClues: Clues = {
    top: [null, null, null, null],
    bottom: [null, null, null, null],
    left: [null, null, null, null],
    right: [null, null, null, null],
  };
  assert.equal(countSolutions(emptyClues, 4, 2), 2);
  assert.equal(hasUniqueSolution(emptyClues, 4), false);

  const impossibleClues: Clues = {
    top: [4, 4, 4, 4],
    bottom: [4, 4, 4, 4],
    left: [4, 4, 4, 4],
    right: [4, 4, 4, 4],
  };
  assert.equal(countSolutions(impossibleClues, 4, 2), 0);

  const validSol = [
    [1, 2, 3, 4],
    [2, 3, 4, 1],
    [3, 4, 1, 2],
    [4, 1, 2, 3],
  ];
  const fullClues = computeAllClues(validSol);
  assert.equal(cluesMatchSolution(fullClues, validSol), true);
  assert.equal(hasUniqueSolution(fullClues, 4), true);
});

test('katalogdaki 120 bulmacanın tamamı tek çözümlü, benzersiz ve ipuçları tutarlı', () => {
  const catalog = getCatalogPuzzles();
  assert.equal(catalog.length, 120);

  const signatures = new Set<string>();
  for (const p of catalog) {
    assert.equal(isValidLatinSquare(p.solution, p.size), true, `${p.id} Latin karesi geçersiz`);
    assert.equal(cluesMatchSolution(p.clues, p.solution), true, `${p.id} ipuçları çözümle uyuşmuyor`);
    assert.equal(hasUniqueSolution(p.clues, p.size), true, `${p.id} tek çözümlü değil`);
    assert.equal(signatures.has(p.signature), false, `${p.id} tekrar eden imza`);
    signatures.add(p.signature);
    const v = validateGrid(p.solution, p.clues);
    assert.equal(v.isSolved, true, `${p.id} çözümü doğrulayıcıdan geçmedi`);
  }
});

test('üretici — 4×4, 5×5 ve 6×6 için tüm zorluklarda geçerli ve tek çözümlü bulmaca üretir', () => {
  const sizes: BoardSize[] = [4, 5, 6];
  const seen = new Set<string>();
  for (const size of sizes) {
    for (const diff of DIFFICULTIES_BY_SIZE[size]) {
      const p = generatePuzzle({
        size,
        difficulty: diff,
        seed: size * 555 + diff.length * 73,
        excludedSignatures: seen,
        maxAttempts: 12,
      });
      assert.equal(p.size, size);
      assert.equal(isValidLatinSquare(p.solution, size), true);
      assert.equal(cluesMatchSolution(p.clues, p.solution), true);
      assert.equal(hasUniqueSolution(p.clues, size), true);
      assert.equal(seen.has(p.signature), false);
      seen.add(p.signature);
      const metrics = analyzeDifficulty(p.clues, size);
      assert.ok(metrics.score >= 1);
    }
  }
});

test('4 kademeli ipucu sistemi aşamalı Türkçe rehberlik sağlar', () => {
  const puzzle = getCatalogPuzzles()[0];
  const empty = createEmptyGrid(puzzle.size);
  const h1 = generateHint(empty, puzzle.clues, puzzle.solution, 1);
  const h2 = generateHint(empty, puzzle.clues, puzzle.solution, 2);
  const h3 = generateHint(empty, puzzle.clues, puzzle.solution, 3);
  const h4 = generateHint(empty, puzzle.clues, puzzle.solution, 4);

  assert.equal(h1.tier, 1);
  assert.equal(h1.suggestedValue, null);
  assert.equal(h2.tier, 2);
  assert.equal(h2.suggestedValue, null);
  assert.equal(h3.tier, 3);
  assert.ok(h3.highlightCell !== null);
  assert.ok(h3.candidates.length >= 1);
  assert.equal(h4.tier, 4);
  assert.ok(h4.highlightCell !== null);
  assert.equal(h4.suggestedValue, puzzle.solution[h4.highlightCell.row][h4.highlightCell.col]);
});

test('özel bulmaca doğrulayıcısı çoklu çözümü ve hatalı biçimi reddeder', () => {
  const bad = parseAndValidateCustomPuzzle('{bozuk json');
  assert.equal(bad.ok, false);

  const ambiguous = parseAndValidateCustomPuzzle(
    JSON.stringify({
      size: 4,
      clues: {
        top: [null, null, null, null],
        bottom: [null, null, null, null],
        left: [null, null, null, null],
        right: [null, null, null, null],
      },
    })
  );
  assert.equal(ambiguous.ok, false);

  const p = getCatalogPuzzles()[0];
  const valid = parseAndValidateCustomPuzzle(
    JSON.stringify({ title: 'Özel Test', size: p.size, clues: p.clues })
  );
  assert.equal(valid.ok, true);
  if (valid.ok) {
    assert.equal(valid.puzzle.source, 'custom');
    assert.equal(valid.puzzle.title, 'Özel Test');
  }
});

test('3 yıldız kuralı ve tercihleri koruyan ilerleme sıfırlaması', () => {
  assert.equal(calculateStars(100, 90, 0), 3);
  assert.equal(calculateStars(100, 120, 0), 2);
  assert.equal(calculateStars(100, 90, 1), 2);
  assert.equal(calculateStars(100, 200, 0), 1);
  assert.equal(calculateStars(100, 80, 2), 1);

  const mem = new Map<string, string>();
  const store = {
    getItem: (k: string) => mem.get(k) ?? null,
    setItem: (k: string, v: string) => {
      mem.set(k, v);
    },
  };

  let progress = createInitialProgress();
  progress.preferences.studioTheme = 'sapphire';
  progress.preferences.soundProfile = 'crystal';
  const puzzle = getCatalogPuzzles()[0];
  progress = recordPuzzleCompletion(progress, puzzle, 45, 16, 0);
  saveProgress(progress, store);

  assert.ok(mem.has(STORAGE_KEY));
  const loaded = loadProgress(store);
  assert.equal(loaded.records[puzzle.id].stars, 3);
  assert.equal(loaded.preferences.studioTheme, 'sapphire');

  const reset = resetPlayerProgress(loaded, true);
  assert.equal(Object.keys(reset.records).length, 0);
  assert.equal(reset.preferences.studioTheme, 'sapphire');
  assert.equal(reset.preferences.soundProfile, 'crystal');
});
