import {
  type BoardSize,
  cellKey,
  type Clues,
  type ConflictInfo,
  type Direction,
  type LineStatus,
  type ValidationResult,
} from './types';

/**
 * Bir satır veya sütunda baştan sona bakıldığında görünen bina sayısını hesaplar.
 * Örnek: [2, 1, 4, 3] => 2 (2 ve 4 görünür).
 * Dizide 0 (boş hücre) varsa `null` yerine yalnızca kısmi taramayı desteklemek için
 * bu fonksiyon dolu satırları kesin hesaplar; kısmi kontrol için `isPartialLineFeasible` kullanılır.
 */
export function countVisible(line: readonly number[]): number {
  let maxSoFar = 0;
  let visible = 0;
  for (let i = 0; i < line.length; i++) {
    const h = line[i];
    if (h > maxSoFar) {
      maxSoFar = h;
      visible++;
    }
  }
  return visible;
}

export function createEmptyGrid(size: number): number[][] {
  return Array.from({ length: size }, () => Array<number>(size).fill(0));
}

export function cloneGrid(grid: readonly (readonly number[])[]): number[][] {
  return grid.map((row) => row.slice());
}

export function getRow(grid: readonly (readonly number[])[], row: number): number[] {
  return grid[row].slice();
}

export function getCol(grid: readonly (readonly number[])[], col: number): number[] {
  const out = new Array<number>(grid.length);
  for (let r = 0; r < grid.length; r++) out[r] = grid[r][col];
  return out;
}

export function getLineInDirection(
  grid: readonly (readonly number[])[],
  direction: Direction,
  index: number
): number[] {
  const n = grid.length;
  const out = new Array<number>(n);
  if (direction === 'left') {
    for (let c = 0; c < n; c++) out[c] = grid[index][c];
  } else if (direction === 'right') {
    for (let c = 0; c < n; c++) out[c] = grid[index][n - 1 - c];
  } else if (direction === 'top') {
    for (let r = 0; r < n; r++) out[r] = grid[r][index];
  } else {
    for (let r = 0; r < n; r++) out[r] = grid[n - 1 - r][index];
  }
  return out;
}

export function computeAllClues(solution: readonly (readonly number[])[]): Clues {
  const n = solution.length;
  const top: number[] = [];
  const bottom: number[] = [];
  const left: number[] = [];
  const right: number[] = [];

  for (let i = 0; i < n; i++) {
    left.push(countVisible(getLineInDirection(solution, 'left', i)));
    right.push(countVisible(getLineInDirection(solution, 'right', i)));
    top.push(countVisible(getLineInDirection(solution, 'top', i)));
    bottom.push(countVisible(getLineInDirection(solution, 'bottom', i)));
  }

  return { top, bottom, left, right };
}

export function isValidLatinSquare(grid: readonly (readonly number[])[], size: number): boolean {
  if (grid.length !== size) return false;
  const fullMask = (1 << size) - 1;
  for (let r = 0; r < size; r++) {
    if (grid[r].length !== size) return false;
    let rowMask = 0;
    let colMask = 0;
    for (let c = 0; c < size; c++) {
      const rv = grid[r][c];
      const cv = grid[c][r];
      if (!Number.isInteger(rv) || rv < 1 || rv > size) return false;
      if (!Number.isInteger(cv) || cv < 1 || cv > size) return false;
      rowMask |= 1 << (rv - 1);
      colMask |= 1 << (cv - 1);
    }
    if (rowMask !== fullMask || colMask !== fullMask) return false;
  }
  return true;
}

export function cluesMatchSolution(clues: Clues, solution: readonly (readonly number[])[]): boolean {
  const n = solution.length;
  if (
    clues.top.length !== n ||
    clues.bottom.length !== n ||
    clues.left.length !== n ||
    clues.right.length !== n
  ) {
    return false;
  }
  const actual = computeAllClues(solution);
  const dirs: Direction[] = ['top', 'bottom', 'left', 'right'];
  for (const dir of dirs) {
    for (let i = 0; i < n; i++) {
      const expected = clues[dir][i];
      if (expected === null) continue;
      if (expected !== actual[dir][i]) return false;
    }
  }
  return true;
}

const PARTIAL_PERM_CACHE = new Map<string, number[][]>();

function getPermsForClue(n: number, clue: number): number[][] {
  const key = `${n}:${clue}`;
  const cached = PARTIAL_PERM_CACHE.get(key);
  if (cached) return cached;

  const bucket: number[][] = [];
  const used = new Array<boolean>(n + 1).fill(false);
  const current = new Array<number>(n);

  function build(idx: number, maxSoFar: number, visibleSoFar: number) {
    if (visibleSoFar > clue) return;
    if (idx === n) {
      if (visibleSoFar === clue) bucket.push(current.slice());
      return;
    }
    for (let v = 1; v <= n; v++) {
      if (used[v]) continue;
      used[v] = true;
      current[idx] = v;
      if (v > maxSoFar) {
        build(idx + 1, v, visibleSoFar + 1);
      } else {
        build(idx + 1, maxSoFar, visibleSoFar);
      }
      used[v] = false;
    }
  }

  build(0, 0, 0);
  PARTIAL_PERM_CACHE.set(key, bucket);
  return bucket;
}

/**
 * Kısmen doldurulmuş bir satır/sütunun ipucunu ileride sağlama ihtimali var mı?
 * Geçersizse false döner (imkânsız durum). 0 yanlış negatif / 0 yanlış pozitif ile kesin kontrol yapar.
 */
export function isPartialLineFeasible(line: readonly number[], clue: number | null): boolean {
  const n = line.length;
  let seenMask = 0;
  let emptyCount = 0;
  for (let i = 0; i < n; i++) {
    const v = line[i];
    if (v === 0) {
      emptyCount++;
      continue;
    }
    if (!Number.isInteger(v) || v < 1 || v > n) return false;
    const bit = 1 << (v - 1);
    if (seenMask & bit) return false;
    seenMask |= bit;
  }
  if (clue === null) return true;
  if (!Number.isInteger(clue) || clue < 1 || clue > n) return false;

  if (emptyCount === 0) {
    return countVisible(line) === clue;
  }

  // Hızlı kesin reddetme kapıları
  if (clue === 1 && line[0] !== 0 && line[0] !== n) return false;
  if (clue === n) {
    for (let i = 0; i < n; i++) {
      if (line[i] !== 0 && line[i] !== i + 1) return false;
    }
    return true;
  }
  for (let i = 0; i < n; i++) {
    const v = line[i];
    if (v !== 0 && v > n + 1 + i - clue) {
      return false;
    }
  }

  // 4×4, 5×5 ve 6×6 için önbellekli kesin permütasyon eşlemesi
  if (n <= 6) {
    const perms = getPermsForClue(n, clue);
    for (let p = 0; p < perms.length; p++) {
      const perm = perms[p];
      let match = true;
      for (let i = 0; i < n; i++) {
        const fixed = line[i];
        if (fixed !== 0 && perm[i] !== fixed) {
          match = false;
          break;
        }
      }
      if (match) return true;
    }
    return false;
  }

  // Genel N > 6 geri izleme yedeği
  const targetClue: number = clue;
  function search(idx: number, mask: number, maxSoFar: number, visibleSoFar: number): boolean {
    if (visibleSoFar > targetClue) return false;
    if (idx === n) return visibleSoFar === targetClue;
    const fixed = line[idx];
    if (fixed !== 0) {
      const nextVis = fixed > maxSoFar ? visibleSoFar + 1 : visibleSoFar;
      const nextMax = fixed > maxSoFar ? fixed : maxSoFar;
      return search(idx + 1, mask, nextMax, nextVis);
    }
    for (let v = 1; v <= n; v++) {
      const bit = 1 << (v - 1);
      if (mask & bit) continue;
      const nextVis = v > maxSoFar ? visibleSoFar + 1 : visibleSoFar;
      const nextMax = v > maxSoFar ? v : maxSoFar;
      if (search(idx + 1, mask | bit, nextMax, nextVis)) return true;
    }
    return false;
  }

  return search(0, seenMask, 0, 0);
}

export function findDuplicatePositions(line: readonly number[]): number[] {
  const byValue = new Map<number, number[]>();
  for (let i = 0; i < line.length; i++) {
    const v = line[i];
    if (v === 0) continue;
    const arr = byValue.get(v);
    if (arr) arr.push(i);
    else byValue.set(v, [i]);
  }
  const dupes: number[] = [];
  for (const indices of byValue.values()) {
    if (indices.length > 1) {
      for (const idx of indices) dupes.push(idx);
    }
  }
  return dupes;
}

export function lineHasAllUnique(line: readonly number[]): boolean {
  const n = line.length;
  let mask = 0;
  const fullMask = (1 << n) - 1;
  for (let i = 0; i < n; i++) {
    const v = line[i];
    if (v < 1 || v > n) return false;
    const bit = 1 << (v - 1);
    if (mask & bit) return false;
    mask |= bit;
  }
  return mask === fullMask;
}

export function validateGrid(grid: readonly (readonly number[])[], clues: Clues): ValidationResult {
  const n = grid.length;
  const duplicateCells = new Set<string>();
  const conflictCells = new Set<string>();
  const clueViolations: ConflictInfo['clueViolations'] = [];

  let filledCount = 0;
  for (let r = 0; r < n; r++) {
    for (let c = 0; c < n; c++) {
      if (grid[r][c] !== 0) filledCount++;
    }
  }

  const rowComplete: boolean[] = Array(n).fill(false);
  const colComplete: boolean[] = Array(n).fill(false);

  // Satır ve sütun tekrar kontrolü
  for (let i = 0; i < n; i++) {
    const row = getRow(grid, i);
    const rowDupes = findDuplicatePositions(row);
    for (const c of rowDupes) {
      const k = cellKey(i, c);
      duplicateCells.add(k);
      conflictCells.add(k);
    }
    rowComplete[i] = lineHasAllUnique(row);

    const col = getCol(grid, i);
    const colDupes = findDuplicatePositions(col);
    for (const r of colDupes) {
      const k = cellKey(r, i);
      duplicateCells.add(k);
      conflictCells.add(k);
    }
    colComplete[i] = lineHasAllUnique(col);
  }

  const lineStatuses: Record<Direction, LineStatus[]> = {
    top: [],
    bottom: [],
    left: [],
    right: [],
  };

  const dirs: Direction[] = ['top', 'bottom', 'left', 'right'];
  for (const dir of dirs) {
    for (let i = 0; i < n; i++) {
      const clue = clues[dir][i];
      const line = getLineInDirection(grid, dir, i);
      const hasDup = findDuplicatePositions(line).length > 0;
      const complete = line.every((v) => v !== 0);
      const visible = complete ? countVisible(line) : null;

      let state: LineStatus['state'];
      if (clue === null) {
        state = 'empty';
      } else if (complete && !hasDup) {
        if (visible === clue) {
          state = 'satisfied';
        } else {
          state = 'violated';
          clueViolations.push({
            direction: dir,
            index: i,
            expected: clue,
            actual: visible,
            reason: 'count',
          });
          markLineCells(conflictCells, dir, i, n);
        }
      } else if (!hasDup && !isPartialLineFeasible(line, clue)) {
        state = 'violated';
        clueViolations.push({
          direction: dir,
          index: i,
          expected: clue,
          actual: null,
          reason: 'impossible',
        });
        markLineCells(conflictCells, dir, i, n);
      } else {
        state = 'incomplete';
      }

      lineStatuses[dir].push({
        direction: dir,
        index: i,
        clue,
        state,
        visible,
        complete: complete && !hasDup,
        hasDuplicate: hasDup,
      });
    }
  }

  const totalCells = n * n;
  const isComplete = filledCount === totalCells;
  const hasErrors = duplicateCells.size > 0 || clueViolations.length > 0;
  const isSolved =
    isComplete &&
    !hasErrors &&
    rowComplete.every(Boolean) &&
    colComplete.every(Boolean) &&
    cluesMatchSolution(clues, grid);

  return {
    isComplete,
    isSolved,
    hasErrors,
    filledCount,
    totalCells,
    conflicts: {
      cells: conflictCells,
      duplicateCells,
      clueViolations,
    },
    rowComplete,
    colComplete,
    lineStatuses,
  };
}

function markLineCells(set: Set<string>, dir: Direction, index: number, n: number): void {
  if (dir === 'left' || dir === 'right') {
    for (let c = 0; c < n; c++) set.add(cellKey(index, c));
  } else {
    for (let r = 0; r < n; r++) set.add(cellKey(r, index));
  }
}

export function getCanonicalSignature(size: number, clues: Clues): string {
  const ser = (arr: (number | null)[]) => arr.map((v) => (v === null ? '_' : String(v))).join(',');
  return `${size}|T:${ser(clues.top)}|B:${ser(clues.bottom)}|L:${ser(clues.left)}|R:${ser(clues.right)}`;
}

export function countGivenClues(clues: Clues): number {
  let count = 0;
  const dirs: Direction[] = ['top', 'bottom', 'left', 'right'];
  for (const d of dirs) {
    for (const v of clues[d]) {
      if (v !== null) count++;
    }
  }
  return count;
}

export function isValidBoardSize(n: number): n is BoardSize {
  return n === 4 || n === 5 || n === 6;
}

export function formatDirectionName(dir: Direction): string {
  switch (dir) {
    case 'top':
      return 'üst';
    case 'bottom':
      return 'alt';
    case 'left':
      return 'sol';
    case 'right':
      return 'sağ';
  }
}

/**
 * Bir satır/sütunda verilen yönden hangi hücrelerin görünür olduğunu boolean dizisi olarak döner.
 * Öğretici ve aktif bakış çizgisi vurgusu için kullanılır.
 */
export function getVisibleMask(line: readonly number[]): boolean[] {
  const mask = new Array<boolean>(line.length).fill(false);
  let maxSoFar = 0;
  for (let i = 0; i < line.length; i++) {
    if (line[i] > maxSoFar) {
      maxSoFar = line[i];
      mask[i] = true;
    }
  }
  return mask;
}
