import React from 'react';
import {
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

interface HeightRackProps {
  size: BoardSize;
  theme: StudioThemeTokens;
  paletteId: MaterialPaletteId;
  noteMode: boolean;
  counts: number[]; // index 1..size tahtada kaç kez kullanıldı
  orientation: 'vertical' | 'horizontal';
  compact?: boolean;
  onPickHeight: (h: number) => void;
  onToggleNoteMode: () => void;
}

export const HeightRack: React.FC<HeightRackProps> = ({
  size,
  theme,
  paletteId,
  noteMode,
  counts,
  orientation,
  compact = false,
  onPickHeight,
  onToggleNoteMode,
}) => {
  const isVertical = orientation === 'vertical';

  return (
    <div
      className={`flex ${
        isVertical ? 'flex-col gap-2' : 'flex-row flex-wrap items-stretch justify-center gap-1.5 sm:gap-2'
      }`}
    >
      {/* Bina / Not modu anahtarı */}
      <div
        className={`grid grid-cols-2 gap-1 p-1 rounded-xl ${isVertical ? 'w-full' : 'w-full max-w-[260px]'}`}
        style={{
          backgroundColor: theme.panelWell,
          border: `1px solid ${theme.panelBorder}`,
        }}
        role="group"
        aria-label="Yerleştirme modu"
      >
        <button
          type="button"
          onClick={() => noteMode && onToggleNoteMode()}
          className="px-2.5 py-1.5 rounded-lg text-xs font-semibold transition-all duration-150 whitespace-nowrap"
          style={{
            backgroundColor: !noteMode ? theme.panelSurface : 'transparent',
            color: !noteMode ? theme.studioTextPrimary : theme.studioTextMuted,
            boxShadow: !noteMode ? '0 2px 6px rgba(0,0,0,0.12)' : 'none',
          }}
        >
          Bina
        </button>
        <button
          type="button"
          onClick={() => !noteMode && onToggleNoteMode()}
          className="flex items-center justify-center gap-1 px-2.5 py-1.5 rounded-lg text-xs font-semibold transition-all duration-150 whitespace-nowrap"
          style={{
            backgroundColor: noteMode ? theme.semantic.hintBg : 'transparent',
            color: noteMode ? theme.semantic.hintText : theme.studioTextMuted,
            border: noteMode ? `1px solid ${theme.semantic.hintBorder}` : '1px solid transparent',
          }}
        >
          <Pencil className="w-3 h-3 shrink-0" aria-hidden="true" />
          <span>Not</span>
        </button>
      </div>

      {/* Yükseklik seçim kartları */}
      <div
        className={
          isVertical
            ? 'grid grid-cols-2 gap-2'
            : 'grid w-full gap-1.5 sm:gap-2'
        }
        style={
          !isVertical
            ? { gridTemplateColumns: `repeat(${size}, minmax(0, 1fr))` }
            : undefined
        }
      >
        {Array.from({ length: size }, (_, idx) => {
          const h = idx + 1;
          const used = counts[h] ?? 0;
          const remaining = Math.max(0, size - used);
          const exhausted = used >= size;
          return (
            <button
              key={h}
              type="button"
              aria-label={`${h} katlı bina${noteMode ? ' notu' : ''} yerleştir (${remaining} kaldı)`}
              onClick={() => onPickHeight(h)}
              className={`group relative flex items-center justify-center rounded-xl transition-transform duration-150 active:scale-95 focus:outline-none focus-visible:ring-2 ${
                isVertical
                  ? compact
                    ? 'flex-col py-1.5 px-1 min-h-[60px]'
                    : 'flex-col py-2 px-1.5 min-h-[78px]'
                  : compact
                  ? 'flex-col py-2 px-1 min-h-[70px]'
                  : 'flex-col py-2.5 px-1.5 min-h-[82px]'
              } ${exhausted && !noteMode ? 'opacity-60' : ''}`}
              style={{
                backgroundColor: theme.panelSurface,
                border: `1px solid ${theme.panelBorder}`,
                boxShadow: theme.isDark
                  ? '0 6px 16px -8px rgba(0,0,0,0.45), inset 0 1px 0 rgba(255,255,255,0.06)'
                  : '0 6px 16px -8px rgba(28,25,23,0.12), inset 0 1px 0 rgba(255,255,255,0.9)',
              }}
            >
              <div className={compact ? 'w-11 h-11' : isVertical ? 'w-12 h-12' : 'w-12 h-12 sm:w-14 sm:h-14'}>
                <SkyscraperSvg
                  height={h}
                  maxHeight={size}
                  paletteId={paletteId}
                  seed={h * 19}
                  showNumber
                />
              </div>
              <span
                className="mt-0.5 text-[10px] sm:text-[11px] font-mono-num leading-none"
                style={{ color: exhausted ? theme.semantic.successIcon : theme.studioTextMuted }}
              >
                {used}/{size}
              </span>
            </button>
          );
        })}
      </div>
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
      <div className="flex items-center justify-between gap-1 h-[40px] sm:h-9 w-full px-1">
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
