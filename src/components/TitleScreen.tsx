import React, { useMemo, useState } from 'react';
import {
  ArrowRight,
  BookOpen,
  Calendar,
  Compass,
  Grid3X3,
  Layers,
  Maximize2,
  Minimize2,
  SlidersHorizontal,
  Sparkles,
} from 'lucide-react';
import { SOUND_PROFILE_LABELS } from '../core/audio';
import {
  BUILDING_STYLE_ORDER,
  BUILDING_STYLES,
  type BuildingStyleId,
  MATERIAL_PALETTE_ORDER,
  MATERIAL_PALETTES,
  type MaterialPaletteId,
  type SoundProfileId,
  STUDIO_THEME_ORDER,
  STUDIO_THEMES,
  type StudioThemeId,
  type StudioThemeTokens,
} from '../core/themes';
import type { BoardSize, DifficultyId } from '../game/types';
import { BrandLogo } from './BrandLogo';
import { SkyscraperSvg } from './SkyscraperSvg';
import { HERITAGE_META, StudioBackdrop } from './StudioBackdrop';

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
  onSelectTheme: (themeId: StudioThemeId) => void;
  onSelectPalette: (paletteId: MaterialPaletteId) => void;
  buildingStyle: BuildingStyleId;
  onSelectBuildingStyle: (styleId: BuildingStyleId) => void;
  dailyCompletedToday?: boolean;
  dailyStreak?: number;
  isFullscreen?: boolean;
  onToggleFullscreen?: () => void;
}

const SHOWCASE_GRID = [
  [2, 1, 4, 3],
  [1, 4, 3, 2],
  [4, 3, 2, 1],
  [3, 2, 1, 4],
];

function countVisible(line: number[]): number {
  let max = 0;
  let visible = 0;
  for (const h of line) {
    if (h > max) {
      max = h;
      visible += 1;
    }
  }
  return visible;
}

interface ModeCardDef {
  title: string;
  subtitle: string;
  icon: React.ReactNode;
  accentDark: string;
  accentLight: string;
  bgDark: string;
  borderDark: string;
  bgLight: string;
  borderLight: string;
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
  onSelectTheme,
  onSelectPalette,
  buildingStyle,
  onSelectBuildingStyle,
  dailyCompletedToday = false,
  dailyStreak = 0,
  isFullscreen = false,
  onToggleFullscreen,
}) => {
  const [hoverIdx, setHoverIdx] = useState<{ r: number; c: number } | null>(null);
  const [hoveredThemeId, setHoveredThemeId] = useState<StudioThemeId | null>(null);

  const palette = MATERIAL_PALETTES[paletteId] ?? MATERIAL_PALETTES.natural;
  const soundLabel = SOUND_PROFILE_LABELS[soundProfile] ?? soundProfile;
  const activeMeta = HERITAGE_META[theme.id] ?? HERITAGE_META.walnut;
  const displayedMeta = hoveredThemeId ? HERITAGE_META[hoveredThemeId] : activeMeta;
  const displayedThemeName = hoveredThemeId
    ? STUDIO_THEMES[hoveredThemeId].label
    : theme.label;

  // 4×4 örnek şehrin gerçek görüş ipuçlarını hesapla
  const showcaseClues = useMemo(() => {
    const n = SHOWCASE_GRID.length;
    const top = Array.from({ length: n }, (_, c) =>
      countVisible(SHOWCASE_GRID.map((row) => row[c]))
    );
    const bottom = Array.from({ length: n }, (_, c) =>
      countVisible([...SHOWCASE_GRID.map((row) => row[c])].reverse())
    );
    const left = SHOWCASE_GRID.map((row) => countVisible(row));
    const right = SHOWCASE_GRID.map((row) => countVisible([...row].reverse()));
    return { top, bottom, left, right };
  }, []);

  const perSizeCount = Math.round(totalCatalogCount / 3);
  const cards: ModeCardDef[] = [
    {
      title: '4×4 Başlangıç',
      subtitle: `Hızlı Isınma · ${perSizeCount}`,
      icon: <Grid3X3 className="w-4 h-4" />,
      accentDark: '#FF9E78',
      accentLight: '#A83516',
      bgDark: 'linear-gradient(155deg, rgba(164, 62, 34, 0.30), rgba(102, 36, 20, 0.16))',
      borderDark: 'rgba(244, 134, 92, 0.44)',
      bgLight: 'linear-gradient(155deg, rgba(217, 78, 40, 0.14), rgba(217, 78, 40, 0.05))',
      borderLight: 'rgba(217, 78, 40, 0.30)',
      onClick: () => onQuickPlay(4, 'beginner'),
    },
    {
      title: '5×5 Orta',
      subtitle: `Klasik Denge · ${perSizeCount}`,
      icon: <Layers className="w-4 h-4" />,
      accentDark: '#7EE8E0',
      accentLight: '#0F635C',
      bgDark: 'linear-gradient(155deg, rgba(24, 128, 124, 0.30), rgba(16, 76, 76, 0.16))',
      borderDark: 'rgba(84, 214, 204, 0.42)',
      bgLight: 'linear-gradient(155deg, rgba(20, 148, 140, 0.13), rgba(20, 148, 140, 0.04))',
      borderLight: 'rgba(20, 132, 126, 0.30)',
      onClick: () => onQuickPlay(5, 'medium'),
    },
    {
      title: '6×6 Uzman',
      subtitle: `Büyük Şehir · ${perSizeCount}`,
      icon: <Compass className="w-4 h-4" />,
      accentDark: '#B8D0FA',
      accentLight: '#1E3A6E',
      bgDark: 'linear-gradient(155deg, rgba(56, 86, 146, 0.32), rgba(32, 50, 92, 0.16))',
      borderDark: 'rgba(148, 182, 240, 0.40)',
      bgLight: 'linear-gradient(155deg, rgba(46, 78, 138, 0.13), rgba(46, 78, 138, 0.04))',
      borderLight: 'rgba(46, 78, 138, 0.28)',
      onClick: () => onQuickPlay(6, 'expert'),
    },
    {
      title: 'Günün Bulmacası',
      subtitle: dailyCompletedToday
        ? dailyStreak > 1
          ? `Tamamlandı · ${dailyStreak} Gün Seri`
          : 'Bugün Tamamlandı ✓'
        : dailyStreak > 0
        ? `Bugünün Seçimi · ${dailyStreak} Gün Seri`
        : 'Bugünün Seçimi',
      icon: <Calendar className="w-4 h-4" />,
      accentDark: '#F6D37C',
      accentLight: '#855306',
      bgDark: 'linear-gradient(155deg, rgba(162, 118, 34, 0.28), rgba(92, 66, 18, 0.14))',
      borderDark: 'rgba(238, 198, 96, 0.42)',
      bgLight: 'linear-gradient(155deg, rgba(204, 146, 36, 0.14), rgba(204, 146, 36, 0.04))',
      borderLight: 'rgba(184, 128, 28, 0.32)',
      onClick: onPlayDaily,
    },
    {
      title: 'Görsel Öğretici',
      subtitle: `${completedCount}/${totalCatalogCount} Çözüldü`,
      icon: <BookOpen className="w-4 h-4" />,
      accentDark: '#9CE6B4',
      accentLight: '#1B5E3A',
      bgDark: 'linear-gradient(155deg, rgba(38, 112, 72, 0.28), rgba(20, 68, 44, 0.14))',
      borderDark: 'rgba(116, 214, 152, 0.38)',
      bgLight: 'linear-gradient(155deg, rgba(42, 136, 86, 0.13), rgba(42, 136, 86, 0.04))',
      borderLight: 'rgba(42, 128, 82, 0.28)',
      onClick: onOpenTutorial,
    },
    {
      title: 'Bulmaca Arşivi',
      subtitle: 'Katalog · Özel Tahta',
      icon: <Sparkles className="w-4 h-4" />,
      accentDark: '#E6BEF8',
      accentLight: '#5C2678',
      bgDark: 'linear-gradient(155deg, rgba(112, 56, 146, 0.28), rgba(66, 32, 88, 0.14))',
      borderDark: 'rgba(202, 148, 238, 0.38)',
      bgLight: 'linear-gradient(155deg, rgba(124, 58, 156, 0.12), rgba(124, 58, 156, 0.04))',
      borderLight: 'rgba(118, 56, 148, 0.28)',
      onClick: onOpenCatalog,
    },
  ];

  // Kültür ve malzeme renklerinden beslenen yumuşak ambient ışık havuzu
  const auroraBg = theme.isDark
    ? `radial-gradient(ellipse 52% 48% at 18% 22%, ${theme.swatchAccent}26, transparent 70%), radial-gradient(ellipse 46% 42% at 84% 26%, ${palette.swatchA}24, transparent 72%), radial-gradient(ellipse 48% 40% at 62% 88%, ${palette.swatchB}22, transparent 70%)`
    : `radial-gradient(ellipse 54% 48% at 16% 18%, ${theme.swatchAccent}26, transparent 72%), radial-gradient(ellipse 48% 44% at 84% 22%, ${palette.swatchA}22, transparent 72%), radial-gradient(ellipse 48% 40% at 58% 88%, ${palette.swatchB}1C, transparent 70%)`;

  const clueColor = (active: boolean) => {
    if (active) return theme.isDark ? '#FFE8A3' : theme.rulerTextActive;
    return theme.isDark ? 'rgba(245,235,216,0.68)' : 'rgba(58,40,22,0.72)';
  };

  const glassBg = theme.isDark ? 'rgba(255,255,255,0.045)' : 'rgba(255,255,255,0.72)';
  const glassBorder = theme.isDark ? 'rgba(255,255,255,0.13)' : theme.panelBorder;

  return (
    <main
      className="studio-safe-shell relative min-h-full w-full flex flex-col justify-between overflow-x-hidden overflow-y-auto"
      style={{
        backgroundColor: theme.studioBg,
        backgroundImage: theme.studioRadial,
        color: theme.studioTextPrimary,
      }}
    >
      {/* 6 kıta / 11 kültür belirgin arka plan deseni */}
      <StudioBackdrop theme={theme} variant="showcase" />

      {/* Aktif kültür & malzeme renklerinden beslenen yumuşak ışık şöleni */}
      <div
        aria-hidden="true"
        className="fixed inset-0 pointer-events-none select-none transition-opacity duration-500"
        style={{ zIndex: 0, backgroundImage: auroraBg }}
      />

      {/* Tek satırlı 3 bölgeli üst çubuk */}
      <header className="relative z-20 w-full max-w-7xl mx-auto flex items-center justify-between gap-4 sm:gap-8 px-4 sm:px-8 pt-4 pb-2 sm:pt-5 sm:pb-3">
        {/* Bölge 1: Marka */}
        <div className="flex items-center gap-2.5 shrink-0">
          <BrandLogo theme={theme} palette={palette} className="w-9 h-9 sm:w-10 sm:h-10" />
          <span className="font-display text-lg sm:text-xl font-bold tracking-tight whitespace-nowrap">
            Gökdelenler
          </span>
        </div>

        {/* Bölge 2: Sade metin bağlantıları */}
        <nav
          aria-label="Ana menü"
          className="hidden md:flex items-center gap-7 text-sm font-medium"
          style={{ color: theme.studioTextMuted }}
        >
          <button
            type="button"
            onClick={onOpenTutorial}
            className="whitespace-nowrap shrink-0 transition-colors hover:underline underline-offset-4 cursor-pointer"
            style={{ color: theme.studioTextPrimary }}
          >
            Öğretici
          </button>
          <button
            type="button"
            onClick={onOpenCatalog}
            className="whitespace-nowrap shrink-0 transition-colors hover:underline underline-offset-4 cursor-pointer"
            style={{ color: theme.studioTextPrimary }}
          >
            Seviyeler
          </button>
          <button
            type="button"
            onClick={onPlayDaily}
            className="whitespace-nowrap shrink-0 transition-colors hover:underline underline-offset-4 cursor-pointer"
            style={{ color: theme.studioTextPrimary }}
          >
            Günün Bulmacası
          </button>
        </nav>

        {/* Bölge 3: Eylem düğmeleri */}
        <div className="flex items-center gap-2 shrink-0">
          {onToggleFullscreen && (
            <button
              type="button"
              onClick={onToggleFullscreen}
              aria-label={isFullscreen ? 'Tam ekrandan çık' : 'Tam ekran'}
              title={isFullscreen ? 'Tam ekrandan çık (F)' : 'Tam ekran (F)'}
              className="flex items-center justify-center w-9 h-9 rounded-xl transition-transform active:scale-95 cursor-pointer"
              style={{
                backgroundColor: glassBg,
                border: `1px solid ${glassBorder}`,
                color: theme.studioTextPrimary,
              }}
            >
              {isFullscreen ? <Minimize2 className="w-4 h-4" /> : <Maximize2 className="w-4 h-4" />}
            </button>
          )}
          <button
            type="button"
            onClick={onOpenSettings}
            className="flex items-center gap-1.5 h-9 px-3.5 rounded-xl text-xs sm:text-sm font-semibold transition-transform active:scale-95 whitespace-nowrap cursor-pointer"
            style={{
              backgroundColor: glassBg,
              border: `1px solid ${glassBorder}`,
              color: theme.studioTextPrimary,
            }}
          >
            <SlidersHorizontal className="w-3.5 h-3.5" style={{ color: theme.swatchAccent }} />
            <span>Ayarlar</span>
          </button>
        </div>
      </header>

      {/* Ana sahne */}
      <div className="relative z-10 flex-1 w-full max-w-7xl mx-auto flex flex-col justify-center px-4 sm:px-8 py-4 sm:py-6 gap-6 lg:gap-8">
        {/* Üst iki sütunlu kahraman vitrin */}
        <div className="grid grid-cols-1 lg:grid-cols-12 items-center gap-8 lg:gap-10">
          {/* Sol sütun: Başlık, eylemler ve mücevher tonlu mod matrisi */}
          <div className="lg:col-span-7 flex flex-col items-center lg:items-start text-center lg:text-left">
            <div
              className="flex flex-wrap items-center justify-center lg:justify-start gap-x-2 gap-y-0.5 text-xs font-medium tracking-wide mb-2.5"
              style={{ color: theme.studioTextMuted }}
            >
              <span>6 Kıta</span>
              <span aria-hidden="true">·</span>
              <span>11 Kültür Mirası</span>
              <span aria-hidden="true">·</span>
              <span className="font-mono-num">{totalCatalogCount} Tek Çözümlü Bulmaca</span>
            </div>

            <h1
              className="font-display font-bold tracking-tight leading-[0.98]"
              style={{
                fontSize: 'clamp(2.75rem, 5.2vw, 4.5rem)',
                textWrap: 'balance',
                color: theme.studioTextPrimary,
                textShadow: theme.isDark
                  ? `0 10px 36px ${theme.swatchAccent}30`
                  : '0 2px 14px rgba(255,255,255,0.65)',
              }}
            >
              Gökdelenler
            </h1>

            <p
              className="mt-2.5 max-w-2xl text-sm sm:text-base font-medium leading-relaxed"
              style={{ color: theme.studioTextMuted, textWrap: 'balance' }}
            >
              <span style={{ color: theme.studioTextPrimary, fontWeight: 600 }}>
                {activeMeta.region} · {activeMeta.culture}
              </span>
              <span aria-hidden="true"> — </span>
              <span>{activeMeta.motif}.</span>
            </p>

            {/* İkili ana eylem */}
            <div className="w-full max-w-xl grid grid-cols-1 sm:grid-cols-2 gap-3 mt-5 mb-4">
              <button
                type="button"
                onClick={hasSavedSession ? onContinue : onStart}
                data-start="true"
                className="flex items-center justify-center gap-2.5 h-14 px-6 rounded-2xl font-display font-bold text-base sm:text-lg transition-transform duration-150 hover:-translate-y-0.5 active:scale-[0.98] whitespace-nowrap cursor-pointer"
                style={{
                  background: `linear-gradient(135deg, ${theme.semantic.primary} 0%, ${theme.semantic.primaryHover} 100%)`,
                  color: theme.semantic.primaryText,
                  boxShadow:
                    '0 16px 36px -12px rgba(217, 78, 40, 0.68), inset 0 1px 0 rgba(255,255,255,0.28)',
                }}
              >
                <span>
                  {hasSavedSession
                    ? `Devam${savedLabel ? ` · ${savedLabel}` : ''}`
                    : 'Oyuna Başla'}
                </span>
                <ArrowRight className="w-5 h-5 shrink-0" />
              </button>

              <button
                type="button"
                onClick={onOpenCatalog}
                className="flex items-center justify-center gap-2 h-14 px-6 rounded-2xl font-display font-semibold text-base sm:text-lg transition-all duration-150 hover:-translate-y-0.5 active:scale-[0.98] whitespace-nowrap cursor-pointer"
                style={{
                  backgroundColor: glassBg,
                  color: theme.studioTextPrimary,
                  border: `1px solid ${glassBorder}`,
                  boxShadow: theme.isDark
                    ? 'inset 0 1px 0 rgba(255,255,255,0.08)'
                    : '0 8px 22px -12px rgba(28,25,23,0.16)',
                  backdropFilter: 'blur(8px)',
                }}
              >
                <span>Seviyeler (1–{totalCatalogCount})</span>
              </button>
            </div>

            {/* 3×2 mücevher tonlu mod matrisi */}
            <div className="w-full max-w-xl grid grid-cols-2 sm:grid-cols-3 gap-2.5">
              {cards.map((card) => (
                <button
                  key={card.title}
                  type="button"
                  onClick={card.onClick}
                  className="group flex flex-col items-start justify-between gap-2 p-3 sm:p-3.5 rounded-2xl text-left transition-transform duration-150 hover:-translate-y-0.5 active:scale-[0.97] cursor-pointer"
                  style={{
                    backgroundImage: theme.isDark ? card.bgDark : card.bgLight,
                    border: `1px solid ${theme.isDark ? card.borderDark : card.borderLight}`,
                    boxShadow: theme.isDark
                      ? 'inset 0 1px 0 rgba(255,255,255,0.09)'
                      : '0 6px 16px -10px rgba(28,25,23,0.12), inset 0 1px 0 rgba(255,255,255,0.6)',
                    backdropFilter: 'blur(6px)',
                  }}
                >
                  <div
                    className="flex items-center gap-1.5 sm:gap-2 w-full"
                    style={{ color: theme.isDark ? card.accentDark : card.accentLight }}
                  >
                    <span className="shrink-0 transition-transform duration-150 group-hover:scale-110">
                      {card.icon}
                    </span>
                    <span className="font-display text-[12.5px] sm:text-sm font-bold leading-tight whitespace-nowrap">
                      {card.title}
                    </span>
                  </div>
                  <span
                    className="font-mono-num text-[11px] leading-none truncate w-full"
                    style={{ color: theme.studioTextMuted }}
                  >
                    {card.subtitle}
                  </span>
                </button>
              ))}
            </div>
          </div>

          {/* Sağ sütun: Gerçek görüş ipuçlu 4×4 yaşayan şehir vitrini */}
          <div className="lg:col-span-5 flex flex-col items-center">
            <div
              className="relative p-3 sm:p-4 rounded-[26px] select-none transition-colors duration-300"
              style={{
                background: `linear-gradient(150deg, ${theme.chassisFrom} 0%, ${theme.chassisVia} 52%, ${theme.chassisTo} 100%)`,
                border: `1.5px solid ${theme.chassisBorder}`,
                boxShadow: theme.isDark
                  ? `0 30px 70px -22px rgba(0,0,0,0.65), 0 0 42px -18px ${theme.swatchAccent}40, inset 0 1px 0 rgba(255,255,255,0.28)`
                  : '0 26px 56px -22px rgba(48,32,16,0.28), inset 0 1px 0 rgba(255,255,255,0.58)',
              }}
            >
              {/* Üst ipucu sırası */}
              <div className="grid grid-cols-[20px_repeat(4,1fr)_20px] gap-1.5 items-center mb-1">
                <span />
                {showcaseClues.top.map((n, c) => {
                  const active = hoverIdx?.c === c;
                  return (
                    <span
                      key={`t-${c}`}
                      className="text-center font-mono-num text-xs font-bold transition-transform duration-150"
                      style={{
                        color: clueColor(active),
                        transform: active ? 'scale(1.22)' : 'scale(1)',
                      }}
                    >
                      {n}
                    </span>
                  );
                })}
                <span />
              </div>

              {/* Orta blok: Sol ipucu + 4×4 gökdelen yuvaları + Sağ ipucu */}
              <div className="grid grid-cols-[20px_1fr_20px] gap-1.5 items-center">
                <div className="flex flex-col justify-around h-full">
                  {showcaseClues.left.map((n, r) => {
                    const active = hoverIdx?.r === r;
                    return (
                      <span
                        key={`l-${r}`}
                        className="text-center font-mono-num text-xs font-bold transition-transform duration-150"
                        style={{
                          color: clueColor(active),
                          transform: active ? 'scale(1.22)' : 'scale(1)',
                        }}
                      >
                        {n}
                      </span>
                    );
                  })}
                </div>

                <div
                  className="grid grid-cols-4 gap-1.5 sm:gap-2 p-2 sm:p-2.5 rounded-2xl"
                  style={{
                    backgroundColor: theme.cavityBg,
                    border: `1.5px solid ${theme.cavityBorder}`,
                    boxShadow: theme.isDark
                      ? 'inset 0 8px 22px rgba(0,0,0,0.72)'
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
                          className="w-14 h-14 sm:w-18 sm:h-18 rounded-xl transition-transform duration-150 overflow-hidden cursor-pointer"
                          style={{
                            backgroundColor: isLit ? theme.socketHoverBg : theme.socketBg,
                            border: `1.5px solid ${isExact ? theme.sliderFrom : theme.socketBorder}`,
                            transform: isExact ? 'translateY(-4px) scale(1.06)' : 'none',
                            boxShadow: isExact ? `0 10px 20px -8px ${theme.swatchAccent}80` : 'none',
                          }}
                        >
                          <SkyscraperSvg
                            height={val}
                            maxHeight={4}
                            paletteId={paletteId}
                            buildingStyle={buildingStyle}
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

                <div className="flex flex-col justify-around h-full">
                  {showcaseClues.right.map((n, r) => {
                    const active = hoverIdx?.r === r;
                    return (
                      <span
                        key={`r-${r}`}
                        className="text-center font-mono-num text-xs font-bold transition-transform duration-150"
                        style={{
                          color: clueColor(active),
                          transform: active ? 'scale(1.22)' : 'scale(1)',
                        }}
                      >
                        {n}
                      </span>
                    );
                  })}
                </div>
              </div>

              {/* Alt ipucu sırası */}
              <div className="grid grid-cols-[20px_repeat(4,1fr)_20px] gap-1.5 items-center mt-1">
                <span />
                {showcaseClues.bottom.map((n, c) => {
                  const active = hoverIdx?.c === c;
                  return (
                    <span
                      key={`b-${c}`}
                      className="text-center font-mono-num text-xs font-bold transition-transform duration-150"
                      style={{
                        color: clueColor(active),
                        transform: active ? 'scale(1.22)' : 'scale(1)',
                      }}
                    >
                      {n}
                    </span>
                  );
                })}
                <span />
              </div>

              {/* Alt plaka yazısı */}
              <div
                className="mt-2 text-center text-[11px] sm:text-xs font-mono-num font-medium"
                style={{
                  color: theme.isDark ? '#F5EBD8' : '#26170A',
                  textShadow: theme.isDark
                    ? '0 1px 2px rgba(0,0,0,0.45)'
                    : '0 1px 0 rgba(255,255,255,0.48)',
                }}
              >
                {hoverIdx
                  ? `Satır ${hoverIdx.r + 1}, Sütun ${hoverIdx.c + 1} · ${SHOWCASE_GRID[hoverIdx.r][hoverIdx.c]} katlı kule`
                  : `${BUILDING_STYLES[buildingStyle].label} · ${palette.label} · Bir kuleye dokun`}
              </div>
            </div>

            {/* 8 Mimari Bina Stili Seçicisi (4×2 ızgara, doğrudan vitrin altında canlı önizlemeli!) */}
            <div
              className="mt-3 grid grid-cols-4 gap-1 p-1.5 rounded-2xl w-full max-w-[390px]"
              role="group"
              aria-label="Gökdelen mimarisi seçimi"
              style={{
                backgroundColor: glassBg,
                border: `1px solid ${glassBorder}`,
                backdropFilter: 'blur(8px)',
              }}
            >
              {BUILDING_STYLE_ORDER.map((sid) => {
                const st = BUILDING_STYLES[sid];
                const active = buildingStyle === sid;
                return (
                  <button
                    key={sid}
                    type="button"
                    aria-pressed={active}
                    onClick={() => onSelectBuildingStyle(sid)}
                    title={`${st.label} (${st.city}) — ${st.detail}`}
                    className="h-8 px-1.5 rounded-xl text-[10.5px] sm:text-[11px] font-semibold transition-all duration-150 whitespace-nowrap truncate cursor-pointer"
                    style={{
                      backgroundColor: active
                        ? theme.isDark
                          ? 'rgba(255,255,255,0.16)'
                          : theme.panelSurface
                        : 'transparent',
                      color: active ? theme.studioTextPrimary : theme.studioTextMuted,
                      border: `1px solid ${active ? theme.swatchAccent : 'transparent'}`,
                      boxShadow: active ? `0 4px 12px -6px ${theme.swatchAccent}88` : 'none',
                    }}
                  >
                    {st.label}
                  </button>
                );
              })}
            </div>
          </div>
        </div>

        {/* Alt renk şöleni: 11 Dünya Kültürü + 10 Malzeme Paleti seçicisi */}
        <section
          aria-label="Dünya kültürleri ve malzeme galerisi"
          className="w-full pt-4 space-y-3"
          style={{ borderTop: `1px solid ${glassBorder}` }}
        >
          {/* 11 Kültür Başlığı */}
          <div className="flex flex-wrap items-baseline justify-between gap-x-4 gap-y-1">
            <div className="text-xs font-semibold tracking-wide" style={{ color: theme.studioTextPrimary }}>
              Dünya Arka Planları <span style={{ color: theme.studioTextMuted, fontWeight: 500 }}>· 6 Kıta, 11 Kültür</span>
            </div>
            <div className="text-xs font-medium truncate max-w-full" style={{ color: theme.studioTextMuted }}>
              <span style={{ color: theme.studioTextPrimary, fontWeight: 600 }}>
                {displayedThemeName}
              </span>
              <span aria-hidden="true"> · </span>
              <span>
                {displayedMeta.region}: {displayedMeta.culture}
              </span>
            </div>
          </div>

          {/* 11 Kültür Madalyonu — 1440px masaüstünde 11'i de tek simetrik satırda, mobilde taşmasız kayar */}
          <div className="flex lg:flex-wrap items-center lg:justify-between gap-1.5 lg:gap-1 overflow-x-auto lg:overflow-visible no-scrollbar pb-1 snap-x">
            {STUDIO_THEME_ORDER.map((tid) => {
              const t = STUDIO_THEMES[tid];
              const meta = HERITAGE_META[tid];
              const active = tid === theme.id;
              return (
                <button
                  key={tid}
                  type="button"
                  onClick={() => onSelectTheme(tid)}
                  onMouseEnter={() => setHoveredThemeId(tid)}
                  onMouseLeave={() => setHoveredThemeId(null)}
                  title={`${t.label} — ${meta.region}: ${meta.culture}`}
                  aria-pressed={active}
                  className="snap-start shrink-0 flex items-center gap-1.5 h-8 px-2.5 lg:px-2 rounded-xl text-[11px] lg:text-[10.5px] font-medium transition-all duration-150 cursor-pointer whitespace-nowrap"
                  style={{
                    backgroundColor: active
                      ? theme.isDark
                        ? 'rgba(255,255,255,0.14)'
                        : 'rgba(255,255,255,0.94)'
                      : theme.isDark
                      ? 'rgba(255,255,255,0.045)'
                      : 'rgba(255,255,255,0.56)',
                    border: `1.5px solid ${active ? t.swatchAccent : glassBorder}`,
                    color: theme.studioTextPrimary,
                    transform: active ? 'translateY(-1px)' : 'none',
                    boxShadow: active ? `0 8px 18px -10px ${t.swatchAccent}` : 'none',
                  }}
                >
                  <span
                    className="w-3.5 h-3.5 rounded-md shrink-0 flex items-center justify-center border border-black/20"
                    style={{ backgroundColor: t.swatchHex }}
                    aria-hidden="true"
                  >
                    <span
                      className="w-1.5 h-1.5 rotate-45"
                      style={{ backgroundColor: t.swatchAccent }}
                    />
                  </span>
                  <span className={active ? 'font-bold' : ''}>{meta.shortLabel}</span>
                </button>
              );
            })}
          </div>

          {/* 10 Malzeme Paleti + Ahenk Butonu */}
          <div className="flex flex-wrap sm:flex-nowrap items-center justify-between gap-2.5">
            <div className="flex items-center gap-1.5 overflow-x-auto no-scrollbar pb-0.5 min-w-0 flex-1">
              <span
                className="text-[11px] font-semibold mr-1 shrink-0"
                style={{ color: theme.studioTextMuted }}
              >
                Kule Rengi:
              </span>
              {MATERIAL_PALETTE_ORDER.map((pid) => {
                const pal = MATERIAL_PALETTES[pid];
                const active = pid === paletteId;
                return (
                  <button
                    key={pid}
                    type="button"
                    onClick={() => onSelectPalette(pid)}
                    title={pal.label}
                    aria-label={`${pal.label} kule malzemesi`}
                    aria-pressed={active}
                    className="shrink-0 flex items-center gap-1.5 h-8 px-2 rounded-lg text-[11px] font-medium transition-all duration-150 cursor-pointer whitespace-nowrap"
                    style={{
                      backgroundColor: active
                        ? theme.isDark
                          ? 'rgba(255,255,255,0.12)'
                          : 'rgba(255,255,255,0.92)'
                        : 'transparent',
                      border: `1px solid ${active ? pal.swatchA : 'transparent'}`,
                      color: active ? theme.studioTextPrimary : theme.studioTextMuted,
                    }}
                  >
                    <span
                      className="w-4 h-4 rounded-full shrink-0 border border-black/15"
                      style={{
                        background: `linear-gradient(135deg, ${pal.swatchA} 0%, ${pal.swatchB} 100%)`,
                      }}
                      aria-hidden="true"
                    />
                    <span className={active ? 'font-bold' : ''}>{pal.label}</span>
                  </button>
                );
              })}
            </div>

            <button
              type="button"
              onClick={onCycleHarmony}
              className="shrink-0 flex items-center gap-1.5 h-8 px-3 rounded-xl text-xs font-semibold transition-transform active:scale-95 whitespace-nowrap cursor-pointer"
              style={{
                backgroundColor: glassBg,
                border: `1px solid ${glassBorder}`,
                color: theme.studioTextPrimary,
              }}
            >
              <Sparkles className="w-3.5 h-3.5" style={{ color: theme.swatchAccent }} />
              <span>Ahenk</span>
            </button>
          </div>
        </section>
      </div>

      <footer
        className="relative z-10 pb-3 pt-1 px-4 text-center text-[11px] font-medium"
        style={{ color: theme.studioTextMuted }}
      >
        Oklar Seç · 1–6 Yerleştir · N Not · Ctrl+Z Geri Al · H İpucu · P Duraklat
      </footer>
    </main>
  );
};
