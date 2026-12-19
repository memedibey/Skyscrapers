import React from 'react';
import { ArrowRight, Home, Play, RotateCcw, Shuffle, Star } from 'lucide-react';
import type { StudioThemeTokens } from '../core/themes';
import { DIFFICULTY_LABELS, type PuzzleDefinition } from '../game/types';

function formatTime(sec: number): string {
  const m = Math.floor(sec / 60);
  const s = sec % 60;
  return `${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`;
}

interface PauseModalProps {
  theme: StudioThemeTokens;
  puzzle: PuzzleDefinition;
  onResume: () => void;
  onRestart: () => void;
  onHome: () => void;
}

export const PauseModal: React.FC<PauseModalProps> = ({
  theme,
  puzzle,
  onResume,
  onRestart,
  onHome,
}) => (
  <div
    className="fixed inset-0 z-50 flex items-center justify-center p-4"
    style={{ backgroundColor: 'rgba(10, 8, 6, 0.62)' }}
    role="dialog"
    aria-modal="true"
    aria-label="Oyun duraklatıldı"
  >
    <div
      className="w-full max-w-sm rounded-2xl p-6 text-center space-y-5"
      style={{
        backgroundColor: theme.panelBg,
        color: theme.studioTextPrimary,
        border: `1px solid ${theme.panelBorder}`,
        boxShadow: '0 28px 64px -18px rgba(0,0,0,0.55)',
      }}
    >
      <div>
        <h2 className="font-display text-2xl font-bold">Duraklatıldı</h2>
        <p className="text-xs mt-1 font-mono-num" style={{ color: theme.studioTextMuted }}>
          {puzzle.size}×{puzzle.size} · {DIFFICULTY_LABELS[puzzle.difficulty]} · {puzzle.title}
        </p>
      </div>
      <div className="flex flex-col gap-2.5">
        <button
          type="button"
          onClick={onResume}
          className="flex items-center justify-center gap-2 w-full py-3 rounded-xl font-semibold text-sm"
          style={{
            backgroundColor: theme.semantic.primary,
            color: theme.semantic.primaryText,
          }}
        >
          <Play className="w-4 h-4 fill-current" />
          <span>Devam Et</span>
        </button>
        <button
          type="button"
          onClick={onRestart}
          className="flex items-center justify-center gap-2 w-full py-2.5 rounded-xl font-semibold text-sm"
          style={{
            backgroundColor: theme.panelSurface,
            border: `1px solid ${theme.panelBorder}`,
          }}
        >
          <RotateCcw className="w-4 h-4" />
          <span>Yeniden Başlat</span>
        </button>
        <button
          type="button"
          onClick={onHome}
          className="flex items-center justify-center gap-2 w-full py-2.5 rounded-xl font-semibold text-sm"
          style={{ color: theme.studioTextMuted }}
        >
          <Home className="w-4 h-4" />
          <span>Ana Ekran</span>
        </button>
      </div>
    </div>
  </div>
);

interface VictoryModalProps {
  theme: StudioThemeTokens;
  puzzle: PuzzleDefinition;
  elapsedSeconds: number;
  moves: number;
  hintsUsed: number;
  stars: 1 | 2 | 3;
  hasNext: boolean;
  onNext: () => void;
  onGenerateNew: () => void;
  onReplay: () => void;
  onClose: () => void;
}

export const VictoryModal: React.FC<VictoryModalProps> = ({
  theme,
  puzzle,
  elapsedSeconds,
  moves,
  hintsUsed,
  stars,
  hasNext,
  onNext,
  onGenerateNew,
  onReplay,
  onClose,
}) => (
  <div
    className="fixed inset-0 z-50 flex items-center justify-center p-4"
    style={{ backgroundColor: 'rgba(10, 8, 6, 0.68)' }}
    role="dialog"
    aria-modal="true"
    aria-label="Bulmaca tamamlandı"
  >
    <div
      className="w-full max-w-md rounded-2xl p-6 text-center space-y-5"
      style={{
        backgroundColor: theme.panelBg,
        color: theme.studioTextPrimary,
        border: `1px solid ${theme.panelBorder}`,
        boxShadow: '0 28px 64px -18px rgba(0,0,0,0.58)',
      }}
    >
      <div>
        <div className="flex items-center justify-center gap-2 mb-3" aria-label={`${stars} yıldız kazanıldı`}>
          {[1, 2, 3].map((st, idx) => {
            const filled = st <= stars;
            return (
              <Star
                key={st}
                className={filled ? 'w-9 h-9 animate-star-stamp' : 'w-8 h-8 opacity-30'}
                style={{ animationDelay: `${idx * 110}ms` }}
                fill={filled ? theme.swatchAccent : 'transparent'}
                stroke={filled ? theme.swatchAccent : theme.studioTextMuted}
              />
            );
          })}
        </div>
        <h2 className="font-display text-2xl sm:text-3xl font-bold">Şehir Tamamlandı</h2>
        <p className="text-xs mt-1" style={{ color: theme.studioTextMuted }}>
          {puzzle.size}×{puzzle.size} · {DIFFICULTY_LABELS[puzzle.difficulty]} · {puzzle.title}
        </p>
      </div>

      <div
        className="grid grid-cols-3 gap-2 p-3 rounded-xl"
        style={{ backgroundColor: theme.panelWell, border: `1px solid ${theme.panelBorder}` }}
      >
        <div>
          <div className="text-[11px]" style={{ color: theme.studioTextMuted }}>
            Süre
          </div>
          <div className="font-mono-num text-base font-bold">{formatTime(elapsedSeconds)}</div>
          <div className="text-[10px] font-mono-num" style={{ color: theme.studioTextMuted }}>
            Hedef {formatTime(puzzle.parSeconds)}
          </div>
        </div>
        <div>
          <div className="text-[11px]" style={{ color: theme.studioTextMuted }}>
            Hamle
          </div>
          <div className="font-mono-num text-base font-bold">{moves}</div>
        </div>
        <div>
          <div className="text-[11px]" style={{ color: theme.studioTextMuted }}>
            İpucu
          </div>
          <div className="font-mono-num text-base font-bold">{hintsUsed}</div>
        </div>
      </div>

      <div className="flex flex-col gap-2.5">
        {hasNext && (
          <button
            type="button"
            data-start="true"
            onClick={onNext}
            className="flex items-center justify-center gap-2 w-full py-3 rounded-xl font-semibold text-sm"
            style={{
              backgroundColor: theme.semantic.primary,
              color: theme.semantic.primaryText,
            }}
          >
            <span>Sonraki Bulmaca</span>
            <ArrowRight className="w-4 h-4" />
          </button>
        )}
        <button
          type="button"
          onClick={onGenerateNew}
          className="flex items-center justify-center gap-2 w-full py-2.5 rounded-xl font-semibold text-sm"
          style={
            !hasNext
              ? {
                  backgroundColor: theme.semantic.primary,
                  color: theme.semantic.primaryText,
                }
              : {
                  backgroundColor: theme.panelSurface,
                  border: `1px solid ${theme.panelBorder}`,
                }
          }
        >
          <Shuffle className="w-4 h-4" />
          <span>Yeni Bulmaca Üret</span>
        </button>
        <div className="grid grid-cols-2 gap-2">
          <button
            type="button"
            onClick={onReplay}
            className="flex items-center justify-center gap-1.5 py-2.5 rounded-xl font-semibold text-xs"
            style={{
              backgroundColor: theme.panelSurface,
              border: `1px solid ${theme.panelBorder}`,
            }}
          >
            <RotateCcw className="w-3.5 h-3.5" />
            <span>Tekrar Oyna</span>
          </button>
          <button
            type="button"
            onClick={onClose}
            className="py-2.5 rounded-xl font-semibold text-xs"
            style={{
              backgroundColor: theme.panelSurface,
              border: `1px solid ${theme.panelBorder}`,
            }}
          >
            Tahtayı İncele
          </button>
        </div>
      </div>
    </div>
  </div>
);

interface ConfirmModalProps {
  theme: StudioThemeTokens;
  title: string;
  description: string;
  confirmLabel: string;
  onConfirm: () => void;
  onCancel: () => void;
}

export const ConfirmModal: React.FC<ConfirmModalProps> = ({
  theme,
  title,
  description,
  confirmLabel,
  onConfirm,
  onCancel,
}) => (
  <div
    className="fixed inset-0 z-50 flex items-center justify-center p-4"
    style={{ backgroundColor: 'rgba(10, 8, 6, 0.62)' }}
    role="dialog"
    aria-modal="true"
    aria-label={title}
  >
    <div
      className="w-full max-w-sm rounded-2xl p-5 space-y-4"
      style={{
        backgroundColor: theme.panelBg,
        color: theme.studioTextPrimary,
        border: `1px solid ${theme.panelBorder}`,
        boxShadow: '0 24px 56px -16px rgba(0,0,0,0.55)',
      }}
    >
      <h2 className="font-display text-lg font-bold">{title}</h2>
      <p className="text-sm leading-relaxed" style={{ color: theme.studioTextMuted }}>
        {description}
      </p>
      <div className="grid grid-cols-2 gap-2">
        <button
          type="button"
          onClick={onCancel}
          className="py-2.5 rounded-xl text-xs font-semibold"
          style={{
            backgroundColor: theme.panelSurface,
            border: `1px solid ${theme.panelBorder}`,
          }}
        >
          Vazgeç
        </button>
        <button
          type="button"
          onClick={onConfirm}
          className="py-2.5 rounded-xl text-xs font-semibold"
          style={{
            backgroundColor: theme.semantic.primary,
            color: theme.semantic.primaryText,
          }}
        >
          {confirmLabel}
        </button>
      </div>
    </div>
  </div>
);
