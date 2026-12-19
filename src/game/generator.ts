import { mulberry32 } from '../core/themes';
import { computeAllClues, getCanonicalSignature } from './rules';
import {
  analyzeDifficulty,
  classifyDifficulty,
  computeParSeconds,
  hasUniqueSolution,
} from './solver';
import {
  type BoardSize,
  type Clues,
  type DifficultyId,
  type Direction,
  type PuzzleDefinition,
} from './types';

function shuffle<T>(arr: T[], rand: () => number): T[] {
  const out = arr.slice();
  for (let i = out.length - 1; i > 0; i--) {
    const j = Math.floor(rand() * (i + 1));
    const tmp = out[i];
    out[i] = out[j];
    out[j] = tmp;
  }
  return out;
}

/**
 * Verilen boyutta geçerli rastgele bir Latin karesi (çözüm tahtası) üretir.
 */
export function generateLatinSquare(size: BoardSize, rand: () => number): number[][] {
  const grid: number[][] = Array.from({ length: size }, () => Array<number>(size).fill(0));
  const rowUsed = new Array<number>(size).fill(0);
  const colUsed = new Array<number>(size).fill(0);
  const baseDigits = Array.from({ length: size }, (_, i) => i + 1);

  function fill(pos: number): boolean {
    if (pos === size * size) return true;
    const r = Math.floor(pos / size);
    const c = pos % size;
    const candidates = shuffle(baseDigits, rand);
    for (const v of candidates) {
      const bit = 1 << (v - 1);
      if ((rowUsed[r] & bit) !== 0 || (colUsed[c] & bit) !== 0) continue;
      grid[r][c] = v;
      rowUsed[r] |= bit;
      colUsed[c] |= bit;
      if (fill(pos + 1)) return true;
      grid[r][c] = 0;
      rowUsed[r] &= ~bit;
      colUsed[c] &= ~bit;
    }
    return false;
  }

  fill(0);
  return grid;
}

function cloneClues(clues: Clues): Clues {
  return {
    top: clues.top.slice(),
    bottom: clues.bottom.slice(),
    left: clues.left.slice(),
    right: clues.right.slice(),
  };
}

function targetEmptyRatioRange(size: BoardSize, difficulty: DifficultyId): [number, number] {
  if (size === 4) {
    if (difficulty === 'beginner') return [0.06, 0.25];
    if (difficulty === 'easy') return [0.22, 0.44];
    if (difficulty === 'medium') return [0.35, 0.56];
    return [0.45, 0.72];
  }
  if (size === 5) {
    if (difficulty === 'easy') return [0.1, 0.3];
    if (difficulty === 'medium') return [0.25, 0.46];
    if (difficulty === 'hard') return [0.38, 0.6];
    return [0.5, 0.72];
  }
  // 6x6
  if (difficulty === 'medium') return [0.1, 0.28];
  if (difficulty === 'hard') return [0.25, 0.46];
  if (difficulty === 'expert') return [0.38, 0.58];
  return [0.48, 0.7];
}

export interface GenerateOptions {
  size: BoardSize;
  difficulty: DifficultyId;
  seed?: number;
  excludedSignatures?: Set<string>;
  maxAttempts?: number;
  id?: string;
  title?: string;
}

/**
 * Tek çözüm garantili, çok faktörlü zorluk hedefli ve tekrar korumalı bulmaca üretir.
 */
export function generatePuzzle(options: GenerateOptions): PuzzleDefinition {
  const {
    size,
    difficulty,
    seed = Math.floor(Math.random() * 2_000_000_000),
    excludedSignatures = new Set<string>(),
    maxAttempts = size === 6 ? 28 : 40,
  } = options;

  const rand = mulberry32(seed);
  const maxClues = size * 4;
  const [minEmptyRatio, maxEmptyRatio] = targetEmptyRatioRange(size, difficulty);
  const targetEmptyMin = Math.floor(maxClues * minEmptyRatio);
  const targetEmptyMax = Math.ceil(maxClues * maxEmptyRatio);
  const isHarder =
    difficulty === 'hard' || difficulty === 'expert' || difficulty === 'master';

  let bestCandidate: PuzzleDefinition | null = null;
  let bestDistance = Number.POSITIVE_INFINITY;

  const dirs: Direction[] = ['top', 'bottom', 'left', 'right'];

  for (let attempt = 0; attempt < maxAttempts; attempt++) {
    const solution = generateLatinSquare(size, rand);
    const clues = cloneClues(computeAllClues(solution));

    // Özellikle 6×6'da bazı tam dolu ipucu setleri bile birden fazla çözüme izin verebilir;
    // ipucu azaltmaya geçmeden önce başlangıç tahtasının kesin tek çözümlü olduğunu doğrula.
    if (!hasUniqueSolution(clues, size)) continue;

    // Zorluk hedefine göre hangi ipuçlarının önce kaldırılacağını belirle
    const slots: { dir: Direction; index: number; weight: number }[] = [];
    for (const dir of dirs) {
      for (let i = 0; i < size; i++) {
        const val = clues[dir][i] ?? 0;
        let w = rand();
        if (isHarder && (val === 1 || val === size)) {
          // Zor bulmacalarda doğrudan 1/N ipuçlarını önce kaldırmaya çalış
          w += 1.25;
        } else if (!isHarder && (val === 1 || val === size)) {
          // Başlangıç/Kolay bulmacalarda öğretici 1/N ipuçlarını koru
          w -= 0.75;
        }
        slots.push({ dir, index: i, weight: w });
      }
    }
    slots.sort((a, b) => b.weight - a.weight);

    const desiredEmpty =
      targetEmptyMin + Math.floor(rand() * (Math.max(1, targetEmptyMax - targetEmptyMin + 1)));
    let removed = 0;

    for (const slot of slots) {
      if (removed >= desiredEmpty) break;
      const prev = clues[slot.dir][slot.index];
      if (prev === null) continue;
      clues[slot.dir][slot.index] = null;
      if (hasUniqueSolution(clues, size)) {
        removed++;
      } else {
        clues[slot.dir][slot.index] = prev;
      }
    }

    const signature = getCanonicalSignature(size, clues);
    if (excludedSignatures.has(signature)) continue;

    // Son güvenlik kapısı: tam olarak 1 çözüm doğrulaması
    if (!hasUniqueSolution(clues, size)) continue;

    const metrics = analyzeDifficulty(clues, size);
    const actualDifficulty = classifyDifficulty(size, metrics);

    const candidate: PuzzleDefinition = {
      id: options.id ?? `gen-${size}x${size}-${difficulty}-${seed}-${attempt}`,
      title: options.title ?? `${size}×${size} · Üretilmiş Bulmaca`,
      size,
      difficulty,
      source: 'generated',
      clues,
      solution,
      parSeconds: computeParSeconds(size, difficulty),
      signature,
      metrics,
    };

    if (actualDifficulty === difficulty) {
      return candidate;
    }

    // Tam eşleşmezse hedef boşluk ve zorluğa en yakın geçerli tek çözümlü adayı sakla
    const midEmpty = (targetEmptyMin + targetEmptyMax) / 2;
    const dist =
      Math.abs(metrics.emptyClues - midEmpty) * 2 +
      (metrics.logicSolved === (difficulty !== 'master' && difficulty !== 'expert') ? 0 : 12);

    if (dist < bestDistance) {
      bestDistance = dist;
      bestCandidate = candidate;
    }
  }

  if (bestCandidate) return bestCandidate;

  // Garantili tek çözümlü yedek üretim: kesinlikle hasUniqueSolution === true olan ilk tahtayı bul
  for (let tries = 0; tries < 200; tries++) {
    const fallbackSol = generateLatinSquare(size, rand);
    const fallbackClues = computeAllClues(fallbackSol);
    const fallbackSig = getCanonicalSignature(size, fallbackClues);
    if (excludedSignatures.has(fallbackSig)) continue;
    if (!hasUniqueSolution(fallbackClues, size)) continue;
    const fallbackMetrics = analyzeDifficulty(fallbackClues, size);
    return {
      id: options.id ?? `gen-${size}x${size}-${difficulty}-${seed}-fb-${tries}`,
      title: options.title ?? `${size}×${size} · Üretilmiş Bulmaca`,
      size,
      difficulty,
      source: 'generated',
      clues: fallbackClues,
      solution: fallbackSol,
      parSeconds: computeParSeconds(size, difficulty),
      signature: fallbackSig,
      metrics: fallbackMetrics,
    };
  }

  // Pratikte ulaşılamayan en son deterministik tek çözümlü 1-bazlı kanonik Latin karesi
  const canonicalSol = Array.from({ length: size }, (_, r) =>
    Array.from({ length: size }, (_, c) => ((r + c) % size) + 1)
  );
  const canonicalClues = computeAllClues(canonicalSol);
  const canonicalSig = getCanonicalSignature(size, canonicalClues);
  const canonicalMetrics = analyzeDifficulty(canonicalClues, size);

  return {
    id: options.id ?? `gen-${size}x${size}-${difficulty}-${seed}-canon`,
    title: options.title ?? `${size}×${size} · Üretilmiş Bulmaca`,
    size,
    difficulty,
    source: 'generated',
    clues: canonicalClues,
    solution: canonicalSol,
    parSeconds: computeParSeconds(size, difficulty),
    signature: canonicalSig,
    metrics: canonicalMetrics,
  };
}
