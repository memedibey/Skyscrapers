import React, { useState } from 'react';
import { ArrowRight, ChevronDown, Maximize2, Minimize2, Sparkles } from 'lucide-react';
import { SOUND_PROFILE_LABELS } from '../core/audio';
import {
  MATERIAL_PALETTES,
  type MaterialPaletteId,
  type SoundProfileId,
  type StudioThemeTokens,
} from '../core/themes';
import type { BoardSize, DifficultyId } from '../game/types';
import { SkyscraperSvg } from './SkyscraperSvg';
import { StudioBackdrop } from './StudioBackdrop';

interface TitleScreenProps {
  theme: StudioThemeTokens;
  paletteId: MaterialPaletteId;
  soundProfile: SoundProfileId;
  hasSavedSession: boolean;
  savedLabel: string | null;
  totalCatalogCount: number;
  completedCount: number;
  onStart: () => void;
  onContinue: () => void;
  onQuickPlay: (size: BoardSize, difficulty: DifficultyId) => void;
  onPlayDaily: () => void;
  onOpenCatalog: () => void;
  onOpenTutorial: () => void;
  onOpenSettings: () => void;
  onCycleHarmony: () => void;
  isFullscreen?: boolean;
  onToggleFullscreen?: () => void;
}

const SHOWCASE_GRID = [
  [2, 1, 4, 3],
  [1, 4, 3, 2],
  [4, 3, 2, 1],
  [3, 2, 1, 4],
];

interface ModeCardStyle {
  title: string;
  subtitle: string;
  bgDark: string;
  borderDark: string;
  titleDark: string;
  bgLight: string;
  borderLight: string;
  titleLight: string;
  onClick: () => void;
}

export const TitleScreen: React.FC<TitleScreenProps> = ({
  theme,
  paletteId,
  soundProfile,
  hasSavedSession,
  savedLabel,
  totalCatalogCount,
  completedCount,
  onStart,
  onContinue,
  onQuickPlay,
  onPlayDaily,
  onOpenCatalog,
  onOpenTutorial,
  onOpenSettings,
  onCycleHarmony,
  isFullscreen = false,
  onToggleFullscreen,
}) => {
  const [hoverIdx, setHoverIdx] = useState<{ r: number; c: number } | null>(null);
  const palette = MATERIAL_PALETTES[paletteId] ?? MATERIAL_PALETTES.natural;
  const soundLabel = SOUND_PROFILE_LABELS[soundProfile] ?? soundProfile;

  const perSizeCount = Math.round(totalCatalogCount / 3);
  const cards: ModeCardStyle[] = [
    {
      title: '4×4 Başlangıç',
      subtitle: `Hızlı Isınma · ${perSizeCount}`,
      bgDark: 'rgba(138, 52, 28, 0.24)',
      borderDark: 'rgba(235, 118, 76, 0.48)',
      titleDark: '#FFA27C',
      bgLight: 'rgba(217, 78, 40, 0.10)',
      borderLight: 'rgba(217, 78, 40, 0.34)',
      titleLight: '#A83516',
      onClick: () => onQuickPlay(4, 'beginner'),
    },
    {
      title: '5×5 Orta',
      subtitle: `Klasik Denge · ${perSizeCount}`,
      bgDark: 'rgba(22, 108, 108, 0.24)',
      borderDark: 'rgba(72, 206, 198, 0.46)',
      titleDark: '#7EE8E0',
      bgLight: 'rgba(24, 130, 124, 0.10)',
      borderLight: 'rgba(24, 130, 124, 0.34)',
      titleLight: '#115E59',
      onClick: () => onQuickPlay(5, 'medium'),
    },
    {
      title: '6×6 Uzman',
      subtitle: `Büyük Şehir · ${perSizeCount}`,
      bgDark: 'rgba(54, 72, 108, 0.24)',
      borderDark: 'rgba(148, 176, 224, 0.38)',
      titleDark: '#C8D8F5',
      bgLight: 'rgba(48, 72, 118, 0.09)',
      borderLight: 'rgba(48, 72, 118, 0.28)',
      titleLight: '#1E3A5F',
      onClick: () => onQuickPlay(6, 'medium'),
    },
    {
      title: 'Günün Bulmacası',
      subtitle: 'Bugünün Seçimi',
      bgDark: 'rgba(255, 255, 255, 0.04)',
      borderDark: 'rgba(255, 255, 255, 0.14)',
      titleDark: theme.studioTextPrimary,
      bgLight: theme.panelSurface,
      borderLight: theme.panelBorder,
      titleLight: theme.studioTextPrimary,
      onClick: onPlayDaily,
    },
    {
      title: 'Görsel Öğretici',
      subtitle: `${completedCount}/${totalCatalogCount} Tamamlandı`,
      bgDark: 'rgba(255, 255, 255, 0.04)',
      borderDark: 'rgba(255, 255, 255, 0.14)',
      titleDark: theme.studioTextPrimary,
      bgLight: theme.panelSurface,
      borderLight: theme.panelBorder,
      titleLight: theme.studioTextPrimary,
      onClick: onOpenTutorial,
    },
    {
      title: 'Atölye',
      subtitle: 'Özel Tahta Kur',
      bgDark: 'rgba(138, 104, 34, 0.24)',
      borderDark: 'rgba(232, 194, 102, 0.48)',
      titleDark: '#F2CF78',
      bgLight: 'rgba(184, 132, 36, 0.11)',
      borderLight: 'rgba(184, 132, 36, 0.36)',
      titleLight: '#7C5308',
      onClick: onOpenCatalog,
    },
  ];

  return (
    <main
      className="studio-safe-shell relative min-h-full w-full flex flex-col justify-between overflow-x-hidden overflow-y-auto px-4 py-6 sm:px-8 sm:py-8"
      style={{
        backgroundColor: theme.studioBg,
        backgroundImage: theme.studioRadial,
        color: theme.studioTextPrimary,
      }}
    >
      <StudioBackdrop theme={theme} />
      {onToggleFullscreen && (
        <button
          type="button"
          onClick={onToggleFullscreen}
          aria-label={isFullscreen ? 'Tam ekrandan çık' : 'Tam ekran'}
          title={isFullscreen ? 'Tam ekrandan çık (F)' : 'Tam ekran (F)'}
          className="absolute top-3 right-3 sm:top-4 sm:right-4 z-20 flex items-center justify-center w-9 h-9 rounded-xl transition-transform active:scale-95"
          style={{
            backgroundColor: theme.isDark ? 'rgba(255,255,255,0.06)' : theme.panelSurface,
            border: `1px solid ${theme.isDark ? 'rgba(255,255,255,0.16)' : theme.panelBorder}`,
            color: theme.studioTextPrimary,
          }}
        >
          {isFullscreen ? <Minimize2 className="w-4 h-4" /> : <Maximize2 className="w-4 h-4" />}
        </button>
      )}
      <div className="relative z-10 flex-1 w-full max-w-6xl mx-auto flex flex-col lg:flex-row items-center justify-center gap-8 lg:gap-14">
        {/* Sol bölge: Amblem, başlık, cesur eylem grubu ve Ahenk çubuğu */}
        <div className="w-full max-w-xl flex flex-col items-center lg:items-start">
          {/* Üst marka başlığı */}
          <div className="mb-6 flex items-center gap-4 text-center lg:text-left">
            <svg viewBox="0 0 64 64" className="w-14 h-14 sm:w-16 sm:h-16 shrink-0" aria-hidden="true">
              <rect
                x="2"
                y="2"
                width="60"
                height="60"
                rx="16"
                fill={theme.chassisVia}
                stroke={theme.chassisBorder}
                strokeWidth="2"
              />
              <rect x="12" y="34" width="9" height="18" rx="1.5" fill={theme.sliderTo} />
              <rect x="23" y="20" width="10" height="32" rx="1.5" fill={theme.sliderFrom} />
              <rect x="35" y="12" width="11" height="40" rx="1.5" fill={theme.sliderVia} />
              <rect x="48" y="27" width="8" height="25" rx="1.5" fill={theme.rulerTextInside} opacity="0.88" />
              <line x1="10" y1="53" x2="56" y2="53" stroke={theme.chassisBorder} strokeWidth="2" strokeLinecap="round" />
            </svg>
            <div>
              <h1
                className="font-display text-4xl sm:text-5xl font-bold tracking-tight leading-none"
                style={{ textWrap: 'balance' }}
              >
                Gökdelenler
              </h1>
              <p
                className="mt-1.5 text-sm font-medium tracking-wide"
                style={{ color: theme.studioTextMuted }}
              >
                4×4 · 5×5 · 6×6 Mimari Mantık Atölyesi
              </p>
            </div>
          </div>

          {/* 1. Satır: İkili ana CTA (Devam/Başla + Seviyeler) */}
          <div className="w-full grid grid-cols-1 sm:grid-cols-2 gap-3 mb-3.5">
            <button
              type="button"
              onClick={hasSavedSession ? onContinue : onStart}
              data-start="true"
              className="flex items-center justify-center gap-2.5 h-14 px-5 rounded-2xl font-display font-bold text-base sm:text-lg transition-transform duration-150 active:scale-[0.98]"
              style={{
                background: `linear-gradient(180deg, ${theme.semantic.primary} 0%, ${theme.semantic.primaryHover} 100%)`,
                color: theme.semantic.primaryText,
                boxShadow: '0 14px 32px -12px rgba(217, 78, 40, 0.72), inset 0 1px 0 rgba(255,255,255,0.22)',
              }}
            >
              <span>{hasSavedSession ? `Devam${savedLabel ? ` · ${savedLabel}` : ''}` : 'Oyuna Başla'}</span>
              <ArrowRight className="w-5 h-5 shrink-0" />
            </button>

            <button
              type="button"
              onClick={onOpenCatalog}
              className="flex items-center justify-center gap-2 h-14 px-5 rounded-2xl font-display font-semibold text-base sm:text-lg transition-all duration-150 active:scale-[0.98]"
              style={{
                backgroundColor: theme.isDark ? 'rgba(255,255,255,0.045)' : theme.panelSurface,
                color: theme.studioTextPrimary,
                border: `1px solid ${theme.isDark ? 'rgba(255,255,255,0.14)' : theme.panelBorder}`,
                boxShadow: theme.isDark
                  ? 'inset 0 1px 0 rgba(255,255,255,0.05)'
                  : '0 6px 18px -10px rgba(28,25,23,0.14)',
              }}
            >
              <span>Seviyeler (1–{totalCatalogCount})</span>
            </button>
          </div>

          {/* 2. Satır: 3×2 renkli cam dokulu mod kartları */}
          <div className="w-full grid grid-cols-2 sm:grid-cols-3 gap-2.5 mb-3.5">
            {cards.map((card) => (
              <button
                key={card.title}
                type="button"
                onClick={card.onClick}
                className="flex flex-col items-start justify-center p-3.5 rounded-2xl text-left transition-transform duration-150 active:scale-[0.97] hover:-translate-y-0.5"
                style={{
                  backgroundColor: theme.isDark ? card.bgDark : card.bgLight,
                  border: `1px solid ${theme.isDark ? card.borderDark : card.borderLight}`,
                  boxShadow: theme.isDark
                    ? 'inset 0 1px 0 rgba(255,255,255,0.06)'
                    : '0 4px 12px -8px rgba(28,25,23,0.12)',
                }}
              >
                <span
                  className="font-display text-sm font-bold leading-snug truncate w-full"
                  style={{ color: theme.isDark ? card.titleDark : card.titleLight }}
                >
                  {card.title}
                </span>
                <span
                  className="mt-1 font-mono-num text-[11px] leading-none truncate w-full"
                  style={{ color: theme.studioTextMuted }}
                >
                  {card.subtitle}
                </span>
              </button>
            ))}
          </div>

          {/* 3. Satır: İmza Atölye Ahenk Çubuğu (Tema + Malzeme + Ses) */}
          <div
            className="w-full flex flex-wrap items-center justify-between gap-3 px-3.5 py-2.5 rounded-2xl"
            style={{
              backgroundColor: theme.isDark ? 'rgba(255,255,255,0.04)' : theme.panelSurface,
              border: `1px solid ${theme.isDark ? 'rgba(255,255,255,0.13)' : theme.panelBorder}`,
              boxShadow: theme.isDark
                ? '0 10px 26px -14px rgba(0,0,0,0.5), inset 0 1px 0 rgba(255,255,255,0.05)'
                : '0 8px 20px -12px rgba(28,25,23,0.12)',
            }}
          >
            <div className="flex items-center gap-3 min-w-0">
              {/* Çift üst üste tema + malzeme numunesi */}
              <div className="relative flex items-center shrink-0 w-12 h-8" aria-hidden="true">
                <span
                  className="absolute left-0 w-7 h-7 rounded-lg border"
                  style={{
                    background: `linear-gradient(145deg, ${theme.chassisFrom}, ${theme.chassisTo})`,
                    borderColor: theme.chassisBorder,
                  }}
                />
                <span
                  className="absolute left-4 w-7 h-7 rounded-lg border shadow-md"
                  style={{
                    background: `linear-gradient(135deg, ${palette.swatchA}, ${palette.swatchB})`,
                    borderColor: 'rgba(255,255,255,0.4)',
                  }}
                />
              </div>
              <div className="min-w-0">
                <div className="text-xs sm:text-sm font-bold leading-tight truncate">
                  {theme.label} · {palette.label}
                </div>
                <div className="text-[11px] leading-tight mt-0.5 truncate" style={{ color: theme.studioTextMuted }}>
                  Ses Profili: {soundLabel}
                </div>
              </div>
            </div>

            <div className="flex items-center gap-1.5 shrink-0">
              <button
                type="button"
                onClick={onCycleHarmony}
                className="flex items-center gap-1.5 h-9 px-3 rounded-xl text-xs font-semibold transition-transform active:scale-95 whitespace-nowrap"
                style={{
                  backgroundColor: theme.isDark ? 'rgba(255,255,255,0.06)' : theme.panelWell,
                  border: `1px solid ${theme.isDark ? 'rgba(255,255,255,0.16)' : theme.panelBorder}`,
                }}
              >
                <Sparkles className="w-3.5 h-3.5" style={{ color: theme.sliderFrom }} />
                <span>Ahenk</span>
              </button>
              <button
                type="button"
                onClick={onOpenSettings}
                className="flex items-center gap-1 h-9 px-3 rounded-xl text-xs font-semibold transition-transform active:scale-95 whitespace-nowrap"
                style={{
                  backgroundColor: theme.isDark ? 'rgba(255,255,255,0.06)' : theme.panelWell,
                  border: `1px solid ${theme.isDark ? 'rgba(255,255,255,0.16)' : theme.panelBorder}`,
                }}
              >
                <span>Özelleştir</span>
                <ChevronDown className="w-3.5 h-3.5" />
              </button>
            </div>
          </div>
        </div>

        {/* Sağ bölge: Etkileşimli ışıklı 4×4 mimari şehir vitrini */}
        <div
          className="relative p-2.5 sm:p-3 rounded-[22px] select-none shrink-0"
          style={{
            background: `linear-gradient(145deg, ${theme.chassisFrom} 0%, ${theme.chassisVia} 55%, ${theme.chassisTo} 100%)`,
            border: `1.5px solid ${theme.chassisBorder}`,
            boxShadow:
              '0 26px 60px -18px rgba(0,0,0,0.44), inset 0 1px 0 rgba(255,255,255,0.28)',
          }}
        >
          <div
            className="grid grid-cols-4 gap-1.5 sm:gap-2 p-2 sm:p-2.5 rounded-2xl"
            style={{
              backgroundColor: theme.cavityBg,
              border: `1.5px solid ${theme.cavityBorder}`,
              boxShadow: theme.isDark
                ? 'inset 0 8px 22px rgba(0,0,0,0.74)'
                : 'inset 0 5px 14px rgba(56,42,24,0.16)',
            }}
          >
            {SHOWCASE_GRID.map((row, r) =>
              row.map((val, c) => {
                const isLit = hoverIdx !== null && (hoverIdx.r === r || hoverIdx.c === c);
                const isExact = hoverIdx?.r === r && hoverIdx?.c === c;
                return (
                  <button
                    key={`${r}-${c}`}
                    type="button"
                    aria-label={`${val} katlı örnek bina`}
                    onMouseEnter={() => setHoverIdx({ r, c })}
                    onMouseLeave={() => setHoverIdx(null)}
                    onClick={() => setHoverIdx(isExact ? null : { r, c })}
                    className="w-15 h-15 sm:w-18 sm:h-18 rounded-xl transition-transform duration-150 overflow-hidden"
                    style={{
                      backgroundColor: isLit ? theme.socketHoverBg : theme.socketBg,
                      border: `1.5px solid ${isExact ? theme.sliderFrom : theme.socketBorder}`,
                      transform: isExact ? 'translateY(-3px) scale(1.04)' : 'none',
                    }}
                  >
                    <SkyscraperSvg
                      height={val}
                      maxHeight={4}
                      paletteId={paletteId}
                      seed={r * 13 + c * 7}
                      showNumber={false}
                      showFloorSlots
                      isLightBoard={!theme.isDark}
                    />
                  </button>
                );
              })
            )}
          </div>
          <div
            className="mt-2.5 text-center text-xs font-mono-num font-medium"
            style={{
              color: theme.isDark ? '#F5EBD8' : '#24160A',
              textShadow: theme.isDark
                ? '0 1px 2px rgba(0,0,0,0.5)'
                : '0 1px 0 rgba(255,255,255,0.42)',
            }}
          >
            {hoverIdx
              ? `Satır ${hoverIdx.r + 1}, Sütun ${hoverIdx.c + 1} · ${SHOWCASE_GRID[hoverIdx.r][hoverIdx.c]} katlı kule`
              : '4×4 Geçerli Şehir Silueti · Üzerine Gel'}
          </div>
        </div>
      </div>

      <footer
        className="relative z-10 pt-5 text-center text-xs font-medium"
        style={{ color: theme.studioTextMuted }}
      >
        Oklar Seç · 1–6 Yerleştir · N Not · Ctrl+Z Geri Al · H İpucu · P Duraklat
      </footer>
    </main>
  );
};
