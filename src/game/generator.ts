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

const DIFFICULTY_RANK: Record<DifficultyId, number> = {
  beginner: 0,
  easy: 1,
  medium: 2,
  hard: 3,
  expert: 4,
  master: 5,
};

function targetEmptyRatioRange(size: BoardSize, difficulty: DifficultyId): [number, number] {
  if (size === 4) {
    if (difficulty === 'beginner') return [0.125, 0.28];
    if (difficulty === 'easy') return [0.22, 0.44];
    if (difficulty === 'medium') return [0.35, 0.56];
    return [0.48, 0.75];
  }
  if (size === 5) {
    if (difficulty === 'easy') return [0.1, 0.25];
    if (difficulty === 'medium') return [0.24, 0.42];
    if (difficulty === 'hard') return [0.36, 0.56];
    return [0.5, 0.72];
  }
  // 6x6
  if (difficulty === 'medium') return [0.12, 0.3];
  if (difficulty === 'hard') return [0.22, 0.44];
  if (difficulty === 'expert') return [0.36, 0.58];
  return [0.48, 0.72];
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
    maxAttempts = size === 6 ? 48 : 42,
  } = options;

  const rand = mulberry32(seed);
  const maxClues = size * 4;
  const [minEmptyRatio, maxEmptyRatio] = targetEmptyRatioRange(size, difficulty);
  const minEmptyFloor = size === 4 ? (difficulty === 'beginner' ? 1 : 3) : 2;
  const targetEmptyMin = Math.max(minEmptyFloor, Math.floor(maxClues * minEmptyRatio));
  const targetEmptyMax = Math.max(targetEmptyMin, Math.ceil(maxClues * maxEmptyRatio));
  const targetRank = DIFFICULTY_RANK[difficulty];
  const isHarder =
    difficulty === 'hard' || difficulty === 'expert' || difficulty === 'master';

  let bestCandidate: PuzzleDefinition | null = null;
  let bestScorePenalty = Number.POSITIVE_INFINITY;

  const dirs: Direction[] = ['top', 'bottom', 'left', 'right'];

  for (let attempt = 0; attempt < maxAttempts; attempt++) {
    const solution = generateLatinSquare(size, rand);
    const baseClues = computeAllClues(solution);

    // Özellikle 6×6'da bazı tam dolu ipucu setleri bile birden fazla çözüme izin verebilir;
    // ipucu azaltmaya geçmeden önce başlangıç tahtasının kesin tek çözümlü olduğunu doğrula.
    if (!hasUniqueSolution(baseClues, size)) continue;

    // Aynı geçerli Latin karesi üzerinde 2 farklı kaldırma sırası deneyerek hedef zorluğu yakala
    const passes = size >= 5 ? 2 : 1;
    for (let pass = 0; pass < passes; pass++) {
      const clues = cloneClues(baseClues);
      const slots: { dir: Direction; index: number; weight: number }[] = [];
      for (const dir of dirs) {
        for (let i = 0; i < size; i++) {
          const val = clues[dir][i] ?? 0;
          let w = rand();
          if (isHarder && (val === 1 || val === size)) {
            w += 1.25;
          } else if (!isHarder && (val === 1 || val === size)) {
            w -= 0.75;
          }
          slots.push({ dir, index: i, weight: w });
        }
      }
      slots.sort((a, b) => b.weight - a.weight);

      const desiredEmpty =
        targetEmptyMin +
        Math.floor(rand() * Math.max(1, targetEmptyMax - targetEmptyMin + 1));
      const hardCap = Math.min(maxClues - 2, Math.max(targetEmptyMax + 4, desiredEmpty + 3));

      let removed = 0;
      let exactHit: PuzzleDefinition | null = null;

      for (const slot of slots) {
        if (removed >= hardCap && exactHit) break;
        const prev = clues[slot.dir][slot.index];
        if (prev === null) continue;
        clues[slot.dir][slot.index] = null;
        if (!hasUniqueSolution(clues, size)) {
          clues[slot.dir][slot.index] = prev;
          continue;
        }
        removed++;

        if (removed < minEmptyFloor) continue;

        const signature = getCanonicalSignature(size, clues);
        if (excludedSignatures.has(signature)) continue;

        const metrics = analyzeDifficulty(clues, size);
        const actualDifficulty = classifyDifficulty(size, metrics);
        const actualRank = DIFFICULTY_RANK[actualDifficulty];

        const candidate: PuzzleDefinition = {
          id: options.id ?? `gen-${size}x${size}-${difficulty}-${seed}-${attempt}`,
          title: options.title ?? `${size}×${size} · Üretilmiş Bulmaca`,
          size,
          difficulty,
          source: 'generated',
          clues: cloneClues(clues),
          solution,
          parSeconds: computeParSeconds(size, difficulty),
          signature,
          metrics,
        };

        if (actualDifficulty === difficulty) {
          exactHit = candidate;
          if (removed >= desiredEmpty) {
            return exactHit;
          }
        } else if (actualRank > targetRank) {
          if (exactHit) return exactHit;
          // Hedef zorluğu aştıysak önceki/en yakın adayı kaydet ve bu geçişi durdur
          const rankDiff = actualRank - targetRank;
          const penalty = rankDiff * 40 + Math.abs(metrics.emptyClues - desiredEmpty);
          if (penalty < bestScorePenalty) {
            bestScorePenalty = penalty;
            bestCandidate = candidate;
          }
          break;
        } else {
          const rankDiff = targetRank - actualRank;
          const penalty = rankDiff * 40 + Math.abs(metrics.emptyClues - desiredEmpty);
          if (penalty < bestScorePenalty) {
            bestScorePenalty = penalty;
            bestCandidate = candidate;
          }
        }
      }

      if (exactHit) return exactHit;
    }
  }

  if (bestCandidate) return bestCandidate;

  // Garantili tek çözümlü yedek üretim: mümkün olduğunca ipucu kaldırarak tek çözümlü bulmaca döndür
  for (let tries = 0; tries < 240; tries++) {
    const fallbackSol = generateLatinSquare(size, rand);
    const fallbackClues = cloneClues(computeAllClues(fallbackSol));
    if (!hasUniqueSolution(fallbackClues, size)) continue;

    const slots: { dir: Direction; index: number; weight: number }[] = [];
    for (const dir of dirs) {
      for (let i = 0; i < size; i++) {
        slots.push({ dir, index: i, weight: rand() });
      }
    }
    slots.sort((a, b) => b.weight - a.weight);

    let removed = 0;
    for (const slot of slots) {
      if (removed >= targetEmptyMax) break;
      const prev = fallbackClues[slot.dir][slot.index];
      fallbackClues[slot.dir][slot.index] = null;
      if (hasUniqueSolution(fallbackClues, size)) {
        removed++;
      } else {
        fallbackClues[slot.dir][slot.index] = prev;
      }
    }

    const fallbackSig = getCanonicalSignature(size, fallbackClues);
    if (excludedSignatures.has(fallbackSig)) continue;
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
