import {
  countGivenClues,
  countVisible,
  formatDirectionName,
  getLineInDirection,
  validateGrid,
} from './rules';
import {
  type BoardSize,
  type Clues,
  type DifficultyId,
  type DifficultyMetrics,
  type Direction,
  type HintResult,
  type HintTier,
} from './types';

interface PermEntry {
  values: number[];
  bits: number[];
  leftVis: number;
  rightVis: number;
}

const PERMS_CACHE = new Map<number, PermEntry[]>();
const PERMS_BY_CLUE_CACHE = new Map<string, PermEntry[]>();

function getPermutations(n: number): PermEntry[] {
  const cached = PERMS_CACHE.get(n);
  if (cached) return cached;

  const results: PermEntry[] = [];
  const used = new Array<boolean>(n + 1).fill(false);
  const current = new Array<number>(n);

  function backtrack(idx: number) {
    if (idx === n) {
      const vals = current.slice();
      const rev = vals.slice().reverse();
      results.push({
        values: vals,
        bits: vals.map((v) => 1 << (v - 1)),
        leftVis: countVisible(vals),
        rightVis: countVisible(rev),
      });
      return;
    }
    for (let v = 1; v <= n; v++) {
      if (used[v]) continue;
      used[v] = true;
      current[idx] = v;
      backtrack(idx + 1);
      used[v] = false;
    }
  }

  backtrack(0);
  PERMS_CACHE.set(n, results);
  return results;
}

function getFilteredPermutations(
  n: number,
  leftClue: number | null,
  rightClue: number | null
): PermEntry[] {
  const key = `${n}:${leftClue ?? 0}:${rightClue ?? 0}`;
  const cached = PERMS_BY_CLUE_CACHE.get(key);
  if (cached) return cached;

  const all = getPermutations(n);
  const filtered = all.filter((p) => {
    if (leftClue !== null && p.leftVis !== leftClue) return false;
    if (rightClue !== null && p.rightVis !== rightClue) return false;
    return true;
  });
  PERMS_BY_CLUE_CACHE.set(key, filtered);
  return filtered;
}

function popcount(x: number): number {
  let c = 0;
  let v = x;
  while (v !== 0) {
    v &= v - 1;
    c++;
  }
  return c;
}

function bitToValue(bit: number): number {
  let v = 1;
  let b = bit;
  while ((b & 1) === 0) {
    b >>= 1;
    v++;
  }
  return v;
}

export function maskToValues(mask: number, n: number): number[] {
  const out: number[] = [];
  for (let v = 1; v <= n; v++) {
    if (mask & (1 << (v - 1))) out.push(v);
  }
  return out;
}

export interface PropagationStats {
  consistent: boolean;
  solved: boolean;
  rounds: number;
  eliminations: number;
}

/**
 * Satır/sütun permütasyonları üzerinden tam yay-tutarlılığı (arc-consistency) uygular.
 * Döndürdüğü stats nesnesi hem çözücünün hızını hem de zorluk analizini besler.
 */
export function propagateDomains(
  domains: number[][],
  clues: Clues,
  n: number
): PropagationStats {
  let rounds = 0;
  let eliminations = 0;
  let changed = true;

  while (changed) {
    changed = false;
    rounds++;

    // Satırlar
    for (let r = 0; r < n; r++) {
      const perms = getFilteredPermutations(n, clues.left[r], clues.right[r]);
      const rowAllowed = new Array<number>(n).fill(0);
      let matchCount = 0;

      for (let p = 0; p < perms.length; p++) {
        const perm = perms[p];
        let ok = true;
        for (let c = 0; c < n; c++) {
          if ((domains[r][c] & perm.bits[c]) === 0) {
            ok = false;
            break;
          }
        }
        if (!ok) continue;
        matchCount++;
        for (let c = 0; c < n; c++) rowAllowed[c] |= perm.bits[c];
      }

      if (matchCount === 0) {
        return { consistent: false, solved: false, rounds, eliminations };
      }

      for (let c = 0; c < n; c++) {
        const next = domains[r][c] & rowAllowed[c];
        if (next === 0) {
          return { consistent: false, solved: false, rounds, eliminations };
        }
        if (next !== domains[r][c]) {
          eliminations += popcount(domains[r][c]) - popcount(next);
          domains[r][c] = next;
          changed = true;
        }
      }
    }

    // Sütunlar
    for (let c = 0; c < n; c++) {
      const perms = getFilteredPermutations(n, clues.top[c], clues.bottom[c]);
      const colAllowed = new Array<number>(n).fill(0);
      let matchCount = 0;

      for (let p = 0; p < perms.length; p++) {
        const perm = perms[p];
        let ok = true;
        for (let r = 0; r < n; r++) {
          if ((domains[r][c] & perm.bits[r]) === 0) {
            ok = false;
            break;
          }
        }
        if (!ok) continue;
        matchCount++;
        for (let r = 0; r < n; r++) colAllowed[r] |= perm.bits[r];
      }

      if (matchCount === 0) {
        return { consistent: false, solved: false, rounds, eliminations };
      }

      for (let r = 0; r < n; r++) {
        const next = domains[r][c] & colAllowed[r];
        if (next === 0) {
          return { consistent: false, solved: false, rounds, eliminations };
        }
        if (next !== domains[r][c]) {
          eliminations += popcount(domains[r][c]) - popcount(next);
          domains[r][c] = next;
          changed = true;
        }
      }
    }
  }

  let solved = true;
  for (let r = 0; r < n; r++) {
    for (let c = 0; c < n; c++) {
      if (popcount(domains[r][c]) !== 1) {
        solved = false;
        break;
      }
    }
    if (!solved) break;
  }

  return { consistent: true, solved, rounds, eliminations };
}

export function createInitialDomains(n: number, prefilled?: readonly (readonly number[])[]): number[][] {
  const full = (1 << n) - 1;
  return Array.from({ length: n }, (_, r) =>
    Array.from({ length: n }, (_, c) => {
      const val = prefilled?.[r]?.[c] ?? 0;
      return val >= 1 && val <= n ? 1 << (val - 1) : full;
    })
  );
}

function cloneDomains(domains: readonly (readonly number[])[]): number[][] {
  return domains.map((row) => row.slice());
}

function domainsToGrid(domains: readonly (readonly number[])[], n: number): number[][] {
  return Array.from({ length: n }, (_, r) =>
    Array.from({ length: n }, (_, c) => bitToValue(domains[r][c]))
  );
}

export interface SolveResult {
  solutions: number[][][];
  branchCount: number;
  maxRounds: number;
  solvedWithoutBranching: boolean;
}

/**
 * Skyscrapers çözücüsü: maxSolutions = 2 olduğunda tek çözüm doğrulaması yapar.
 */
export function solveSkyscrapers(
  clues: Clues,
  size: number,
  maxSolutions = 2,
  prefilled?: readonly (readonly number[])[]
): SolveResult {
  const solutions: number[][][] = [];
  let branchCount = 0;
  let maxRounds = 0;
  let solvedWithoutBranching = false;

  const initial = createInitialDomains(size, prefilled);

  function search(domains: number[][], depth: number) {
    if (solutions.length >= maxSolutions) return;

    const stats = propagateDomains(domains, clues, size);
    if (stats.rounds > maxRounds) maxRounds = stats.rounds;
    if (!stats.consistent) return;

    if (stats.solved) {
      if (depth === 0) solvedWithoutBranching = true;
      solutions.push(domainsToGrid(domains, size));
      return;
    }

    // MRV (en az kalan adaylı hücreyi seç)
    let bestR = -1;
    let bestC = -1;
    let bestCount = size + 1;
    for (let r = 0; r < size; r++) {
      for (let c = 0; c < size; c++) {
        const cnt = popcount(domains[r][c]);
        if (cnt > 1 && cnt < bestCount) {
          bestCount = cnt;
          bestR = r;
          bestC = c;
          if (bestCount === 2) break;
        }
      }
      if (bestCount === 2) break;
    }

    if (bestR === -1) return;

    branchCount++;
    const candidates = maskToValues(domains[bestR][bestC], size);
    for (const v of candidates) {
      if (solutions.length >= maxSolutions) break;
      const nextDomains = cloneDomains(domains);
      nextDomains[bestR][bestC] = 1 << (v - 1);
      search(nextDomains, depth + 1);
    }
  }

  search(initial, 0);
  return { solutions, branchCount, maxRounds, solvedWithoutBranching };
}

export function countSolutions(clues: Clues, size: number, cap = 2): number {
  return solveSkyscrapers(clues, size, cap).solutions.length;
}

export function hasUniqueSolution(clues: Clues, size: number): boolean {
  return countSolutions(clues, size, 2) === 1;
}

/**
 * Zorluğu yalnızca ipucu sayısına göre değil, çıkarım derinliği, doğrudan satır/sütun sayısı,
 * çok adaylı hücre sayısı ve dallanma ihtiyacına göre çok faktörlü değerlendirir.
 */
export function analyzeDifficulty(clues: Clues, size: BoardSize): DifficultyMetrics {
  const maxClues = size * 4;
  const clueCount = countGivenClues(clues);
  const emptyClues = maxClues - clueCount;

  // İlk geçiş: sadece tekil basit ipuçlarından (1, N) doğrudan çıkarılabilen satır/sütunlar
  let directLineCount = 0;
  const dirs: Direction[] = ['top', 'bottom', 'left', 'right'];
  for (const dir of dirs) {
    for (let i = 0; i < size; i++) {
      const v = clues[dir][i];
      if (v === 1 || v === size) directLineCount++;
    }
  }

  // Tek seferlik satır/sütun ön elemesi sonrası kaç hücre hâlâ çok adaylı?
  const afterSinglePass = createInitialDomains(size);
  const perms = getPermutations(size);
  for (let r = 0; r < size; r++) {
    const lc = clues.left[r];
    const rc = clues.right[r];
    if (lc === null && rc === null) continue;
    const allowed = new Array<number>(size).fill(0);
    for (const p of perms) {
      if (lc !== null && p.leftVis !== lc) continue;
      if (rc !== null && p.rightVis !== rc) continue;
      for (let c = 0; c < size; c++) allowed[c] |= p.bits[c];
    }
    for (let c = 0; c < size; c++) afterSinglePass[r][c] &= allowed[c];
  }
  for (let c = 0; c < size; c++) {
    const tc = clues.top[c];
    const bc = clues.bottom[c];
    if (tc === null && bc === null) continue;
    const allowed = new Array<number>(size).fill(0);
    for (const p of perms) {
      if (tc !== null && p.leftVis !== tc) continue;
      if (bc !== null && p.rightVis !== bc) continue;
      for (let r = 0; r < size; r++) allowed[r] |= p.bits[r];
    }
    for (let r = 0; r < size; r++) afterSinglePass[r][c] &= allowed[r];
  }

  let multiCandidateCells = 0;
  for (let r = 0; r < size; r++) {
    for (let c = 0; c < size; c++) {
      if (popcount(afterSinglePass[r][c]) > 1) multiCandidateCells++;
    }
  }

  const solved = solveSkyscrapers(clues, size, 2);
  const chainDepth = solved.maxRounds;
  const branchCount = solved.branchCount;
  const logicSolved = solved.solvedWithoutBranching;

  // Birleşik zorluk puanı
  const emptyRatio = emptyClues / maxClues;
  const multiRatio = multiCandidateCells / (size * size);
  const directRatio = directLineCount / maxClues;
  const score = Math.round(
    emptyRatio * 40 +
      multiRatio * 30 +
      Math.min(chainDepth, 10) * 2.5 +
      Math.min(branchCount, 10) * 5 -
      directRatio * 18
  );

  return {
    clueCount,
    maxClues,
    emptyClues,
    directLineCount,
    multiCandidateCells,
    chainDepth,
    branchCount,
    logicSolved,
    score: Math.max(1, score),
  };
}

export function classifyDifficulty(size: BoardSize, metrics: DifficultyMetrics): DifficultyId {
  if (size === 4) {
    if (metrics.score <= 22 && metrics.logicSolved && metrics.directLineCount >= 4) return 'beginner';
    if (metrics.score <= 36 && metrics.logicSolved) return 'easy';
    if (metrics.score <= 48 && metrics.branchCount <= 1) return 'medium';
    return 'hard';
  }
  if (size === 5) {
    if (metrics.score <= 30 && metrics.logicSolved) return 'easy';
    if (metrics.score <= 44 && metrics.logicSolved) return 'medium';
    if (metrics.score <= 58 && metrics.branchCount <= 2) return 'hard';
    return 'expert';
  }
  // 6x6
  if (metrics.score <= 36 && metrics.logicSolved) return 'medium';
  if (metrics.score <= 52 && metrics.logicSolved) return 'hard';
  if (metrics.score <= 66 && metrics.branchCount <= 3) return 'expert';
  return 'master';
}

export function computeParSeconds(size: BoardSize, difficulty: DifficultyId): number {
  const table: Record<BoardSize, Partial<Record<DifficultyId, number>>> = {
    4: { beginner: 65, easy: 95, medium: 140, hard: 210 },
    5: { easy: 160, medium: 240, hard: 330, expert: 450 },
    6: { medium: 320, hard: 450, expert: 600, master: 780 },
  };
  return table[size][difficulty] ?? 240;
}

/**
 * Mevcut oyuncu tahtasına göre kademeli 4 aşamalı Türkçe ipucu üretir:
 * 1: Genel mantıksal yönlendirme
 * 2: İlgili satır/sütun açıklaması
 * 3: Hedef hücredeki geçerli aday yükseklikler
 * 4: Tek bir hücre için doğru hamle önerisi
 */
export function generateHint(
  grid: readonly (readonly number[])[],
  clues: Clues,
  solution: readonly (readonly number[])[],
  tier: HintTier
): HintResult {
  const n = grid.length;
  const validation = validateGrid(grid, clues);

  // Önce aktif bir çakışma veya kesin yanlış varsa onu bildir
  if (validation.hasErrors) {
    if (validation.conflicts.duplicateCells.size > 0) {
      const firstKey = Array.from(validation.conflicts.duplicateCells)[0];
      const [r, c] = firstKey.split(',').map(Number);
      return {
        tier,
        title: 'Önce tekrarı düzelt',
        message:
          tier === 1
            ? 'Tahtada aynı satır veya sütunda tekrar eden bir bina yüksekliği var.'
            : `${r + 1}. satır veya ${c + 1}. sütunda aynı yükseklik birden fazla kez kullanılmış. Tekrar eden hücrelerden birini temizle.`,
        highlightRow: tier >= 2 ? r : null,
        highlightCol: tier >= 2 ? c : null,
        highlightDirection: null,
        highlightCell: tier >= 3 ? { row: r, col: c } : null,
        candidates: tier >= 3 ? [solution[r][c]] : [],
        suggestedValue: tier >= 4 ? solution[r][c] : null,
        isConflictFix: true,
      };
    }

    const vio = validation.conflicts.clueViolations[0];
    const dirLabel = formatDirectionName(vio.direction);
    const isRow = vio.direction === 'left' || vio.direction === 'right';
    return {
      tier,
      title: 'İpucuyla çelişki var',
      message: `${vio.index + 1}. ${isRow ? 'satırın' : 'sütunun'} ${dirLabel} kenarındaki ${vio.expected} ipucu mevcut dizilimle uyuşmuyor.`,
      highlightRow: isRow ? vio.index : null,
      highlightCol: !isRow ? vio.index : null,
      highlightDirection: vio.direction,
      highlightCell: null,
      candidates: [],
      suggestedValue: null,
      isConflictFix: true,
    };
  }

  // Mevcut tahtadan hâlâ geçerli bir çözüm mümkün mü kontrol et (çok çözümlü/özel senaryolarda yanlış bayrak önler)
  const branchCheck = solveSkyscrapers(clues, n, 1, grid);
  const activeSolution = branchCheck.solutions[0] ?? solution;

  if (branchCheck.solutions.length === 0) {
    for (let r = 0; r < n; r++) {
      for (let c = 0; c < n; c++) {
        if (grid[r][c] !== 0 && grid[r][c] !== solution[r][c]) {
          const lineDir =
            clues.left[r] !== null
              ? 'left'
              : clues.right[r] !== null
              ? 'right'
              : clues.top[c] !== null
              ? 'top'
              : clues.bottom[c] !== null
              ? 'bottom'
              : null;
          return {
            tier,
            title: tier === 1 ? 'İlerleyişte küçük bir sapma var' : 'Bir hücre yeniden değerlendirilmeli',
            message:
              tier === 1
                ? 'Şu ana kadar kural ihlali görünmese de yerleştirdiğin binalardan en az biri tek çözüme götürmüyor.'
                : tier === 2
                ? `${r + 1}. satır ve ${c + 1}. sütun kesişimini kenar ipuçlarıyla birlikte tekrar gözden geçir.`
                : tier === 3
                ? `(${r + 1}. satır, ${c + 1}. sütun) hücresinde ${grid[r][c]} yerine başka bir yükseklik denenmeli.`
                : `(${r + 1}. satır, ${c + 1}. sütun) hücresine ${solution[r][c]} katlı bina yerleştirilmeli.`,
            highlightRow: tier >= 2 ? r : null,
            highlightCol: tier >= 2 ? c : null,
            highlightDirection: tier >= 2 ? lineDir : null,
            highlightCell: tier >= 3 ? { row: r, col: c } : null,
            candidates: tier >= 3 ? [solution[r][c]] : [],
            suggestedValue: tier >= 4 ? solution[r][c] : null,
            isConflictFix: true,
          };
        }
      }
    }
  }

  // Mevcut doğru hamlelerden ilerleyen mantıksal aday analizi
  const domains = createInitialDomains(n, grid);
  const perms = getPermutations(n);

  let targetR = -1;
  let targetC = -1;
  let targetDir: Direction | null = null;
  let targetReason = '';
  let targetCandidates: number[] = [];

  const pickBestDirForCell = (r: number, c: number): Direction | null => {
    if (clues.left[r] !== null) return 'left';
    if (clues.right[r] !== null) return 'right';
    if (clues.top[c] !== null) return 'top';
    if (clues.bottom[c] !== null) return 'bottom';
    return null;
  };

  // 1) Doğrudan '1' veya 'N' ipucundan doldurulmamış hücre ara
  const dirs: Direction[] = ['left', 'right', 'top', 'bottom'];
  for (const dir of dirs) {
    for (let i = 0; i < n; i++) {
      const clue = clues[dir][i];
      if (clue !== 1 && clue !== n) continue;
      const line = getLineInDirection(grid, dir, i);
      if (clue === 1 && line[0] === 0) {
        const pos = lineIndexToRC(dir, i, 0, n);
        const dirCap = formatDirectionName(dir).replace(/^./, (ch) => ch.toLocaleUpperCase('tr-TR'));
        targetR = pos.row;
        targetC = pos.col;
        targetDir = dir;
        targetReason = `${dirCap} kenarda 1 ipucu varsa, o yöndeki ilk hücre mutlaka en yüksek bina (${n}) olmalıdır.`;
        targetCandidates = [n];
        break;
      }
      if (clue === n) {
        const emptyIdx = line.findIndex((v) => v === 0);
        if (emptyIdx !== -1) {
          const pos = lineIndexToRC(dir, i, emptyIdx, n);
          const dirCap = formatDirectionName(dir).replace(/^./, (ch) => ch.toLocaleUpperCase('tr-TR'));
          targetR = pos.row;
          targetC = pos.col;
          targetDir = dir;
          targetReason = `${dirCap} kenarda ${n} ipucu varsa, tüm binalar küçükten büyüğe sıralanmalıdır.`;
          targetCandidates = [emptyIdx + 1];
          break;
        }
      }
    }
    if (targetR !== -1) break;
  }

  // 2) Tek satır permütasyon daraltması
  if (targetR === -1) {
    for (let r = 0; r < n; r++) {
      const lc = clues.left[r];
      const rc = clues.right[r];
      const allowed = new Array<number>(n).fill(0);
      for (const p of perms) {
        if (lc !== null && p.leftVis !== lc) continue;
        if (rc !== null && p.rightVis !== rc) continue;
        let ok = true;
        for (let c = 0; c < n; c++) {
          if ((domains[r][c] & p.bits[c]) === 0) {
            ok = false;
            break;
          }
        }
        if (!ok) continue;
        for (let c = 0; c < n; c++) allowed[c] |= p.bits[c];
      }
      for (let c = 0; c < n; c++) {
        if (grid[r][c] !== 0) continue;
        const nextMask = domains[r][c] & allowed[c];
        if (popcount(nextMask) === 1) {
          targetR = r;
          targetC = c;
          targetDir = lc !== null ? 'left' : rc !== null ? 'right' : pickBestDirForCell(r, c);
          targetCandidates = maskToValues(nextMask, n);
          targetReason = `${r + 1}. satırdaki mevcut binalar ve kenar ipuçları birlikte değerlendirildiğinde bu hücrede tek bir olasılık kalıyor.`;
          break;
        }
      }
      if (targetR !== -1) break;
    }
  }

  // 3) Tek sütun permütasyon daraltması
  if (targetR === -1) {
    for (let c = 0; c < n; c++) {
      const tc = clues.top[c];
      const bc = clues.bottom[c];
      const allowed = new Array<number>(n).fill(0);
      for (const p of perms) {
        if (tc !== null && p.leftVis !== tc) continue;
        if (bc !== null && p.rightVis !== bc) continue;
        let ok = true;
        for (let r = 0; r < n; r++) {
          if ((domains[r][c] & p.bits[r]) === 0) {
            ok = false;
            break;
          }
        }
        if (!ok) continue;
        for (let r = 0; r < n; r++) allowed[r] |= p.bits[r];
      }
      for (let r = 0; r < n; r++) {
        if (grid[r][c] !== 0) continue;
        const nextMask = domains[r][c] & allowed[r];
        if (popcount(nextMask) === 1) {
          targetR = r;
          targetC = c;
          targetDir = tc !== null ? 'top' : bc !== null ? 'bottom' : pickBestDirForCell(r, c);
          targetCandidates = maskToValues(nextMask, n);
          targetReason = `${c + 1}. sütundaki mevcut binalar ve kenar ipuçları birlikte değerlendirildiğinde bu hücrede tek bir olasılık kalıyor.`;
          break;
        }
      }
      if (targetR !== -1) break;
    }
  }

  // 4) Çok turlu yay-tutarlılığı (zincirleme eleme) ile en dar / tek adaylı boş hücreyi bul
  if (targetR === -1) {
    propagateDomains(domains, clues, n);
    let bestCount = n + 1;
    for (let r = 0; r < n; r++) {
      for (let c = 0; c < n; c++) {
        if (grid[r][c] !== 0) continue;
        const cnt = popcount(domains[r][c]);
        if (cnt < bestCount) {
          bestCount = cnt;
          targetR = r;
          targetC = c;
          targetDir = pickBestDirForCell(r, c);
          targetCandidates = maskToValues(domains[r][c], n);
          targetReason =
            cnt === 1
              ? `Satır ve sütun ipuçları birlikte elendiğinde (${r + 1}. satır, ${c + 1}. sütun) hücresinde tek bir olasılık kalıyor.`
              : `${r + 1}. satır ile ${c + 1}. sütunun kesişiminde olasılıkları daraltarak ilerleyebilirsin.`;
        }
      }
    }
  }

  if (targetR === -1) {
    return {
      tier,
      title: 'Tahta tamamlandı',
      message: 'Tüm hücreler doldurulmuş görünüyor.',
      highlightRow: null,
      highlightCol: null,
      highlightDirection: null,
      highlightCell: null,
      candidates: [],
      suggestedValue: null,
      isConflictFix: false,
    };
  }

  const solVal = activeSolution[targetR][targetC];
  if (targetCandidates.length === 0) targetCandidates = [solVal];

  const isRowDir = targetDir === 'left' || targetDir === 'right';
  const isColDir = targetDir === 'top' || targetDir === 'bottom';

  if (tier === 1) {
    const activeClueVal = targetDir ? clues[targetDir][isColDir ? targetC : targetR] : null;
    return {
      tier: 1,
      title: '1. Aşama · Genel Yönlendirme',
      message:
        activeClueVal === 1 || activeClueVal === n
          ? `Kenarlardaki 1 ve ${n} ipuçları doğrudan yerleşim sağlar. Önce bu uç ipuçlarına bak.`
          : 'Satır ve sütundaki eksik sayıları kenar ipuçlarıyla birlikte eleyerek tek olasılık kalan hücreyi ara.',
      highlightRow: null,
      highlightCol: null,
      highlightDirection: null,
      highlightCell: null,
      candidates: [],
      suggestedValue: null,
      isConflictFix: false,
    };
  }

  if (tier === 2) {
    return {
      tier: 2,
      title: '2. Aşama · İlgili Doğrultu',
      message: targetReason,
      highlightRow: isColDir ? null : targetR,
      highlightCol: isRowDir ? null : targetC,
      highlightDirection: targetDir,
      highlightCell: null,
      candidates: [],
      suggestedValue: null,
      isConflictFix: false,
    };
  }

  if (tier === 3) {
    return {
      tier: 3,
      title: '3. Aşama · Hücre Olasılıkları',
      message: `(${targetR + 1}. satır, ${targetC + 1}. sütun) için olası yükseklikler: ${targetCandidates.join(', ')}. ${targetReason}`,
      highlightRow: targetR,
      highlightCol: targetC,
      highlightDirection: targetDir,
      highlightCell: { row: targetR, col: targetC },
      candidates: targetCandidates,
      suggestedValue: null,
      isConflictFix: false,
    };
  }

  return {
    tier: 4,
    title: '4. Aşama · Önerilen Hamle',
    message: `(${targetR + 1}. satır, ${targetC + 1}. sütun) hücresine ${solVal} katlı bina gelmeli. ${targetReason}`,
    highlightRow: targetR,
    highlightCol: targetC,
    highlightDirection: targetDir,
    highlightCell: { row: targetR, col: targetC },
    candidates: [solVal],
    suggestedValue: solVal,
    isConflictFix: false,
  };
}

function lineIndexToRC(
  dir: Direction,
  lineIdx: number,
  pos: number,
  n: number
): { row: number; col: number } {
  if (dir === 'left') return { row: lineIdx, col: pos };
  if (dir === 'right') return { row: lineIdx, col: n - 1 - pos };
  if (dir === 'top') return { row: pos, col: lineIdx };
  return { row: n - 1 - pos, col: lineIdx };
}
