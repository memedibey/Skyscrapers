import { generatePuzzle } from './generator';
import { getCanonicalSignature, isValidBoardSize } from './rules';
import {
  analyzeDifficulty,
  classifyDifficulty,
  computeParSeconds,
  solveSkyscrapers,
} from './solver';
import {
  type BoardSize,
  type Clues,
  DIFFICULTIES_BY_SIZE,
  DIFFICULTY_LABELS,
  type DifficultyId,
  type PuzzleDefinition,
} from './types';

const tierCache = new Map<string, PuzzleDefinition[]>();
const usedGlobalSignatures = new Set<string>();
let cachedCatalog: PuzzleDefinition[] | null = null;

export const PUZZLES_PER_TIER = 10;
export const PUZZLES_PER_SIZE = PUZZLES_PER_TIER * 4;
export const TOTAL_CATALOG_COUNT = PUZZLES_PER_SIZE * 3;

const TIER_NAMES: Record<DifficultyId, string[]> = {
  beginner: [
    'İlk Ufuk', 'Açık Avlu', 'Sıralı Kuleler', 'Sakin Sokak', 'Doğu Cephesi',
    'Alçak Teras', 'Taş Köşe', 'Güneşli Blok', 'Yalın Hat', 'Sabah Meydanı',
  ],
  easy: [
    'Sabah Çizgisi', 'Dengeli Blok', 'Köşe Bakışı', 'İkili Siluet', 'Yatay Eksen',
    'Orta Avlu', 'Kuzey Kanadı', 'Pencere Dizisi', 'Aydınlık Koridor', 'Hafif Kademe',
  ],
  medium: [
    'Çapraz Gölge', 'İç Avlu', 'Şehir Eşiği', 'Kemer Altı', 'Yüksek Sokak',
    'Gölge Hattı', 'Simetri Aksı', 'İkiz Kuleler', 'Köşe Kesişimi', 'Akşam Silueti',
  ],
  hard: [
    'Dar Perspektif', 'Gizli Katlar', 'Derin Eksen', 'Yüksek Duvar', 'Sıkışık Vadi',
    'Saklı Kule', 'Ters Bakış', 'Keskin Açı', 'Kademeli Gölge', 'Zorlu Düğüm',
  ],
  expert: [
    'Sessiz Siluet', 'Keskin Hat', 'Büyük Kesişim', 'Yalıtılmış Aks', 'İnce Denge',
    'Soğuk Cephe', 'Kör Koridor', 'Uzak Çizgi', 'Yalnız Zirve', 'Usta Eşiği',
  ],
  master: [
    'Büyük Metropol', 'Usta Perspektif', 'Karanlık Ufuk', 'Kule Labirenti', 'Çelik Kesişim',
    'Sonsuz Siluet', 'Gece Ekseni', 'Altın Oran', 'Yüksek Şato', 'Başyapıt Hat',
  ],
};

function makeSeed(size: BoardSize, diffIdx: number, slot: number): number {
  return (size * 100003 + diffIdx * 7919 + slot * 1237 + 4242) >>> 0;
}

function buildTier(size: BoardSize, difficulty: DifficultyId): PuzzleDefinition[] {
  const key = `${size}-${difficulty}`;
  const hit = tierCache.get(key);
  if (hit) return hit;

  const diffs = DIFFICULTIES_BY_SIZE[size];
  const dIdx = Math.max(0, diffs.indexOf(difficulty));
  const names = TIER_NAMES[difficulty];
  const tierList: PuzzleDefinition[] = [];

  for (let i = 0; i < PUZZLES_PER_TIER; i++) {
    const baseSeed = makeSeed(size, dIdx, i);
    const id = `cat-${size}x${size}-${difficulty}-${i + 1}`;
    const label = names[i % names.length];

    let chosen: PuzzleDefinition | null = null;
    for (let subTry = 0; subTry < 16; subTry++) {
      const candidate = generatePuzzle({
        size,
        difficulty,
        seed: (baseSeed + subTry * 7919) >>> 0,
        excludedSignatures: usedGlobalSignatures,
        maxAttempts: size === 6 ? 32 : 30,
        id,
        title: `${label} #${i + 1}`,
      });
      const actual = classifyDifficulty(size, candidate.metrics);
      const hasRemovedClues = candidate.metrics.clueCount < candidate.metrics.maxClues;
      if (!chosen || (actual === difficulty && hasRemovedClues)) {
        chosen = candidate;
      }
      if (actual === difficulty && hasRemovedClues) {
        break;
      }
    }

    const finalPuzzle = chosen!;
    usedGlobalSignatures.add(finalPuzzle.signature);
    tierList.push({
      ...finalPuzzle,
      source: 'catalog',
      title: label,
      id,
    });
  }

  tierCache.set(key, tierList);
  return tierList;
}

/**
 * 4×4, 5×5 ve 6×6 için tüm 12 zorluk kademesinde toplam 120 doğrulanmış,
 * tek çözümlü ve benzersiz bulmaca koleksiyonunu deterministik olarak üretir.
 */
export function getCatalogPuzzles(): PuzzleDefinition[] {
  if (cachedCatalog) return cachedCatalog;

  const list: PuzzleDefinition[] = [];
  const sizes: BoardSize[] = [4, 5, 6];
  for (const size of sizes) {
    for (const difficulty of DIFFICULTIES_BY_SIZE[size]) {
      list.push(...buildTier(size, difficulty));
    }
  }
  cachedCatalog = list;
  return cachedCatalog;
}

export function getCatalogByFilter(size: BoardSize, difficulty: DifficultyId): PuzzleDefinition[] {
  return buildTier(size, difficulty);
}

export function getDefaultPuzzle(): PuzzleDefinition {
  return getCatalogByFilter(4, 'beginner')[0];
}

export function getNextCatalogPuzzle(currentId: string): PuzzleDefinition | null {
  const match = /^cat-(\d)x\d-([a-z]+)-(\d+)$/.exec(currentId);
  if (match) {
    const size = Number(match[1]) as BoardSize;
    const diff = match[2] as DifficultyId;
    const num = Number(match[3]);
    if (isValidBoardSize(size) && DIFFICULTIES_BY_SIZE[size].includes(diff)) {
      if (num < PUZZLES_PER_TIER) {
        const tier = getCatalogByFilter(size, diff);
        return tier[num] ?? null;
      }
      const sizes: BoardSize[] = [4, 5, 6];
      const flatTiers: { size: BoardSize; diff: DifficultyId }[] = [];
      for (const s of sizes) {
        for (const d of DIFFICULTIES_BY_SIZE[s]) {
          flatTiers.push({ size: s, diff: d });
        }
      }
      const tIdx = flatTiers.findIndex((t) => t.size === size && t.diff === diff);
      if (tIdx !== -1 && tIdx + 1 < flatTiers.length) {
        const nextTier = flatTiers[tIdx + 1];
        return getCatalogByFilter(nextTier.size, nextTier.diff)[0] ?? null;
      }
      return null;
    }
  }

  const all = getCatalogPuzzles();
  const idx = all.findIndex((p) => p.id === currentId);
  if (idx === -1 || idx + 1 >= all.length) return null;
  return all[idx + 1];
}

/**
 * Elle hazırlanmış veya dışarıdan aktarılan özel bir bulmacayı doğrular.
 * Geçersiz biçim, çözümsüz veya birden fazla çözümü olan bulmacalar reddedilir.
 */
export function parseAndValidateCustomPuzzle(
  rawJson: string
): { ok: true; puzzle: PuzzleDefinition } | { ok: false; error: string } {
  let data: unknown;
  try {
    data = JSON.parse(rawJson);
  } catch {
    return { ok: false, error: 'Geçerli bir JSON metni girin.' };
  }

  if (!data || typeof data !== 'object') {
    return { ok: false, error: 'Bulmaca verisi bir nesne olmalıdır.' };
  }

  const obj = data as {
    title?: unknown;
    size?: unknown;
    clues?: Partial<Clues>;
  };

  const size = Number(obj.size);
  if (!isValidBoardSize(size)) {
    return { ok: false, error: 'Tahta boyutu 4, 5 veya 6 olmalıdır.' };
  }

  if (!obj.clues || typeof obj.clues !== 'object') {
    return { ok: false, error: 'clues alanında top, bottom, left ve right dizileri bulunmalıdır.' };
  }

  const normalizeSide = (side: unknown, label: string): (number | null)[] | string => {
    if (!Array.isArray(side) || side.length !== size) {
      return `${label} kenarı tam olarak ${size} eleman içermelidir.`;
    }
    const out: (number | null)[] = [];
    for (const item of side) {
      if (item === null || item === '' || item === 0 || item === undefined) {
        out.push(null);
      } else if (typeof item === 'number' && Number.isInteger(item) && item >= 1 && item <= size) {
        out.push(item);
      } else {
        return `${label} kenarındaki değerler 1–${size} aralığında veya null olmalıdır.`;
      }
    }
    return out;
  };

  const top = normalizeSide(obj.clues.top, 'Üst');
  if (typeof top === 'string') return { ok: false, error: top };
  const bottom = normalizeSide(obj.clues.bottom, 'Alt');
  if (typeof bottom === 'string') return { ok: false, error: bottom };
  const left = normalizeSide(obj.clues.left, 'Sol');
  if (typeof left === 'string') return { ok: false, error: left };
  const right = normalizeSide(obj.clues.right, 'Sağ');
  if (typeof right === 'string') return { ok: false, error: right };

  const clues: Clues = { top, bottom, left, right };
  const solved = solveSkyscrapers(clues, size, 2);

  if (solved.solutions.length === 0) {
    return { ok: false, error: 'Bu ipuçlarıyla geçerli bir çözüm bulunamadı.' };
  }
  if (solved.solutions.length > 1) {
    return {
      ok: false,
      error: 'Bu bulmacanın birden fazla çözümü var. Tek çözüm şartını karşılamıyor.',
    };
  }

  const metrics = analyzeDifficulty(clues, size);
  const difficulty = classifyDifficulty(size, metrics);
  const title =
    typeof obj.title === 'string' && obj.title.trim().length > 0
      ? obj.title.trim().slice(0, 48)
      : `Özel ${size}×${size} (${DIFFICULTY_LABELS[difficulty]})`;

  const signature = getCanonicalSignature(size, clues);
  return {
    ok: true,
    puzzle: {
      id: `custom-${Date.now()}-${Math.floor(Math.random() * 1000)}`,
      title,
      size,
      difficulty,
      source: 'custom',
      clues,
      solution: solved.solutions[0],
      parSeconds: computeParSeconds(size, difficulty),
      signature,
      metrics,
    },
  };
}
