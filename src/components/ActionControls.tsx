import React from 'react';
import {
  Building2,
  CheckCircle2,
  Eraser,
  Eye,
  Lightbulb,
  Pencil,
  Pin,
  Redo2,
  RotateCcw,
  Undo2,
} from 'lucide-react';
import type { BuildingStyleId, MaterialPaletteId, StudioThemeTokens } from '../core/themes';
import type { BoardSize } from '../game/types';
import { SkyscraperSvg } from './SkyscraperSvg';

export type PlacementToolMode = 'place' | 'note' | 'erase';

interface ModeSwitchProps {
  theme: StudioThemeTokens;
  toolMode: PlacementToolMode;
  compact?: boolean;
  iconOnly?: boolean;
  inline?: boolean;
  onChangeMode: (mode: PlacementToolMode) => void;
}

/** Ergonomik olarak bina seçim rafından tamamen ayrılmış yerleştirme modu kapsülü */
export const ModeSwitch: React.FC<ModeSwitchProps> = ({
  theme,
  toolMode,
  compact = false,
  iconOnly = false,
  inline = false,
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
      className={`grid grid-cols-3 gap-1 p-1 rounded-xl ${inline ? 'w-auto shrink-0' : 'w-full'}`}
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
                ? 'min-w-[32px] px-2 py-1.5'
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

interface BrushLockToggleProps {
  theme: StudioThemeTokens;
  locked: boolean;
  compact?: boolean;
  onToggle: () => void;
}

/** İsteğe bağlı seri yerleştirme kilidi (kapalıyken: seç → yerleştir → el boşa çıkar) */
export const BrushLockToggle: React.FC<BrushLockToggleProps> = ({
  theme,
  locked,
  compact = false,
  onToggle,
}) => (
  <button
    type="button"
    onClick={onToggle}
    aria-pressed={locked}
    aria-label={locked ? 'Seri yerleştirmeyi kapat (tek seferlik moda dön)' : 'Seri yerleştirmeyi aç (çoklu boyama)'}
    title={
      locked
        ? 'Seri mod açık: Aynı katı birden çok hücreye bırakır (Esc / sağ tık bırakır)'
        : 'Seri mod kapalı: Tek tıkla yerleştirir ve eli boşa çıkarır (Shift basılı tutarak çoklu boyayabilirsiniz)'
    }
    className={`inline-flex items-center justify-center gap-1 rounded-lg font-semibold transition-all duration-150 active:scale-95 whitespace-nowrap ${
      compact ? 'h-6 px-1.5 text-[10px]' : 'h-6 px-2 text-[10.5px]'
    }`}
    style={{
      backgroundColor: locked ? theme.semantic.hintBg : 'transparent',
      color: locked ? theme.semantic.hintText : theme.studioTextMuted,
      border: `1px solid ${locked ? theme.semantic.hintBorder : theme.panelBorder}`,
    }}
  >
    <Pin className={`w-3 h-3 shrink-0 transition-transform ${locked ? 'rotate-0' : '-rotate-45 opacity-75'}`} />
    <span>{locked ? 'Seri' : 'Tekli'}</span>
  </button>
);

interface HeightRackProps {
  size: BoardSize;
  theme: StudioThemeTokens;
  paletteId: MaterialPaletteId;
  buildingStyle?: BuildingStyleId;
  noteMode: boolean;
  activeHeight: number | null;
  draggingHeight?: number | null;
  counts: number[];
  orientation: 'vertical' | 'horizontal';
  columns?: 1 | 2;
  heights?: number[];
  largePreview?: boolean;
  slimStack?: boolean;
  compact?: boolean;
  onPickHeight: (h: number) => void;
  onPointerDownHeight?: (h: number, e: React.PointerEvent<HTMLButtonElement>) => void;
}

/**
 * Bina seçim tepsisi — iç içe kutucuksuz, açık sergileme raflı mimari tepsi.
 * Tahtanın iki yanında simetrik kanatlar veya alt yatay sıra olarak çalışır;
 * tıklayarak yerleştirilebilir ya da doğrudan sürüklenip yuvaya bırakılabilir.
 */
export const HeightRack: React.FC<HeightRackProps> = ({
  size,
  theme,
  paletteId,
  buildingStyle = 'classic',
  noteMode,
  activeHeight,
  draggingHeight = null,
  counts,
  orientation,
  columns = 2,
  heights,
  largePreview = false,
  slimStack = false,
  compact = false,
  onPickHeight,
  onPointerDownHeight,
}) => {
  const isVertical = orientation === 'vertical';
  const list = heights ?? Array.from({ length: size }, (_, idx) => idx + 1);

  return (
    <div
      className={
        isVertical
          ? columns === 1
            ? slimStack
              ? 'flex flex-col gap-1'
              : 'flex flex-col gap-1.5'
            : compact
            ? 'grid grid-cols-2 gap-1.5'
            : 'grid grid-cols-2 gap-2.5'
          : 'grid w-full gap-1.5 sm:gap-2'
      }
      style={!isVertical ? { gridTemplateColumns: `repeat(${list.length}, minmax(0, 1fr))` } : undefined}
    >
      {list.map((h) => {
        const used = counts[h] ?? 0;
        const remaining = Math.max(0, size - used);
        const exhausted = used >= size;
        const isActive = activeHeight === h;
        const isBeingDragged = draggingHeight === h;

        return (
          <button
            key={h}
            type="button"
            aria-label={`${h} katlı bina${noteMode ? ' notu' : ''} seç (${remaining} kaldı)`}
            aria-pressed={isActive}
            data-height-btn={h}
            onPointerDown={(e) => {
              if (e.button === 0 && onPointerDownHeight) {
                onPointerDownHeight(h, e);
              }
            }}
            onClick={() => onPickHeight(h)}
            className={`group relative flex flex-col items-center justify-end rounded-2xl transition-all duration-150 select-none cursor-grab active:cursor-grabbing active:scale-[0.96] hover:-translate-y-0.5 focus:outline-none focus-visible:ring-2 ${
              isVertical
                ? largePreview
                  ? 'px-1.5 pt-2 pb-1.5 min-h-[96px] xl:min-h-[110px]'
                  : slimStack
                  ? size === 6
                    ? 'px-1 pt-1 pb-1 min-h-[62px]'
                    : size === 5
                    ? 'px-1 pt-1.5 pb-1 min-h-[70px]'
                    : 'px-1 pt-1.5 pb-1 min-h-[78px]'
                  : compact
                  ? 'px-1 pt-1 pb-1 min-h-[56px]'
                  : 'px-1.5 pt-2 pb-1.5 min-h-[92px]'
                : compact
                ? 'px-1 pt-1.5 pb-1 min-h-[74px]'
                : 'px-1.5 pt-2 pb-1.5 min-h-[90px]'
            } ${isBeingDragged ? 'opacity-35 scale-[0.95]' : exhausted && !noteMode ? 'opacity-45' : ''}`}
            style={{
              background: isActive
                ? theme.isDark
                  ? `linear-gradient(180deg, rgba(232,194,102,0.20) 0%, rgba(0,0,0,0.26) 100%)`
                  : `linear-gradient(180deg, rgba(232,194,102,0.26) 0%, ${theme.panelWell} 100%)`
                : theme.isDark
                ? 'linear-gradient(180deg, rgba(255,255,255,0.04) 0%, rgba(0,0,0,0.24) 100%)'
                : `linear-gradient(180deg, ${theme.panelWell}B8 0%, ${theme.panelWell} 100%)`,
              border: `1.5px solid ${
                isActive
                  ? theme.sliderFrom
                  : exhausted
                  ? theme.semantic.successBorder
                  : theme.panelBorder
              }`,
              boxShadow: isActive
                ? `0 0 14px -3px ${theme.sliderFrom}77, inset 0 1px 0 rgba(255,255,255,0.18)`
                : theme.isDark
                ? 'inset 0 1px 0 rgba(255,255,255,0.05)'
                : 'inset 0 1px 0 rgba(255,255,255,0.85)',
            }}
          >
            {exhausted && !noteMode && (
              <CheckCircle2
                aria-hidden="true"
                className="absolute top-1 right-1 w-3 h-3"
                style={{ color: theme.semantic.successIcon }}
              />
            )}
            {/* Açık raf sergilemesi: iç içe küçük kutu yok, bina doğrudan ahşap/keçe kaidede durur */}
            <div
              className={`relative flex items-end justify-center transition-transform duration-150 group-hover:-translate-y-0.5 ${
                largePreview && isVertical
                  ? 'w-[70px] h-[70px] xl:w-[80px] xl:h-[80px]'
                  : slimStack && isVertical
                  ? size === 6
                    ? 'w-[46px] h-[46px]'
                    : size === 5
                    ? 'w-[52px] h-[52px]'
                    : 'w-[58px] h-[58px]'
                  : compact && isVertical
                  ? 'w-10 h-10'
                  : compact
                  ? 'w-12 h-12'
                  : isVertical
                  ? 'w-[60px] h-[60px]'
                  : 'w-14 h-14 sm:w-[60px] sm:h-[60px]'
              }`}
            >
              <SkyscraperSvg
                height={h}
                maxHeight={size}
                paletteId={paletteId}
                buildingStyle={buildingStyle}
                seed={h * 19}
                showNumber={false}
                showFloorSlots
                isLightBoard={!theme.isDark}
              />
              {/* İnce raf taban gölgesi / kaide çizgisi */}
              <span
                aria-hidden="true"
                className="pointer-events-none absolute inset-x-1.5 bottom-[2px] h-[2px] rounded-full"
                style={{
                  backgroundColor: theme.isDark
                    ? 'rgba(255,240,210,0.22)'
                    : 'rgba(56,38,20,0.20)',
                }}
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
  layout: 'column' | 'row' | 'strip' | 'dock';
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

  if (layout === 'dock') {
    return (
      <div className="flex items-center gap-1.5 shrink-0">
        <button
          type="button"
          onClick={onUndo}
          disabled={!canUndo}
          aria-label="Geri al"
          title="Geri al (Ctrl+Z)"
          className="flex items-center gap-1 h-8 px-2.5 rounded-xl text-xs font-semibold disabled:opacity-40 whitespace-nowrap transition-transform active:scale-95"
          style={baseBtnStyle}
        >
          <Undo2 className="w-3.5 h-3.5" />
          <span className="hidden xl:inline">Geri</span>
        </button>
        <button
          type="button"
          onClick={onRedo}
          disabled={!canRedo}
          aria-label="Yinele"
          title="Yinele (Ctrl+Y)"
          className="flex items-center gap-1 h-8 px-2.5 rounded-xl text-xs font-semibold disabled:opacity-40 whitespace-nowrap transition-transform active:scale-95"
          style={baseBtnStyle}
        >
          <Redo2 className="w-3.5 h-3.5" />
          <span className="hidden xl:inline">İleri</span>
        </button>
        <button
          type="button"
          onClick={onHint}
          aria-label={`İpucu (${hintTierNext}. aşama)`}
          title="Kademeli ipucu (H)"
          className="flex items-center gap-1.5 h-8 px-3 rounded-xl text-xs font-semibold whitespace-nowrap transition-transform active:scale-95"
          style={{
            backgroundColor: theme.semantic.hintBg,
            color: theme.semantic.hintText,
            border: `1px solid ${theme.semantic.hintBorder}`,
          }}
        >
          <Lightbulb className="w-3.5 h-3.5 shrink-0" />
          <span>İpucu ({hintTierNext}/4)</span>
        </button>
        <button
          type="button"
          onClick={onCheck}
          aria-label="Kontrol et"
          title="Hata kontrolü (C)"
          className="flex items-center gap-1.5 h-8 px-2.5 rounded-xl text-xs font-semibold whitespace-nowrap transition-transform active:scale-95"
          style={baseBtnStyle}
        >
          <CheckCircle2 className="w-3.5 h-3.5 shrink-0" />
          <span>Kontrol</span>
        </button>
        <button
          type="button"
          onClick={onErase}
          aria-label="Hücreyi sil"
          title="Hücreyi sil (Backspace)"
          className="flex items-center justify-center h-8 w-8 rounded-xl transition-transform active:scale-95"
          style={baseBtnStyle}
        >
          <Eraser className="w-3.5 h-3.5" />
        </button>
        <button
          type="button"
          onClick={onReset}
          aria-label="Tahtayı sıfırla"
          title="Tahtayı sıfırla"
          className="flex items-center justify-center h-8 w-8 rounded-xl transition-transform active:scale-95"
          style={baseBtnStyle}
        >
          <RotateCcw className="w-3.5 h-3.5" />
        </button>
        <button
          type="button"
          onClick={onRevealSolution}
          aria-label="Çözümü göster"
          title="Çözümü göster"
          className="flex items-center gap-1 h-8 px-2.5 rounded-xl text-xs font-semibold opacity-85 hover:opacity-100 whitespace-nowrap transition-opacity"
          style={{
            color: theme.studioTextMuted,
            border: `1px dashed ${theme.panelBorder}`,
          }}
        >
          <Eye className="w-3.5 h-3.5 shrink-0" />
          <span className="hidden xl:inline">Çözüm</span>
        </button>
      </div>
    );
  }

  if (isStrip) {
    return (
      <div className="flex items-center justify-between gap-1 h-[38px] w-full px-0.5">
        <div className="flex items-center gap-1">
          <button
            type="button"
            onClick={onUndo}
            disabled={!canUndo}
            aria-label="Geri al"
            className="flex items-center justify-center w-8 h-8 rounded-lg disabled:opacity-40 active:scale-95 transition-transform"
            style={baseBtnStyle}
          >
            <Undo2 className="w-4 h-4" />
          </button>
          <button
            type="button"
            onClick={onRedo}
            disabled={!canRedo}
            aria-label="Yinele"
            className="flex items-center justify-center w-8 h-8 rounded-lg disabled:opacity-40 active:scale-95 transition-transform"
            style={baseBtnStyle}
          >
            <Redo2 className="w-4 h-4" />
          </button>
          <button
            type="button"
            onClick={onErase}
            aria-label="Hücreyi sil"
            className="flex items-center justify-center w-8 h-8 rounded-lg active:scale-95 transition-transform"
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
            className="flex items-center gap-1 h-8 px-2 rounded-lg text-xs font-semibold whitespace-nowrap active:scale-95 transition-transform"
            style={baseBtnStyle}
          >
            <CheckCircle2 className="w-3.5 h-3.5" />
            <span>Kontrol</span>
          </button>
          <button
            type="button"
            onClick={onHint}
            aria-label={`İpucu (${hintTierNext}. aşama)`}
            className="flex items-center gap-1 h-8 px-2 rounded-lg text-xs font-semibold whitespace-nowrap active:scale-95 transition-transform"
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
            title="Tahtayı sıfırla"
            className="flex items-center justify-center w-8 h-8 rounded-lg active:scale-95 transition-transform"
            style={baseBtnStyle}
          >
            <RotateCcw className="w-3.5 h-3.5" />
          </button>
          <button
            type="button"
            onClick={onRevealSolution}
            aria-label="Çözümü göster"
            title="Çözümü göster"
            className="flex items-center justify-center w-8 h-8 rounded-lg active:scale-95 transition-transform"
            style={baseBtnStyle}
          >
            <Eye className="w-3.5 h-3.5" />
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
