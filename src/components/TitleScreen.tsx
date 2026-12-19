import React, { useState } from 'react';
import { BookOpen, Play, RotateCcw } from 'lucide-react';
import type { MaterialPaletteId, StudioThemeTokens } from '../core/themes';
import { SkyscraperSvg } from './SkyscraperSvg';

interface TitleScreenProps {
  theme: StudioThemeTokens;
  paletteId: MaterialPaletteId;
  hasSavedSession: boolean;
  savedLabel: string | null;
  onStart: () => void;
  onContinue: () => void;
  onOpenTutorial: () => void;
}

const SHOWCASE_GRID = [
  [2, 1, 4, 3],
  [3, 4, 2, 1],
  [4, 2, 3, 1],
  [1, 3, 2, 4],
];

export const TitleScreen: React.FC<TitleScreenProps> = ({
  theme,
  paletteId,
  hasSavedSession,
  savedLabel,
  onStart,
  onContinue,
  onOpenTutorial,
}) => {
  const [hoverIdx, setHoverIdx] = useState<{ r: number; c: number } | null>(null);

  return (
    <main
      className="studio-safe-shell min-h-full w-full flex flex-col justify-between overflow-x-hidden overflow-y-auto px-5 py-6 sm:px-8 sm:py-10"
      style={{ backgroundColor: theme.studioBg, color: theme.studioTextPrimary }}
    >
      <div className="flex-1 w-full max-w-5xl mx-auto flex flex-col lg:flex-row items-center justify-center gap-10 lg:gap-16">
        {/* Sol bölge: Özel SVG amblem, başlık ve ana eylemler */}
        <div className="w-full max-w-md flex flex-col items-center lg:items-start text-center lg:text-left">
          <div className="mb-5 flex items-center gap-3.5">
            <svg
              viewBox="0 0 64 64"
              className="w-14 h-14 shrink-0"
              aria-hidden="true"
            >
              <rect
                x="2"
                y="2"
                width="60"
                height="60"
                rx="14"
                fill={theme.chassisVia}
                stroke={theme.chassisBorder}
                strokeWidth="2"
              />
              <rect x="12" y="34" width="9" height="18" rx="1.5" fill={theme.sliderTo} />
              <rect x="23" y="20" width="10" height="32" rx="1.5" fill={theme.sliderFrom} />
              <rect x="35" y="12" width="11" height="40" rx="1.5" fill={theme.sliderVia} />
              <rect x="48" y="27" width="8" height="25" rx="1.5" fill={theme.rulerTextInside} opacity="0.85" />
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
                4×4 · 5×5 · 6×6 Mantık Atölyesi
              </p>
            </div>
          </div>

          <p
            className="text-sm sm:text-base leading-relaxed max-w-sm"
            style={{ color: theme.studioTextMuted }}
          >
            Her satır ve sütunda yükseklikleri tekrarsız yerleştir, dört kenardan görünen binaları
            say ve tek çözümlü şehir siluetini tamamla.
          </p>

          <div className="mt-7 w-full max-w-xs flex flex-col gap-3">
            {hasSavedSession && (
              <button
                type="button"
                onClick={onContinue}
                data-start="true"
                className="flex items-center justify-center gap-2.5 w-full px-5 py-3.5 rounded-xl font-semibold text-sm sm:text-base transition-transform duration-150 active:scale-[0.98]"
                style={{
                  backgroundColor: theme.semantic.primary,
                  color: theme.semantic.primaryText,
                  boxShadow: '0 10px 24px -10px rgba(217,78,40,0.6)',
                }}
              >
                <RotateCcw className="w-4 h-4 shrink-0" />
                <span>Devam Et{savedLabel ? ` · ${savedLabel}` : ''}</span>
              </button>
            )}

            <button
              type="button"
              onClick={onStart}
              data-start={!hasSavedSession ? 'true' : undefined}
              className="flex items-center justify-center gap-2.5 w-full px-5 py-3.5 rounded-xl font-semibold text-sm sm:text-base transition-transform duration-150 active:scale-[0.98]"
              style={
                hasSavedSession
                  ? {
                      backgroundColor: theme.panelSurface,
                      color: theme.studioTextPrimary,
                      border: `1px solid ${theme.panelBorder}`,
                    }
                  : {
                      backgroundColor: theme.semantic.primary,
                      color: theme.semantic.primaryText,
                      boxShadow: '0 10px 24px -10px rgba(217,78,40,0.6)',
                    }
              }
            >
              <Play className="w-4 h-4 fill-current shrink-0" />
              <span>{hasSavedSession ? 'Yeni Oyun Başlat' : 'Oyuna Başla'}</span>
            </button>

            <button
              type="button"
              onClick={onOpenTutorial}
              className="flex items-center justify-center gap-2 w-full px-5 py-3 rounded-xl font-semibold text-sm transition-colors duration-150"
              style={{
                backgroundColor: theme.panelSurface,
                color: theme.studioTextPrimary,
                border: `1px solid ${theme.panelBorder}`,
              }}
            >
              <BookOpen className="w-4 h-4 shrink-0" />
              <span>Görsel Öğretici</span>
            </button>
          </div>
        </div>

        {/* Sağ bölge: Etkileşimli minyatür 4×4 şehir vitrini */}
        <div
          className="relative p-4 sm:p-5 rounded-[24px] select-none"
          style={{
            background: `linear-gradient(145deg, ${theme.chassisFrom} 0%, ${theme.chassisVia} 55%, ${theme.chassisTo} 100%)`,
            border: `1.5px solid ${theme.chassisBorder}`,
            boxShadow:
              '0 28px 60px -18px rgba(24,16,10,0.45), inset 0 1px 0 rgba(255,255,255,0.22)',
          }}
        >
          <div
            className="grid grid-cols-4 gap-2 p-2.5 sm:p-3 rounded-2xl"
            style={{
              backgroundColor: theme.cavityBg,
              border: `1.5px solid ${theme.cavityBorder}`,
              boxShadow: 'inset 0 6px 18px rgba(0,0,0,0.72)',
            }}
          >
            {SHOWCASE_GRID.map((row, r) =>
              row.map((val, c) => {
                const isLit =
                  hoverIdx !== null && (hoverIdx.r === r || hoverIdx.c === c);
                const isExact = hoverIdx?.r === r && hoverIdx?.c === c;
                return (
                  <button
                    key={`${r}-${c}`}
                    type="button"
                    aria-label={`${val} katlı örnek bina`}
                    onMouseEnter={() => setHoverIdx({ r, c })}
                    onMouseLeave={() => setHoverIdx(null)}
                    onClick={() => setHoverIdx(isExact ? null : { r, c })}
                    className="w-14 h-14 sm:w-16 sm:h-16 p-1 rounded-lg transition-transform duration-150"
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
                      showNumber
                    />
                  </button>
                );
              })
            )}
          </div>
          <div
            className="mt-2.5 text-center text-xs font-mono-num"
            style={{ color: theme.rulerTextActive }}
          >
            {hoverIdx
              ? `Örnek: ${hoverIdx.r + 1}. satır, ${hoverIdx.c + 1}. sütun · ${SHOWCASE_GRID[hoverIdx.r][hoverIdx.c]} katlı`
              : 'İpucu · Yüksek bina küçüğü gizler'}
          </div>
        </div>
      </div>

      {/* Alt düz kontrol özeti */}
      <footer
        className="pt-6 text-center text-xs font-medium"
        style={{ color: theme.studioTextMuted }}
      >
        Oklar Seç · 1–6 Yerleştir · N Not · Ctrl+Z Geri Al · H İpucu · P Duraklat
      </footer>
    </main>
  );
};
