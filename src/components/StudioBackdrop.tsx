import React, { useId } from 'react';
import type { StudioThemeId, StudioThemeTokens } from '../core/themes';

interface StudioBackdropProps {
  theme: StudioThemeTokens;
}

/**
 * Stüdyo Arka Plan Dokusu — Dünya & Anadolu Coğrafi İşaretli Zanaat Motifleri
 * - "Şerbeti nabza göre ver": merkez tahta alanında neredeyse sıfıra iner
 *   (radial mask), dış kenarlarda ve köşelerde yalnızca fısıltı düzeyinde
 *   (koyu ~0.075, açık ~0.05) seçilir. Oyunun önüne ASLA geçmez.
 * - Saf vektör <pattern>, sıfır ağ isteği, sıfır animasyon yükü, tam tema uyumu.
 */
function renderHeritageTile(themeId: StudioThemeId, stroke: string, accent: string) {
  switch (themeId) {
    // İznik Çini (Lale & Rumi rozetli Osmanlı çinisi)
    case 'sapphire':
      return (
        <pattern id="__PAT__" width="96" height="96" patternUnits="userSpaceOnUse">
          {/* Çapraz çini çerçevesi */}
          <path d="M48 4 L92 48 L48 92 L4 48 Z" fill="none" stroke={stroke} strokeWidth="0.9" />
          <circle cx="48" cy="48" r="10" fill="none" stroke={accent} strokeWidth="0.9" />
          {/* Dört yöne bakan stilize İznik lalesi */}
          <path d="M48 34 C41 25 43 14 48 10 C53 14 55 25 48 34 Z" fill="none" stroke={stroke} strokeWidth="1.05" />
          <path d="M48 34 C44 26 40 20 35 18 C38 25 42 30 48 34 Z" fill="none" stroke={accent} strokeWidth="0.85" />
          <path d="M48 34 C52 26 56 20 61 18 C58 25 54 30 48 34 Z" fill="none" stroke={accent} strokeWidth="0.85" />
          <path d="M48 62 C41 71 43 82 48 86 C53 82 55 71 48 62 Z" fill="none" stroke={stroke} strokeWidth="1.05" />
          <path d="M34 48 C25 41 14 43 10 48 C14 53 25 55 34 48 Z" fill="none" stroke={stroke} strokeWidth="1.0" />
          <path d="M62 48 C71 41 82 43 86 48 C82 53 71 55 62 48 Z" fill="none" stroke={stroke} strokeWidth="1.0" />
          {/* Köşe karanfil noktaları */}
          <circle cx="48" cy="48" r="3" fill={accent} opacity="0.55" />
          <circle cx="0" cy="0" r="4" fill="none" stroke={stroke} strokeWidth="0.8" />
          <circle cx="96" cy="0" r="4" fill="none" stroke={stroke} strokeWidth="0.8" />
          <circle cx="0" cy="96" r="4" fill="none" stroke={stroke} strokeWidth="0.8" />
          <circle cx="96" cy="96" r="4" fill="none" stroke={stroke} strokeWidth="0.8" />
        </pattern>
      );

    // Anadolu Asma Yaprağı & Bağ Kıvrımı (Ceviz / Masif Ahşap)
    case 'walnut':
      return (
        <pattern id="__PAT__" width="112" height="112" patternUnits="userSpaceOnUse">
          {/* Kıvrımlı asma dalı */}
          <path
            d="M0 56 C24 30 46 82 70 52 C88 30 100 44 112 56"
            fill="none"
            stroke={stroke}
            strokeWidth="1.05"
          />
          <path
            d="M56 0 C40 24 72 44 52 72 C40 88 48 100 56 112"
            fill="none"
            stroke={accent}
            strokeWidth="0.7"
            opacity="0.7"
          />
          {/* Stilize asma yaprağı silueti (sol-üst) */}
          <path
            d="M28 40 C22 36 18 28 24 24 C26 18 32 18 34 24 C40 20 44 26 40 32 C46 36 42 44 35 42 C32 46 28 44 28 40 Z"
            fill="none"
            stroke={stroke}
            strokeWidth="0.95"
          />
          <path d="M28 40 L33 25 M30 34 L25 29 M31 33 L38 29" fill="none" stroke={accent} strokeWidth="0.7" />
          {/* Stilize asma yaprağı silueti (sağ-alt) */}
          <path
            d="M84 74 C78 70 74 62 80 58 C82 52 88 52 90 58 C96 54 100 60 96 66 C102 70 98 78 91 76 C88 80 84 78 84 74 Z"
            fill="none"
            stroke={stroke}
            strokeWidth="0.9"
          />
          <path d="M84 74 L89 59 M86 68 L81 63" fill="none" stroke={accent} strokeWidth="0.65" />
          {/* Küçük üzüm salkımı noktaları */}
          <circle cx="72" cy="36" r="2.2" fill={accent} opacity="0.45" />
          <circle cx="76" cy="40" r="2.1" fill={accent} opacity="0.42" />
          <circle cx="68" cy="40" r="2.1" fill={accent} opacity="0.42" />
          <circle cx="72" cy="44" r="1.9" fill={accent} opacity="0.38" />
          {/* İnce sülük kıvrımı */}
          <path d="M44 48 C48 44 52 46 50 51" fill="none" stroke={stroke} strokeWidth="0.75" />
        </pattern>
      );

    // Ege Zeytin Dalı (Ayvalık / Adaçayı & Zeytin)
    case 'olive':
      return (
        <pattern id="__PAT__" width="108" height="108" patternUnits="userSpaceOnUse">
          <path d="M14 94 C36 66 58 46 94 14" fill="none" stroke={stroke} strokeWidth="1.0" />
          <path d="M36 68 C22 64 16 54 22 48 C28 52 34 59 36 68 Z" fill="none" stroke={stroke} strokeWidth="0.9" />
          <path d="M44 60 C46 46 54 38 62 42 C58 50 52 57 44 60 Z" fill="none" stroke={accent} strokeWidth="0.85" />
          <path d="M62 44 C48 40 42 30 48 24 C56 28 61 36 62 44 Z" fill="none" stroke={stroke} strokeWidth="0.88" />
          <path d="M68 38 C72 24 80 18 86 22 C82 30 76 36 68 38 Z" fill="none" stroke={accent} strokeWidth="0.85" />
          <ellipse cx="32" cy="78" rx="3.4" ry="4.5" transform="rotate(-24 32 78)" fill="none" stroke={accent} strokeWidth="0.9" />
          <ellipse cx="78" cy="58" rx="2.6" ry="3.5" transform="rotate(28 78 58)" fill="none" stroke={stroke} strokeWidth="0.75" opacity="0.65" />
          <path d="M10 18 C22 26 30 22 36 14" fill="none" stroke={stroke} strokeWidth="0.7" opacity="0.55" />
        </pattern>
      );

    // Nar & Çarkıfelek Madalyonu (Gaziantep / Nar & Terracotta)
    case 'pomegranate':
      return (
        <pattern id="__PAT__" width="96" height="96" patternUnits="userSpaceOnUse">
          <path d="M48 6 L60 36 L90 48 L60 60 L48 90 L36 60 L6 48 L36 36 Z" fill="none" stroke={stroke} strokeWidth="0.9" />
          <circle cx="48" cy="48" r="14" fill="none" stroke={accent} strokeWidth="0.9" />
          {/* Stilize nar çiçeği / meyvesi */}
          <path d="M48 36 C40 38 38 48 42 54 C45 58 51 58 54 54 C58 48 56 38 48 36 Z" fill="none" stroke={stroke} strokeWidth="0.95" />
          <path d="M44 37 L45 32 L48 35 L51 32 L52 37" fill="none" stroke={stroke} strokeWidth="0.85" />
          <circle cx="45" cy="46" r="1.4" fill={accent} opacity="0.6" />
          <circle cx="51" cy="46" r="1.4" fill={accent} opacity="0.6" />
          <circle cx="48" cy="51" r="1.4" fill={accent} opacity="0.6" />
          {/* Kemer köşeleri */}
          <path d="M0 24 Q24 24 24 0" fill="none" stroke={stroke} strokeWidth="0.75" />
          <path d="M96 24 Q72 24 72 0" fill="none" stroke={stroke} strokeWidth="0.75" />
          <path d="M0 72 Q24 72 24 96" fill="none" stroke={stroke} strokeWidth="0.75" />
          <path d="M96 72 Q72 72 72 96" fill="none" stroke={stroke} strokeWidth="0.75" />
        </pattern>
      );

    // Carrara & Pietra Dura Mermer Damar + Kakma Kafes
    case 'carrara':
      return (
        <pattern id="__PAT__" width="128" height="128" patternUnits="userSpaceOnUse">
          <path d="M0 96 Q38 62 72 74 T128 24" fill="none" stroke={stroke} strokeWidth="1.05" />
          <path d="M0 44 Q42 18 82 40 T128 12" fill="none" stroke={accent} strokeWidth="0.7" opacity="0.65" />
          <path d="M16 128 Q56 96 98 112 T128 84" fill="none" stroke={stroke} strokeWidth="0.65" opacity="0.6" />
          {/* Klasik mermer kakma eşkenar */}
          <rect x="44" y="44" width="40" height="40" transform="rotate(45 64 64)" fill="none" stroke={stroke} strokeWidth="0.7" opacity="0.55" />
          <circle cx="64" cy="64" r="3" fill="none" stroke={accent} strokeWidth="0.8" />
        </pattern>
      );

    // İskandinav Huş & Zarif Geometrik Yaprak
    case 'birch':
      return (
        <pattern id="__PAT__" width="88" height="88" patternUnits="userSpaceOnUse">
          <path d="M0 44 L44 0 L88 44 L44 88 Z" fill="none" stroke={stroke} strokeWidth="0.8" />
          <line x1="22" y1="22" x2="66" y2="66" stroke={accent} strokeWidth="0.6" opacity="0.6" />
          <line x1="66" y1="22" x2="22" y2="66" stroke={accent} strokeWidth="0.6" opacity="0.6" />
          <path d="M44 26 C39 34 39 42 44 48 C49 42 49 34 44 26 Z" fill="none" stroke={stroke} strokeWidth="0.85" />
          <circle cx="44" cy="62" r="2.2" fill="none" stroke={accent} strokeWidth="0.8" />
        </pattern>
      );

    // Selçuklu Sekizgen Yıldız / Kündekâri (Sedir & Gün Batımı)
    case 'cedar':
      return (
        <pattern id="__PAT__" width="88" height="88" patternUnits="userSpaceOnUse">
          <rect x="20" y="20" width="48" height="48" fill="none" stroke={stroke} strokeWidth="0.9" />
          <rect x="20" y="20" width="48" height="48" transform="rotate(45 44 44)" fill="none" stroke={stroke} strokeWidth="0.9" />
          <rect x="31" y="31" width="26" height="26" transform="rotate(22.5 44 44)" fill="none" stroke={accent} strokeWidth="0.7" />
          <circle cx="44" cy="44" r="6" fill="none" stroke={accent} strokeWidth="0.85" />
          <line x1="0" y1="44" x2="10" y2="44" stroke={stroke} strokeWidth="0.8" />
          <line x1="78" y1="44" x2="88" y2="44" stroke={stroke} strokeWidth="0.8" />
          <line x1="44" y1="0" x2="44" y2="10" stroke={stroke} strokeWidth="0.8" />
          <line x1="44" y1="78" x2="44" y2="88" stroke={stroke} strokeWidth="0.8" />
        </pattern>
      );

    // Vitray Gül Pencere & Kurşun Kafes (Kadife Zümrüt / Vitray)
    case 'velvet':
      return (
        <pattern id="__PAT__" width="96" height="96" patternUnits="userSpaceOnUse">
          <circle cx="48" cy="48" r="28" fill="none" stroke={stroke} strokeWidth="0.95" />
          <circle cx="48" cy="28" r="10" fill="none" stroke={accent} strokeWidth="0.8" />
          <circle cx="48" cy="68" r="10" fill="none" stroke={accent} strokeWidth="0.8" />
          <circle cx="28" cy="48" r="10" fill="none" stroke={accent} strokeWidth="0.8" />
          <circle cx="68" cy="48" r="10" fill="none" stroke={accent} strokeWidth="0.8" />
          <circle cx="48" cy="48" r="6" fill="none" stroke={stroke} strokeWidth="0.85" />
          <path d="M0 0 L20 20 M96 0 L76 20 M0 96 L20 76 M96 96 L76 76" stroke={stroke} strokeWidth="0.7" />
        </pattern>
      );

    // Kapadokya & Volkanik Bazalt Altıgen (Obsidyen / Magma)
    case 'obsidian':
      return (
        <pattern id="__PAT__" width="84" height="96" patternUnits="userSpaceOnUse">
          <polygon points="42,2 82,25 82,71 42,94 2,71 2,25" fill="none" stroke={stroke} strokeWidth="0.9" />
          <polygon points="42,18 68,33 68,63 42,78 16,63 16,33" fill="none" stroke={accent} strokeWidth="0.7" opacity="0.75" />
          <line x1="42" y1="2" x2="42" y2="18" stroke={stroke} strokeWidth="0.7" />
          <line x1="42" y1="78" x2="42" y2="94" stroke={stroke} strokeWidth="0.7" />
          <circle cx="42" cy="48" r="4.5" fill="none" stroke={accent} strokeWidth="0.85" />
        </pattern>
      );

    // Japon Seigaiha (Dalga) & Kumiko (Arduvaz / Metalik)
    case 'slate':
      return (
        <pattern id="__PAT__" width="88" height="44" patternUnits="userSpaceOnUse">
          <circle cx="44" cy="44" r="40" fill="none" stroke={stroke} strokeWidth="0.9" />
          <circle cx="44" cy="44" r="28" fill="none" stroke={accent} strokeWidth="0.75" />
          <circle cx="44" cy="44" r="16" fill="none" stroke={stroke} strokeWidth="0.7" />
          <circle cx="0" cy="22" r="28" fill="none" stroke={stroke} strokeWidth="0.8" />
          <circle cx="88" cy="22" r="28" fill="none" stroke={stroke} strokeWidth="0.8" />
          <circle cx="0" cy="22" r="16" fill="none" stroke={accent} strokeWidth="0.65" />
          <circle cx="88" cy="22" r="16" fill="none" stroke={accent} strokeWidth="0.65" />
        </pattern>
      );

    // Fas Zellige & Endülüs Sekizgen Yıldız (Gece / Klasik)
    case 'night':
    default:
      return (
        <pattern id="__PAT__" width="96" height="96" patternUnits="userSpaceOnUse">
          <polygon
            points="48,8 59,30 82,22 70,44 88,60 64,62 68,86 48,72 28,86 32,62 8,60 26,44 14,22 37,30"
            fill="none"
            stroke={stroke}
            strokeWidth="0.85"
          />
          <circle cx="48" cy="48" r="12" fill="none" stroke={accent} strokeWidth="0.8" />
          <circle cx="48" cy="48" r="3" fill={accent} opacity="0.55" />
        </pattern>
      );
  }
}

export const StudioBackdrop: React.FC<StudioBackdropProps> = React.memo(({ theme }) => {
  const rawId = useId().replace(/[^a-zA-Z0-9_-]/g, '');
  const patId = `heritage-pat-${theme.id}-${rawId}`;

  const strokeColor = theme.isDark
    ? 'rgba(255, 240, 210, 0.92)'
    : 'rgba(66, 46, 28, 0.92)';
  const accentColor = theme.chassisBorder || theme.sliderVia;
  // "Şerbeti nabza göre ver": tahta arkasında silik, kenarlarda zarifçe hissedilir
  const baseOpacity = theme.isDark ? 0.082 : 0.074;

  const tileMarkup = renderHeritageTile(theme.id, strokeColor, accentColor);
  const patternElement = React.cloneElement(tileMarkup, { id: patId });

  return (
    <div
      aria-hidden="true"
      className="fixed inset-0 pointer-events-none select-none overflow-hidden"
      style={{
        zIndex: 0,
        opacity: baseOpacity,
        // Merkezde tahtanın sakin kalması için eliptik yumuşak perde
        maskImage:
          'radial-gradient(ellipse 66% 68% at 50% 50%, rgba(0,0,0,0.08) 0%, rgba(0,0,0,0.52) 56%, rgba(0,0,0,1) 100%)',
        WebkitMaskImage:
          'radial-gradient(ellipse 66% 68% at 50% 50%, rgba(0,0,0,0.08) 0%, rgba(0,0,0,0.52) 56%, rgba(0,0,0,1) 100%)',
      }}
    >
      <svg className="w-full h-full" xmlns="http://www.w3.org/2000/svg">
        <defs>{patternElement}</defs>
        <rect width="100%" height="100%" fill={`url(#${patId})`} />
      </svg>
    </div>
  );
});

StudioBackdrop.displayName = 'StudioBackdrop';
