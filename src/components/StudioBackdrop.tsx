import React, { useId } from 'react';
import type { StudioThemeId, StudioThemeTokens } from '../core/themes';

export interface HeritageCultureMeta {
  region: string;
  culture: string;
  motif: string;
  shortLabel: string;
}

export const HERITAGE_META: Record<StudioThemeId, HeritageCultureMeta> = {
  walnut: {
    region: 'Amerika (ABD)',
    culture: 'Art-Deco Yelpazesi',
    motif: 'Chrysler kademeli kemerleri ve ışınsal gökdelen tacı',
    shortLabel: 'ABD Art-Deco',
  },
  olive: {
    region: 'Güney Amerika (Peru)',
    culture: 'İnka Chakana',
    motif: 'And basamaklı haçı ve kutsal teras geometrisi',
    shortLabel: 'Peru İnka',
  },
  pomegranate: {
    region: 'Avrupa (İspanya)',
    culture: 'Alhambra Kemeri',
    motif: 'Endülüs at nalı kemeri ve Nazarî yıldız rozeti',
    shortLabel: 'İspanya Alhambra',
  },
  carrara: {
    region: 'Avrupa (İtalya)',
    culture: 'Mermer & Pietra Dura',
    motif: 'Carrara akışkan damarları ve Floransa kakma elması',
    shortLabel: 'İtalya Mermer',
  },
  birch: {
    region: 'Kuzey Avrupa (İskandinav)',
    culture: 'Çiçekli Geometri',
    motif: 'Selburose sekiz yapraklı Nordic gül ve dokuma kafes',
    shortLabel: 'İskandinav Çiçek',
  },
  cedar: {
    region: 'Afrika (Gana & Mali)',
    culture: 'Kente / Bogolan',
    motif: 'Dokuma ritim kuşakları, zikzaklar ve kalkan motifleri',
    shortLabel: 'Afrika Kente',
  },
  night: {
    region: 'Ortadoğu & Fas',
    culture: 'Zellige Yıldızı',
    motif: 'Sekiz köşeli geçmeli yıldız ve pirinç merkez rozeti',
    shortLabel: 'Fas Zellige',
  },
  velvet: {
    region: 'Doğu Avrupa (Rusya)',
    culture: 'Fabergé Madalyonu',
    motif: 'Slav çiçek yıldızlı oval madalyon ve ince kurdele ağı',
    shortLabel: 'Rusya Fabergé',
  },
  obsidian: {
    region: 'Asya (Çin)',
    culture: 'Huiwen Kafesi',
    motif: 'Klasik pencere meander kafesi ve denge sekizgeni',
    shortLabel: 'Çin Huiwen',
  },
  slate: {
    region: 'Asya (Japonya)',
    culture: 'Seigaiha Dalgası',
    motif: 'Katmanlı okyanus dalga yayları ve Kumiko işçiliği',
    shortLabel: 'Japon Seigaiha',
  },
  sapphire: {
    region: 'Avrupa / Asya (Türkiye)',
    culture: 'İznik Çini',
    motif: 'Osmanlı lalesi, Rumi yaprakları ve kobalt kartuş',
    shortLabel: 'Türkiye İznik',
  },
};

interface StudioBackdropProps {
  theme: StudioThemeTokens;
  /** Ana sayfada LED arkadan aydınlatma daha zengin; oyun içinde kenarlarda zarifçe parlar */
  variant?: 'showcase' | 'play';
}

/**
 * Stüdyo Arka Plan Dokusu — 6 Kıta, 11 Dünya Kültürü + Arkadan LED Işık Yıkaması
 * - Çift katmanlı mimari etki:
 *   1) Arkadan vuran yumuşak LED duvar ışığı (duvar nişi & köşe parıltısı)
 *   2) Oyma/çizgi motif katmanı — ışık motiflerin içinden süzülüyormuş gibi görünür
 * - Saf vektör <pattern>, sıfır ağ isteği, sıfır animasyon yükü.
 */
function renderHeritageTile(
  themeId: StudioThemeId,
  stroke: string,
  accent: string,
  softFill: string,
  accentFill: string,
  swScale = 1
) {
  const sw = (v: number) => +(v * swScale).toFixed(2);
  switch (themeId) {
    // 1. Türkiye — İznik Çini (Lale, Rumi & Kobalt Kartuş)
    case 'sapphire':
      return (
        <pattern id="__PAT__" width="112" height="112" patternUnits="userSpaceOnUse">
          <path d="M56 6 L106 56 L56 106 L6 56 Z" fill={softFill} stroke={stroke} strokeWidth={sw(1.3)} />
          <path d="M56 18 L94 56 L56 94 L18 56 Z" fill="none" stroke={accent} strokeWidth={sw(0.95)} strokeDasharray="3 3" />
          <path d="M56 40 C48 29 50 16 56 11 C62 16 64 29 56 40 Z" fill={accentFill} stroke={stroke} strokeWidth={sw(1.25)} />
          <path d="M56 40 C50 30 45 23 38 20 C42 29 48 35 56 40 Z" fill={accentFill} stroke={accent} strokeWidth={sw(1.05)} />
          <path d="M56 40 C62 30 67 23 74 20 C70 29 64 35 56 40 Z" fill={accentFill} stroke={accent} strokeWidth={sw(1.05)} />
          <path d="M56 72 C48 83 50 96 56 101 C62 96 64 83 56 72 Z" fill={accentFill} stroke={stroke} strokeWidth={sw(1.25)} />
          <path d="M56 72 C50 82 45 89 38 92 C42 83 48 77 56 72 Z" fill="none" stroke={accent} strokeWidth={sw(1.0)} />
          <path d="M56 72 C62 82 67 89 74 92 C70 83 64 77 56 72 Z" fill="none" stroke={accent} strokeWidth={sw(1.0)} />
          <path d="M40 56 C29 48 16 50 11 56 C16 62 29 64 40 56 Z" fill={accentFill} stroke={stroke} strokeWidth={sw(1.2)} />
          <path d="M72 56 C83 48 96 50 101 56 C96 62 83 64 72 56 Z" fill={accentFill} stroke={stroke} strokeWidth={sw(1.2)} />
          <circle cx="56" cy="56" r="12" fill={softFill} stroke={accent} strokeWidth={sw(1.2)} />
          <circle cx="56" cy="56" r="4.5" fill={accent} fillOpacity="0.72" />
          <circle cx="0" cy="0" r="8" fill={accentFill} stroke={stroke} strokeWidth={sw(1.05)} />
          <circle cx="112" cy="0" r="8" fill={accentFill} stroke={stroke} strokeWidth={sw(1.05)} />
          <circle cx="0" cy="112" r="8" fill={accentFill} stroke={stroke} strokeWidth={sw(1.05)} />
          <circle cx="112" cy="112" r="8" fill={accentFill} stroke={stroke} strokeWidth={sw(1.05)} />
        </pattern>
      );

    // 2. Amerika (ABD) — New York Chrysler / Art-Deco Yelpazesi
    case 'walnut':
      return (
        <pattern id="__PAT__" width="112" height="112" patternUnits="userSpaceOnUse">
          <path d="M8 112 A48 48 0 0 1 104 112 Z" fill={softFill} stroke={stroke} strokeWidth={sw(1.25)} />
          <path d="M20 112 A36 36 0 0 1 92 112 Z" fill={accentFill} stroke={accent} strokeWidth={sw(1.15)} />
          <path d="M32 112 A24 24 0 0 1 80 112" fill="none" stroke={stroke} strokeWidth={sw(1.1)} />
          <path d="M44 112 A12 12 0 0 1 68 112" fill="none" stroke={accent} strokeWidth={sw(1.0)} />
          <line x1="56" y1="112" x2="56" y2="56" stroke={stroke} strokeWidth={sw(1.2)} />
          <line x1="56" y1="112" x2="26" y2="70" stroke={accent} strokeWidth={sw(1.0)} />
          <line x1="56" y1="112" x2="86" y2="70" stroke={accent} strokeWidth={sw(1.0)} />
          <line x1="56" y1="112" x2="10" y2="88" stroke={stroke} strokeWidth={sw(0.95)} />
          <line x1="56" y1="112" x2="102" y2="88" stroke={stroke} strokeWidth={sw(0.95)} />
          <polygon points="56,14 72,30 56,46 40,30" fill={accentFill} stroke={stroke} strokeWidth={sw(1.2)} />
          <polygon points="56,21 65,30 56,39 47,30" fill="none" stroke={accent} strokeWidth={sw(1.05)} />
          <circle cx="56" cy="30" r="2.8" fill={accent} fillOpacity="0.72" />
          <path d="M0 56 A46 46 0 0 1 46 10" fill="none" stroke={stroke} strokeWidth={sw(0.9)} />
          <path d="M112 56 A46 46 0 0 0 66 10" fill="none" stroke={stroke} strokeWidth={sw(0.9)} />
          <line x1="56" y1="0" x2="56" y2="14" stroke={accent} strokeWidth={sw(1.0)} />
        </pattern>
      );

    // 3. Güney Amerika (Peru / Andlar) — İnka Chakana (Basamaklı Haç)
    case 'olive':
      return (
        <pattern id="__PAT__" width="112" height="112" patternUnits="userSpaceOnUse">
          <path
            d="M42 14 H70 V28 H84 V42 H98 V70 H84 V84 H70 V98 H42 V84 H28 V70 H14 V42 H28 V28 H42 Z"
            fill={softFill}
            stroke={stroke}
            strokeWidth={sw(1.3)}
          />
          <path
            d="M46 24 H66 V36 H76 V46 H88 V66 H76 V76 H66 V88 H46 V76 H36 V66 H24 V46 H36 V36 H46 Z"
            fill="none"
            stroke={accent}
            strokeWidth={sw(1.0)}
          />
          <rect x="44" y="44" width="24" height="24" fill={accentFill} stroke={stroke} strokeWidth={sw(1.1)} />
          <circle cx="56" cy="56" r="6" fill="none" stroke={accent} strokeWidth={sw(1.1)} />
          <circle cx="56" cy="56" r="2.8" fill={accent} fillOpacity="0.72" />
          <path d="M0 22 H12 V12 H22 V0" fill="none" stroke={accent} strokeWidth={sw(1.1)} />
          <path d="M112 22 H100 V12 H90 V0" fill="none" stroke={accent} strokeWidth={sw(1.1)} />
          <path d="M0 90 H12 V100 H22 V112" fill="none" stroke={accent} strokeWidth={sw(1.1)} />
          <path d="M112 90 H100 V100 H90 V112" fill="none" stroke={accent} strokeWidth={sw(1.1)} />
          <line x1="56" y1="0" x2="56" y2="14" stroke={stroke} strokeWidth={sw(0.95)} />
          <line x1="56" y1="98" x2="56" y2="112" stroke={stroke} strokeWidth={sw(0.95)} />
        </pattern>
      );

    // 4. İspanya (Endülüs) — Alhambra At Nalı Kemeri & Nazarí Yıldız
    case 'pomegranate':
      return (
        <pattern id="__PAT__" width="112" height="112" patternUnits="userSpaceOnUse">
          <path
            d="M24 102 V64 C14 48 24 26 56 12 C88 26 98 48 88 64 V102 Z"
            fill={softFill}
            stroke={stroke}
            strokeWidth={sw(1.3)}
          />
          <path
            d="M36 102 V66 C29 53 36 36 56 26 C76 36 83 53 76 66 V102"
            fill={accentFill}
            stroke={accent}
            strokeWidth={sw(1.1)}
          />
          <circle cx="56" cy="18" r="2.2" fill={stroke} fillOpacity="0.55" />
          <circle cx="34" cy="34" r="2" fill={accent} fillOpacity="0.6" />
          <circle cx="78" cy="34" r="2" fill={accent} fillOpacity="0.6" />
          <polygon points="56,42 61,51 70,56 61,61 56,70 51,61 42,56 51,51" fill={softFill} stroke={stroke} strokeWidth={sw(1.15)} />
          <circle cx="56" cy="56" r="3.4" fill={accent} fillOpacity="0.72" />
          <path d="M0 56 C12 48 16 38 18 24" fill="none" stroke={stroke} strokeWidth={sw(0.95)} />
          <path d="M112 56 C100 48 96 38 94 24" fill="none" stroke={stroke} strokeWidth={sw(0.95)} />
          <line x1="12" y1="102" x2="100" y2="102" stroke={stroke} strokeWidth={sw(1.0)} />
        </pattern>
      );

    // 5. Avrupa (İtalya) — Carrara Mermer Damarı & Floransa Pietra Dura Kakma
    case 'carrara':
      return (
        <pattern id="__PAT__" width="136" height="136" patternUnits="userSpaceOnUse">
          <path d="M0 100 Q40 62 76 78 T136 22" fill="none" stroke={stroke} strokeWidth={sw(1.45)} opacity="0.88" />
          <path d="M0 44 Q46 14 88 38 T136 12" fill="none" stroke={accent} strokeWidth={sw(1.15)} opacity="0.8" />
          <path d="M14 136 Q60 98 104 114 T136 82" fill="none" stroke={stroke} strokeWidth={sw(1.0)} opacity="0.72" />
          <path d="M0 68 Q34 52 54 68" fill="none" stroke={accent} strokeWidth={sw(0.8)} opacity="0.62" />
          <polygon points="68,36 100,68 68,100 36,68" fill={softFill} stroke={stroke} strokeWidth={sw(1.15)} />
          <polygon points="68,48 88,68 68,88 48,68" fill={accentFill} stroke={accent} strokeWidth={sw(1.05)} />
          <circle cx="68" cy="68" r="5" fill={softFill} stroke={accent} strokeWidth={sw(1.05)} />
          <circle cx="68" cy="68" r="2.2" fill={accent} fillOpacity="0.72" />
        </pattern>
      );

    // 6. Kuzey Avrupa (İskandinavya) — Huş & Çiçekli Geometri (Selburose / Nordic Blossom)
    case 'birch':
      return (
        <pattern id="__PAT__" width="108" height="108" patternUnits="userSpaceOnUse">
          <path d="M0 54 L54 0 L108 54 L54 108 Z" fill={softFill} stroke={stroke} strokeWidth={sw(1.0)} />
          <path d="M54 54 C48 40 49 26 54 19 C59 26 60 40 54 54 Z" fill={accentFill} stroke={stroke} strokeWidth={sw(1.15)} />
          <path d="M54 54 C48 68 49 82 54 89 C59 82 60 68 54 54 Z" fill={accentFill} stroke={stroke} strokeWidth={sw(1.15)} />
          <path d="M54 54 C40 48 26 49 19 54 C26 59 40 60 54 54 Z" fill={accentFill} stroke={stroke} strokeWidth={sw(1.15)} />
          <path d="M54 54 C68 48 82 49 89 54 C82 59 68 60 54 54 Z" fill={accentFill} stroke={stroke} strokeWidth={sw(1.15)} />
          <path d="M54 54 C42 48 33 39 30 30 C39 33 48 42 54 54 Z" fill={softFill} stroke={accent} strokeWidth={sw(1.0)} />
          <path d="M54 54 C66 48 75 39 78 30 C69 33 60 42 54 54 Z" fill={softFill} stroke={accent} strokeWidth={sw(1.0)} />
          <path d="M54 54 C42 60 33 69 30 78 C39 75 48 66 54 54 Z" fill={softFill} stroke={accent} strokeWidth={sw(1.0)} />
          <path d="M54 54 C66 60 75 69 78 78 C69 75 60 66 54 54 Z" fill={softFill} stroke={accent} strokeWidth={sw(1.0)} />
          <circle cx="54" cy="54" r="6" fill={softFill} stroke={stroke} strokeWidth={sw(1.1)} />
          <circle cx="54" cy="54" r="2.8" fill={accent} fillOpacity="0.72" />
          <circle cx="0" cy="0" r="6" fill={accentFill} stroke={accent} strokeWidth={sw(0.95)} />
          <circle cx="108" cy="0" r="6" fill={accentFill} stroke={accent} strokeWidth={sw(0.95)} />
          <circle cx="0" cy="108" r="6" fill={accentFill} stroke={accent} strokeWidth={sw(0.95)} />
          <circle cx="108" cy="108" r="6" fill={accentFill} stroke={accent} strokeWidth={sw(0.95)} />
        </pattern>
      );

    // 7. Afrika (Gana & Mali) — Kente / Bogolan Dokuma Ritmi
    case 'cedar':
      return (
        <pattern id="__PAT__" width="108" height="108" patternUnits="userSpaceOnUse">
          <rect x="0" y="0" width="108" height="24" fill={softFill} />
          <rect x="0" y="84" width="108" height="24" fill={softFill} />
          <line x1="0" y1="24" x2="108" y2="24" stroke={stroke} strokeWidth={sw(1.2)} />
          <line x1="0" y1="84" x2="108" y2="84" stroke={stroke} strokeWidth={sw(1.2)} />
          <polyline
            points="0,19 13.5,6 27,19 40.5,6 54,19 67.5,6 81,19 94.5,6 108,19"
            fill="none"
            stroke={accent}
            strokeWidth={sw(1.2)}
          />
          <polyline
            points="0,89 13.5,102 27,89 40.5,102 54,89 67.5,102 81,89 94.5,102 108,89"
            fill="none"
            stroke={accent}
            strokeWidth={sw(1.2)}
          />
          <polygon points="54,32 76,54 54,76 32,54" fill={accentFill} stroke={stroke} strokeWidth={sw(1.3)} />
          <polygon points="54,41 67,54 54,67 41,54" fill={softFill} stroke={accent} strokeWidth={sw(1.05)} />
          <circle cx="54" cy="54" r="3.4" fill={accent} fillOpacity="0.75" />
          <polyline points="12,46 24,54 12,62" fill="none" stroke={stroke} strokeWidth={sw(1.1)} />
          <polyline points="96,46 84,54 96,62" fill="none" stroke={stroke} strokeWidth={sw(1.1)} />
        </pattern>
      );

    // 8. Doğu Avrupa (Rusya) — Fabergé & Slav Oval Madalyonu
    case 'velvet':
      return (
        <pattern id="__PAT__" width="112" height="112" patternUnits="userSpaceOnUse">
          <ellipse cx="56" cy="56" rx="28" ry="39" fill={softFill} stroke={stroke} strokeWidth={sw(1.3)} />
          <ellipse cx="56" cy="56" rx="19" ry="29" fill={accentFill} stroke={accent} strokeWidth={sw(1.05)} strokeDasharray="3 2.5" />
          <path d="M8 10 Q56 38 104 10" fill="none" stroke={stroke} strokeWidth={sw(1.05)} />
          <path d="M8 102 Q56 74 104 102" fill="none" stroke={stroke} strokeWidth={sw(1.05)} />
          <polygon points="56,42 61,51 70,56 61,61 56,70 51,61 42,56 51,51" fill={softFill} stroke={stroke} strokeWidth={sw(1.15)} />
          <circle cx="56" cy="56" r="3.4" fill={accent} fillOpacity="0.74" />
          <circle cx="56" cy="17" r="2.2" fill={accent} fillOpacity="0.68" />
          <circle cx="56" cy="95" r="2.2" fill={accent} fillOpacity="0.68" />
          <circle cx="0" cy="56" r="9" fill={accentFill} stroke={accent} strokeWidth={sw(1.05)} />
          <circle cx="112" cy="56" r="9" fill={accentFill} stroke={accent} strokeWidth={sw(1.05)} />
        </pattern>
      );

    // 9. Asya (Çin) — Huiwen (Meander / Ahşap Pencere Kafesi)
    case 'obsidian':
      return (
        <pattern id="__PAT__" width="112" height="112" patternUnits="userSpaceOnUse">
          <rect x="6" y="6" width="100" height="100" fill={softFill} stroke={stroke} strokeWidth={sw(1.1)} />
          <path d="M18 18 H44 V36 H30 V26 H36" fill="none" stroke={accent} strokeWidth={sw(1.3)} />
          <path d="M94 18 H68 V36 H82 V26 H76" fill="none" stroke={accent} strokeWidth={sw(1.3)} />
          <path d="M18 94 H44 V76 H30 V86 H36" fill="none" stroke={accent} strokeWidth={sw(1.3)} />
          <path d="M94 94 H68 V76 H82 V86 H76" fill="none" stroke={accent} strokeWidth={sw(1.3)} />
          <polygon points="45,38 67,38 74,45 74,67 67,74 45,74 38,67 38,45" fill={accentFill} stroke={stroke} strokeWidth={sw(1.3)} />
          <circle cx="56" cy="56" r="9" fill="none" stroke={accent} strokeWidth={sw(1.15)} />
          <circle cx="56" cy="56" r="3.2" fill={accent} fillOpacity="0.74" />
          <line x1="6" y1="56" x2="34" y2="56" stroke={stroke} strokeWidth={sw(1.0)} />
          <line x1="78" y1="56" x2="106" y2="56" stroke={stroke} strokeWidth={sw(1.0)} />
          <line x1="56" y1="6" x2="56" y2="34" stroke={stroke} strokeWidth={sw(1.0)} />
          <line x1="56" y1="78" x2="56" y2="106" stroke={stroke} strokeWidth={sw(1.0)} />
        </pattern>
      );

    // 10. Asya (Japonya) — Seigaiha (Okyanus Dalga Yayları) & Kumiko
    case 'slate':
      return (
        <pattern id="__PAT__" width="96" height="48" patternUnits="userSpaceOnUse">
          <circle cx="48" cy="48" r="44" fill={softFill} stroke={stroke} strokeWidth={sw(1.25)} />
          <circle cx="48" cy="48" r="34" fill="none" stroke={accent} strokeWidth={sw(1.0)} />
          <circle cx="48" cy="48" r="24" fill={accentFill} stroke={stroke} strokeWidth={sw(1.05)} />
          <circle cx="48" cy="48" r="14" fill="none" stroke={accent} strokeWidth={sw(0.95)} />
          <circle cx="0" cy="24" r="32" fill={softFill} stroke={stroke} strokeWidth={sw(1.1)} />
          <circle cx="96" cy="24" r="32" fill={softFill} stroke={stroke} strokeWidth={sw(1.1)} />
          <circle cx="0" cy="24" r="20" fill="none" stroke={accent} strokeWidth={sw(0.9)} />
          <circle cx="96" cy="24" r="20" fill="none" stroke={accent} strokeWidth={sw(0.9)} />
          <circle cx="0" cy="24" r="10" fill="none" stroke={stroke} strokeWidth={sw(0.85)} />
          <circle cx="96" cy="24" r="10" fill="none" stroke={stroke} strokeWidth={sw(0.85)} />
        </pattern>
      );

    // 11. Ortadoğu & Kuzey Afrika (Fas) — Zellige 8-Köşeli Yıldız
    case 'night':
    default:
      return (
        <pattern id="__PAT__" width="112" height="112" patternUnits="userSpaceOnUse">
          <polygon
            points="56,8 69,34 96,24 82,50 104,68 74,72 80,100 56,84 32,100 38,72 8,68 30,50 16,24 43,34"
            fill={softFill}
            stroke={stroke}
            strokeWidth={sw(1.25)}
          />
          <polygon points="56,28 70,42 84,56 70,70 56,84 42,70 28,56 42,42" fill={accentFill} stroke={accent} strokeWidth={sw(1.05)} />
          <circle cx="56" cy="56" r="11" fill={softFill} stroke={accent} strokeWidth={sw(1.2)} />
          <circle cx="56" cy="56" r="3.8" fill={accent} fillOpacity="0.74" />
          <circle cx="0" cy="0" r="8" fill={accentFill} stroke={stroke} strokeWidth={sw(1.0)} />
          <circle cx="112" cy="0" r="8" fill={accentFill} stroke={stroke} strokeWidth={sw(1.0)} />
          <circle cx="0" cy="112" r="8" fill={accentFill} stroke={stroke} strokeWidth={sw(1.0)} />
          <circle cx="112" cy="112" r="8" fill={accentFill} stroke={stroke} strokeWidth={sw(1.0)} />
        </pattern>
      );
  }
}

export const StudioBackdrop: React.FC<StudioBackdropProps> = React.memo(
  ({ theme, variant = 'play' }) => {
    const rawId = useId().replace(/[^a-zA-Z0-9_-]/g, '');
    const crispPatId = `heritage-crisp-${theme.id}-${variant}-${rawId}`;
    const glowPatId = `heritage-glow-${theme.id}-${variant}-${rawId}`;

    const isShowcase = variant === 'showcase';
    const accentColor = theme.swatchAccent || theme.sliderVia;
    const ledSecondary = theme.sliderFrom || accentColor;

    // 1) Ön oyma motif katmanı — çok daha net & mimari zarafetli
    const strokeColor = theme.isDark
      ? 'rgba(255, 244, 218, 0.96)'
      : 'rgba(66, 40, 20, 0.86)';
    const softFill = theme.isDark
      ? 'rgba(255, 242, 210, 0.085)'
      : 'rgba(92, 58, 28, 0.068)';
    const accentFill = theme.isDark ? `${accentColor}30` : `${accentColor}26`;

    // 2) Arkadan vuran LED ışık yıkaması katmanı (daha kalın & yumuşak blur'lu)
    const ledGlowStroke = theme.isDark ? ledSecondary : accentColor;
    const ledGlowAccent = theme.isDark ? accentColor : ledSecondary;
    const ledFill = theme.isDark ? `${accentColor}38` : `${ledSecondary}2A`;

    const crispOpacity = isShowcase
      ? theme.isDark
        ? 0.48
        : 0.34
      : theme.isDark
      ? 0.32
      : 0.21;

    const glowOpacity = isShowcase
      ? theme.isDark
        ? 0.64
        : 0.34
      : theme.isDark
      ? 0.42
      : 0.22;

    // Kenarlarda tam canlı LED parıltısı; merkezde metin & oyun tahtası tertemiz kalır
    const maskGradient = isShowcase
      ? 'radial-gradient(ellipse 72% 74% at 50% 48%, rgba(0,0,0,0.13) 0%, rgba(0,0,0,0.75) 52%, rgba(0,0,0,1) 100%)'
      : 'radial-gradient(ellipse 62% 64% at 50% 50%, rgba(0,0,0,0.14) 0%, rgba(0,0,0,0.68) 56%, rgba(0,0,0,1) 100%)';

    const crispPattern = React.cloneElement(
      renderHeritageTile(theme.id, strokeColor, accentColor, softFill, accentFill, 1),
      { id: crispPatId }
    );
    const glowPattern = React.cloneElement(
      renderHeritageTile(theme.id, ledGlowStroke, ledGlowAccent, 'transparent', ledFill, 2.55),
      { id: glowPatId }
    );

    // Duvar arkası gizli LED şerit ışık havuzları (köşe & kenar yıkaması)
    const ledWallWash = theme.isDark
      ? `radial-gradient(ellipse 46% 62% at 0% 50%, ${accentColor}4A, transparent 74%), radial-gradient(ellipse 46% 62% at 100% 50%, ${ledSecondary}42, transparent 74%), radial-gradient(ellipse 60% 36% at 50% 0%, ${ledSecondary}38, transparent 72%), radial-gradient(ellipse 60% 32% at 50% 100%, ${accentColor}34, transparent 72%)`
      : `radial-gradient(ellipse 42% 58% at 0% 50%, ${accentColor}24, transparent 74%), radial-gradient(ellipse 42% 58% at 100% 50%, ${ledSecondary}22, transparent 74%), radial-gradient(ellipse 58% 32% at 50% 0%, #FFFFFFA8, transparent 70%), radial-gradient(ellipse 56% 28% at 50% 100%, ${accentColor}1E, transparent 72%)`;

    return (
      <div
        aria-hidden="true"
        className="fixed inset-0 pointer-events-none select-none overflow-hidden"
        style={{ zIndex: 0 }}
      >
        {/* Gizli LED kenar şerit yıkaması */}
        <div
          className="absolute inset-0 transition-opacity duration-500"
          style={{
            backgroundImage: ledWallWash,
            opacity: isShowcase ? 1 : 0.72,
          }}
        />

        {/* Katman 1: Arkadan vuran yumuşak LED ışık halkası (oyma desenlerin içinden parlar!) */}
        <div
          className="absolute inset-0 transition-opacity duration-500"
          style={{
            opacity: glowOpacity,
            filter: theme.isDark ? 'blur(3.6px)' : 'blur(2.8px)',
            maskImage: maskGradient,
            WebkitMaskImage: maskGradient,
          }}
        >
          <svg className="w-full h-full" xmlns="http://www.w3.org/2000/svg">
            <defs>{glowPattern}</defs>
            <rect width="100%" height="100%" fill={`url(#${glowPatId})`} />
          </svg>
        </div>

        {/* Katman 2: Net oyma dünya mirası deseni */}
        <div
          className="absolute inset-0 transition-opacity duration-500"
          style={{
            opacity: crispOpacity,
            maskImage: maskGradient,
            WebkitMaskImage: maskGradient,
          }}
        >
          <svg className="w-full h-full" xmlns="http://www.w3.org/2000/svg">
            <defs>{crispPattern}</defs>
            <rect width="100%" height="100%" fill={`url(#${crispPatId})`} />
          </svg>
        </div>
      </div>
    );
  }
);

StudioBackdrop.displayName = 'StudioBackdrop';
