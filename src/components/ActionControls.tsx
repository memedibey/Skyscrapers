import React from 'react';
import {
  Building2,
  CheckCircle2,
  Eraser,
  Eye,
  Lightbulb,
  Pencil,
  Redo2,
  RotateCcw,
  Undo2,
} from 'lucide-react';
import type { MaterialPaletteId, StudioThemeTokens } from '../core/themes';
import type { BoardSize } from '../game/types';
import { SkyscraperSvg } from './SkyscraperSvg';

export type PlacementToolMode = 'place' | 'note' | 'erase';

interface ModeSwitchProps {
  theme: StudioThemeTokens;
  toolMode: PlacementToolMode;
  compact?: boolean;
  iconOnly?: boolean;
  onChangeMode: (mode: PlacementToolMode) => void;
}

/** Ergonomik olarak bina seçim rafından tamamen ayrılmış yerleştirme modu kapsülü */
export const ModeSwitch: React.FC<ModeSwitchProps> = ({
  theme,
  toolMode,
  compact = false,
  iconOnly = false,
  onChangeMode,
}) => {
  const items: { id: PlacementToolMode; label: string; icon: React.ReactNode }[] = [
    { id: 'place', label: 'Bina', icon: <Building2 className="w-3.5 h-3.5 shrink-0" /> },
    { id: 'note', label: 'Not', icon: <Pencil className="w-3.5 h-3.5 shrink-0" /> },
    { id: 'erase', label: 'Silgi', icon: <Eraser className="w-3.5 h-3.5 shrink-0" /> },
  ];

  return (
    <div
      data-mode-switch="true"
      className="grid grid-cols-3 gap-1 p-1 rounded-xl w-full"
      style={{
        backgroundColor: theme.panelWell,
        border: `1px solid ${theme.panelBorder}`,
      }}
      role="group"
      aria-label="Yerleştirme modu"
    >
      {items.map((item) => {
        const active = toolMode === item.id;
        const activeBg =
          item.id === 'note'
            ? theme.semantic.hintBg
            : item.id === 'erase'
            ? theme.semantic.warnBg
            : theme.panelSurface;
        const activeColor =
          item.id === 'note'
            ? theme.semantic.hintText
            : item.id === 'erase'
            ? theme.semantic.warnText
            : theme.studioTextPrimary;
        const activeBorder =
          item.id === 'note'
            ? theme.semantic.hintBorder
            : item.id === 'erase'
            ? theme.semantic.warnBorder
            : theme.panelBorder;

        return (
          <button
            key={item.id}
            type="button"
            title={item.label}
            aria-label={`${item.label} modu`}
            onClick={() => onChangeMode(item.id)}
            aria-pressed={active}
            className={`flex items-center justify-center rounded-lg font-semibold transition-all duration-150 whitespace-nowrap overflow-hidden ${
              iconOnly
                ? 'px-0 py-2'
                : compact
                ? 'gap-1 px-1.5 py-1.5 text-[11px]'
                : 'gap-1.5 px-2.5 py-2 text-xs'
            }`}
            style={{
              backgroundColor: active ? activeBg : 'transparent',
              color: active ? activeColor : theme.studioTextMuted,
              border: `1px solid ${active ? activeBorder : 'transparent'}`,
              boxShadow: active ? '0 2px 8px -2px rgba(0,0,0,0.18)' : 'none',
            }}
          >
            {item.icon}
            {!iconOnly && <span>{item.label}</span>}
          </button>
        );
      })}
    </div>
  );
};

interface HeightRackProps {
  size: BoardSize;
  theme: StudioThemeTokens;
  paletteId: MaterialPaletteId;
  noteMode: boolean;
  activeHeight: number | null;
  counts: number[];
  orientation: 'vertical' | 'horizontal';
  compact?: boolean;
  onPickHeight: (h: number) => void;
}

/**
 * Bina seçim tepsisi — yerleştirme araçlarından tamamen ayrı, sergileme yuvalı mimari raf.
 * Her gökdelen ortak taban çizgisinde yükselerek 1 → N şehir silueti oluşturur.
 */
export const HeightRack: React.FC<HeightRackProps> = ({
  size,
  theme,
  paletteId,
  noteMode,
  activeHeight,
  counts,
  orientation,
  compact = false,
  onPickHeight,
}) => {
  const isVertical = orientation === 'vertical';

  return (
    <div
      className={
        isVertical
          ? compact
            ? 'grid grid-cols-2 gap-1.5'
            : 'grid grid-cols-2 gap-2.5'
          : 'grid w-full gap-1.5 sm:gap-2'
      }
      style={!isVertical ? { gridTemplateColumns: `repeat(${size}, minmax(0, 1fr))` } : undefined}
    >
      {Array.from({ length: size }, (_, idx) => {
        const h = idx + 1;
        const used = counts[h] ?? 0;
        const remaining = Math.max(0, size - used);
        const exhausted = used >= size;
        const isActive = activeHeight === h;

        return (
          <button
            key={h}
            type="button"
            aria-label={`${h} katlı bina${noteMode ? ' notu' : ''} seç (${remaining} kaldı)`}
            onClick={() => onPickHeight(h)}
            className={`group relative flex flex-col items-center justify-end rounded-2xl transition-all duration-150 active:scale-[0.96] hover:-translate-y-0.5 focus:outline-none focus-visible:ring-2 ${
              isVertical
                ? compact
                  ? 'p-1 min-h-[58px]'
                  : 'p-2 min-h-[90px]'
                : compact
                ? 'p-1.5 min-h-[76px]'
                : 'p-2 min-h-[92px]'
            } ${exhausted && !noteMode ? 'opacity-45' : ''}`}
            style={{
              background: isActive
                ? theme.isDark
                  ? `linear-gradient(180deg, rgba(232,194,102,0.16) 0%, rgba(0,0,0,0.42) 100%)`
                  : `linear-gradient(180deg, rgba(232,194,102,0.28) 0%, rgba(255,255,255,0.96) 100%)`
                : theme.isDark
                ? 'linear-gradient(180deg, rgba(0,0,0,0.34) 0%, rgba(255,255,255,0.04) 100%)'
                : 'linear-gradient(180deg, rgba(48,34,18,0.05) 0%, rgba(255,255,255,0.90) 100%)',
              border: `1.5px solid ${
                isActive
                  ? theme.sliderFrom
                  : exhausted
                  ? theme.semantic.successBorder
                  : theme.panelBorder
              }`,
              boxShadow: isActive
                ? `0 0 14px -3px ${theme.sliderFrom}77, inset 0 1px 4px rgba(0,0,0,0.15)`
                : theme.isDark
                ? 'inset 0 3px 10px rgba(0,0,0,0.58), 0 1px 0 rgba(255,255,255,0.06)'
                : 'inset 0 1px 4px rgba(48,34,18,0.08), 0 1px 0 rgba(255,255,255,0.95)',
            }}
          >
            {exhausted && !noteMode && (
              <CheckCircle2
                aria-hidden="true"
                className="absolute top-1 right-1 w-3 h-3"
                style={{ color: theme.semantic.successIcon }}
              />
            )}
            <div
              className={`flex items-center justify-center rounded-xl overflow-hidden ${
                compact && isVertical
                  ? 'w-10 h-10'
                  : compact
                  ? 'w-11 h-11'
                  : isVertical
                  ? 'w-14 h-14'
                  : 'w-12 h-12 sm:w-14 sm:h-14'
              }`}
              style={{
                backgroundColor: theme.socketBg,
                border: `1px solid ${theme.socketBorder}`,
                boxShadow: theme.isDark
                  ? 'inset 0 2px 6px rgba(0,0,0,0.55)'
                  : 'inset 0 1px 3px rgba(56,42,24,0.12)',
              }}
            >
              <SkyscraperSvg
                height={h}
                maxHeight={size}
                paletteId={paletteId}
                seed={h * 19}
                showNumber={false}
                showFloorSlots
                isLightBoard={!theme.isDark}
              />
            </div>
            <div
              className={`mt-1 w-full flex items-center justify-center leading-none whitespace-nowrap ${
                compact ? 'gap-0.5' : 'gap-1'
              }`}
            >
              <span
                className={`${compact ? 'text-[9.5px]' : 'text-[11px]'} font-mono-num font-bold`}
                style={{
                  color: exhausted
                    ? theme.semantic.successIcon
                    : isActive
                    ? theme.isDark
                      ? theme.sliderFrom
                      : theme.studioTextPrimary
                    : theme.studioTextPrimary,
                }}
              >
                {h}
              </span>
              <span
                className={`${compact ? 'text-[8px]' : 'text-[9.5px] sm:text-[10px]'} font-mono-num opacity-75`}
                style={{
                  color: exhausted ? theme.semantic.successIcon : theme.studioTextMuted,
                }}
              >
                {compact ? `(${used}/${size})` : `· ${used}/${size}`}
              </span>
            </div>
          </button>
        );
      })}
    </div>
  );
};

interface ActionBarProps {
  theme: StudioThemeTokens;
  canUndo: boolean;
  canRedo: boolean;
  layout: 'column' | 'row' | 'strip';
  hintTierNext: number;
  onUndo: () => void;
  onRedo: () => void;
  onErase: () => void;
  onCheck: () => void;
  onHint: () => void;
  onReset: () => void;
  onRevealSolution: () => void;
}

export const ActionBar: React.FC<ActionBarProps> = ({
  theme,
  canUndo,
  canRedo,
  layout,
  hintTierNext,
  onUndo,
  onRedo,
  onErase,
  onCheck,
  onHint,
  onReset,
  onRevealSolution,
}) => {
  const isColumn = layout === 'column';
  const isStrip = layout === 'strip';

  const baseBtnStyle: React.CSSProperties = {
    backgroundColor: theme.panelSurface,
    color: theme.studioTextPrimary,
    border: `1px solid ${theme.panelBorder}`,
  };

  if (isStrip) {
    return (
      <div className="flex items-center justify-between gap-1 h-[38px] w-full px-0.5">
        <div className="flex items-center gap-1">
          <button
            type="button"
            onClick={onUndo}
            disabled={!canUndo}
            aria-label="Geri al"
            className="flex items-center justify-center w-9 h-8 rounded-lg disabled:opacity-40 active:scale-95 transition-transform"
            style={baseBtnStyle}
          >
            <Undo2 className="w-4 h-4" />
          </button>
          <button
            type="button"
            onClick={onRedo}
            disabled={!canRedo}
            aria-label="Yinele"
            className="flex items-center justify-center w-9 h-8 rounded-lg disabled:opacity-40 active:scale-95 transition-transform"
            style={baseBtnStyle}
          >
            <Redo2 className="w-4 h-4" />
          </button>
          <button
            type="button"
            onClick={onErase}
            aria-label="Hücreyi sil"
            className="flex items-center justify-center w-9 h-8 rounded-lg active:scale-95 transition-transform"
            style={baseBtnStyle}
          >
            <Eraser className="w-4 h-4" />
          </button>
        </div>

        <div className="flex items-center gap-1">
          <button
            type="button"
            onClick={onCheck}
            aria-label="Kontrol et"
            className="flex items-center gap-1 h-8 px-2.5 rounded-lg text-xs font-semibold whitespace-nowrap active:scale-95 transition-transform"
            style={baseBtnStyle}
          >
            <CheckCircle2 className="w-3.5 h-3.5" />
            <span>Kontrol</span>
          </button>
          <button
            type="button"
            onClick={onHint}
            aria-label={`İpucu (${hintTierNext}. aşama)`}
            className="flex items-center gap-1 h-8 px-2.5 rounded-lg text-xs font-semibold whitespace-nowrap active:scale-95 transition-transform"
            style={{
              backgroundColor: theme.semantic.hintBg,
              color: theme.semantic.hintText,
              border: `1px solid ${theme.semantic.hintBorder}`,
            }}
          >
            <Lightbulb className="w-3.5 h-3.5" />
            <span>İpucu</span>
          </button>
          <button
            type="button"
            onClick={onReset}
            aria-label="Tahtayı sıfırla"
            className="flex items-center justify-center w-8 h-8 rounded-lg active:scale-95 transition-transform"
            style={baseBtnStyle}
          >
            <RotateCcw className="w-3.5 h-3.5" />
          </button>
        </div>
      </div>
    );
  }

  if (layout === 'row') {
    return (
      <div className="flex items-center justify-center flex-wrap gap-1.5 w-full">
        <button
          type="button"
          onClick={onUndo}
          disabled={!canUndo}
          aria-label="Geri al"
          className="flex items-center gap-1 px-2.5 py-1.5 rounded-lg text-xs font-semibold disabled:opacity-40 whitespace-nowrap"
          style={baseBtnStyle}
        >
          <Undo2 className="w-3.5 h-3.5" />
          <span className="hidden sm:inline">Geri</span>
        </button>
        <button
          type="button"
          onClick={onRedo}
          disabled={!canRedo}
          aria-label="Yinele"
          className="flex items-center gap-1 px-2.5 py-1.5 rounded-lg text-xs font-semibold disabled:opacity-40 whitespace-nowrap"
          style={baseBtnStyle}
        >
          <Redo2 className="w-3.5 h-3.5" />
          <span className="hidden sm:inline">İleri</span>
        </button>
        <button
          type="button"
          onClick={onErase}
          aria-label="Hücreyi sil"
          className="flex items-center gap-1 px-2.5 py-1.5 rounded-lg text-xs font-semibold whitespace-nowrap"
          style={baseBtnStyle}
        >
          <Eraser className="w-3.5 h-3.5" />
          <span className="hidden sm:inline">Sil</span>
        </button>
        <button
          type="button"
          onClick={onCheck}
          aria-label="Kontrol et"
          className="flex items-center gap-1 px-2.5 py-1.5 rounded-lg text-xs font-semibold whitespace-nowrap"
          style={baseBtnStyle}
        >
          <CheckCircle2 className="w-3.5 h-3.5" />
          <span>Kontrol</span>
        </button>
        <button
          type="button"
          onClick={onHint}
          aria-label={`İpucu (${hintTierNext}. aşama)`}
          className="flex items-center gap-1 px-2.5 py-1.5 rounded-lg text-xs font-semibold whitespace-nowrap"
          style={{
            backgroundColor: theme.semantic.hintBg,
            color: theme.semantic.hintText,
            border: `1px solid ${theme.semantic.hintBorder}`,
          }}
        >
          <Lightbulb className="w-3.5 h-3.5" />
          <span>İpucu</span>
        </button>
        <button
          type="button"
          onClick={onReset}
          aria-label="Tahtayı sıfırla"
          className="flex items-center gap-1 px-2.5 py-1.5 rounded-lg text-xs font-semibold whitespace-nowrap"
          style={baseBtnStyle}
        >
          <RotateCcw className="w-3.5 h-3.5" />
          <span className="hidden md:inline">Sıfırla</span>
        </button>
        <button
          type="button"
          onClick={onRevealSolution}
          aria-label="Çözümü göster"
          className="flex items-center gap-1 px-2.5 py-1.5 rounded-lg text-xs font-semibold whitespace-nowrap"
          style={baseBtnStyle}
        >
          <Eye className="w-3.5 h-3.5" />
          <span className="hidden md:inline">Çözüm</span>
        </button>
      </div>
    );
  }

  return (
    <div className={`flex flex-col gap-2 ${isColumn ? 'w-full' : ''}`}>
      <div className="grid grid-cols-2 gap-1.5">
        <button
          type="button"
          onClick={onUndo}
          disabled={!canUndo}
          className="flex items-center justify-center gap-1.5 px-2.5 py-2 rounded-xl text-xs font-semibold disabled:opacity-40 transition-colors whitespace-nowrap"
          style={baseBtnStyle}
        >
          <Undo2 className="w-3.5 h-3.5" />
          <span>Geri Al</span>
        </button>
        <button
          type="button"
          onClick={onRedo}
          disabled={!canRedo}
          className="flex items-center justify-center gap-1.5 px-2.5 py-2 rounded-xl text-xs font-semibold disabled:opacity-40 transition-colors whitespace-nowrap"
          style={baseBtnStyle}
        >
          <Redo2 className="w-3.5 h-3.5" />
          <span>Yinele</span>
        </button>
      </div>

      <button
        type="button"
        onClick={onHint}
        className="flex items-center justify-center gap-2 px-3 py-2.5 rounded-xl text-xs font-semibold transition-transform active:scale-95 whitespace-nowrap"
        style={{
          backgroundColor: theme.semantic.hintBg,
          color: theme.semantic.hintText,
          border: `1px solid ${theme.semantic.hintBorder}`,
        }}
      >
        <Lightbulb className="w-4 h-4 shrink-0" />
        <span>İpucu ({hintTierNext}/4)</span>
      </button>

      <button
        type="button"
        onClick={onCheck}
        className="flex items-center justify-center gap-2 px-3 py-2 rounded-xl text-xs font-semibold transition-transform active:scale-95 whitespace-nowrap"
        style={baseBtnStyle}
      >
        <CheckCircle2 className="w-4 h-4 shrink-0" />
        <span>Hata Kontrolü</span>
      </button>

      <div className="grid grid-cols-2 gap-1.5">
        <button
          type="button"
          onClick={onErase}
          className="flex items-center justify-center gap-1.5 px-2.5 py-2 rounded-xl text-xs font-semibold whitespace-nowrap"
          style={baseBtnStyle}
        >
          <Eraser className="w-3.5 h-3.5" />
          <span>Sil</span>
        </button>
        <button
          type="button"
          onClick={onReset}
          className="flex items-center justify-center gap-1.5 px-2.5 py-2 rounded-xl text-xs font-semibold whitespace-nowrap"
          style={baseBtnStyle}
        >
          <RotateCcw className="w-3.5 h-3.5" />
          <span>Sıfırla</span>
        </button>
      </div>

      <button
        type="button"
        onClick={onRevealSolution}
        className="flex items-center justify-center gap-1.5 px-3 py-2 rounded-xl text-xs font-semibold opacity-85 hover:opacity-100 transition-opacity whitespace-nowrap"
        style={{
          color: theme.studioTextMuted,
          border: `1px dashed ${theme.panelBorder}`,
        }}
      >
        <Eye className="w-3.5 h-3.5" />
        <span>Çözümü Göster</span>
      </button>
    </div>
  );
};
