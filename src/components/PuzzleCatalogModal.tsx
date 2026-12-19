import React, { useState } from 'react';
import { AlertCircle, Plus, Shuffle, Star, X } from 'lucide-react';
import type { StudioThemeTokens } from '../core/themes';
import { getCatalogByFilter, parseAndValidateCustomPuzzle } from '../game/catalog';
import {
  type BoardSize,
  DIFFICULTIES_BY_SIZE,
  DIFFICULTY_LABELS,
  type DifficultyId,
  type PuzzleDefinition,
  type PuzzleRecord,
} from '../game/types';

interface PuzzleCatalogModalProps {
  theme: StudioThemeTokens;
  currentPuzzle: PuzzleDefinition;
  records: Record<string, PuzzleRecord>;
  customPuzzles: PuzzleDefinition[];
  onSelectPuzzle: (puzzle: PuzzleDefinition) => void;
  onGenerateNew: (size: BoardSize, difficulty: DifficultyId) => void;
  onAddCustomPuzzle: (puzzle: PuzzleDefinition) => void;
  onClose: () => void;
}

const SAMPLE_CUSTOM_JSON = `{
  "title": "Kendi 4x4 Bulmacam",
  "size": 4,
  "clues": {
    "top": [2, 2, 1, 3],
    "bottom": [2, 1, 3, 2],
    "left": [2, 1, 3, 2],
    "right": [2, 3, 1, 2]
  }
}`;

function formatSec(sec: number | null): string {
  if (sec === null) return '–';
  const m = Math.floor(sec / 60);
  const s = sec % 60;
  return `${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`;
}

export const PuzzleCatalogModal: React.FC<PuzzleCatalogModalProps> = ({
  theme,
  currentPuzzle,
  records,
  customPuzzles,
  onSelectPuzzle,
  onGenerateNew,
  onAddCustomPuzzle,
  onClose,
}) => {
  const [size, setSize] = useState<BoardSize>(currentPuzzle.size);
  const [difficulty, setDifficulty] = useState<DifficultyId>(currentPuzzle.difficulty);
  const [showCustomForm, setShowCustomForm] = useState(false);
  const [customJson, setCustomJson] = useState(SAMPLE_CUSTOM_JSON);
  const [customError, setCustomError] = useState<string | null>(null);

  const availableDiffs = DIFFICULTIES_BY_SIZE[size];
  const activeDiff = availableDiffs.includes(difficulty) ? difficulty : availableDiffs[0];
  const list = getCatalogByFilter(size, activeDiff);

  const handleSizeChange = (next: BoardSize) => {
    setSize(next);
    const diffs = DIFFICULTIES_BY_SIZE[next];
    if (!diffs.includes(difficulty)) {
      setDifficulty(diffs[0]);
    }
  };

  const handleImport = () => {
    const res = parseAndValidateCustomPuzzle(customJson);
    if (!res.ok) {
      setCustomError(res.error);
      return;
    }
    setCustomError(null);
    onAddCustomPuzzle(res.puzzle);
    onSelectPuzzle(res.puzzle);
    onClose();
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4"
      style={{ backgroundColor: 'rgba(10, 8, 6, 0.65)' }}
      role="dialog"
      aria-modal="true"
      aria-label="Bulmaca Koleksiyonu"
    >
      <div
        className="w-full max-w-2xl max-h-[88vh] flex flex-col rounded-2xl overflow-hidden"
        style={{
          backgroundColor: theme.panelBg,
          color: theme.studioTextPrimary,
          border: `1px solid ${theme.panelBorder}`,
          boxShadow: '0 28px 64px -18px rgba(0,0,0,0.55)',
        }}
      >
        <div
          className="flex items-center justify-between px-5 py-4"
          style={{ borderBottom: `1px solid ${theme.panelBorder}` }}
        >
          <div>
            <h2 className="font-display text-lg sm:text-xl font-bold leading-tight">
              Bulmaca Koleksiyonu
            </h2>
            <p className="text-xs mt-0.5" style={{ color: theme.studioTextMuted }}>
              Her bulmaca tek çözüm doğrulamasından geçirilmiştir.
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Koleksiyonu kapat"
            className="flex items-center justify-center w-9 h-9 rounded-lg"
            style={{ backgroundColor: theme.panelWell }}
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="flex-1 overflow-x-hidden overflow-y-auto studio-scroll p-5 space-y-5">
          {/* Boyut sekmeleri */}
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div
              className="inline-flex p-1 rounded-xl gap-1"
              style={{ backgroundColor: theme.panelWell, border: `1px solid ${theme.panelBorder}` }}
              role="tablist"
              aria-label="Tahta boyutu"
            >
              {([4, 5, 6] as BoardSize[]).map((s) => (
                <button
                  key={s}
                  type="button"
                  role="tab"
                  aria-selected={size === s}
                  onClick={() => handleSizeChange(s)}
                  className="px-4 py-1.5 rounded-lg text-sm font-mono-num font-semibold transition-all"
                  style={{
                    backgroundColor: size === s ? theme.panelSurface : 'transparent',
                    color: size === s ? theme.studioTextPrimary : theme.studioTextMuted,
                    boxShadow: size === s ? '0 2px 6px rgba(0,0,0,0.12)' : 'none',
                  }}
                >
                  {s}×{s}
                </button>
              ))}
            </div>

            <button
              type="button"
              onClick={() => {
                onGenerateNew(size, activeDiff);
                onClose();
              }}
              className="flex items-center gap-2 px-4 py-2 rounded-xl text-xs font-semibold transition-transform active:scale-95 whitespace-nowrap"
              style={{
                backgroundColor: theme.semantic.primary,
                color: theme.semantic.primaryText,
              }}
            >
              <Shuffle className="w-3.5 h-3.5" />
              <span>Yeni {size}×{size} {DIFFICULTY_LABELS[activeDiff]} Üret</span>
            </button>
          </div>

          {/* Zorluk sekmeleri */}
          <div className="flex flex-wrap gap-1.5" role="tablist" aria-label="Zorluk seviyesi">
            {availableDiffs.map((d) => {
              const active = d === activeDiff;
              return (
                <button
                  key={d}
                  type="button"
                  role="tab"
                  aria-selected={active}
                  onClick={() => setDifficulty(d)}
                  className="px-3 py-1.5 rounded-lg text-xs font-semibold transition-colors whitespace-nowrap"
                  style={{
                    backgroundColor: active ? theme.semantic.hintBg : theme.panelWell,
                    color: active ? theme.semantic.hintText : theme.studioTextMuted,
                    border: `1px solid ${active ? theme.semantic.hintBorder : 'transparent'}`,
                  }}
                >
                  {DIFFICULTY_LABELS[d]}
                </button>
              );
            })}
          </div>

          {/* Katalog kartları */}
          <div className="grid sm:grid-cols-3 gap-3">
            {list.map((p) => {
              const rec = records[p.id];
              const isCurrent = p.id === currentPuzzle.id;
              return (
                <button
                  key={p.id}
                  type="button"
                  onClick={() => {
                    onSelectPuzzle(p);
                    onClose();
                  }}
                  className="flex flex-col justify-between p-3.5 rounded-xl text-left transition-transform active:scale-[0.98]"
                  style={{
                    backgroundColor: theme.panelSurface,
                    border: `1.5px solid ${isCurrent ? theme.semantic.primary : theme.panelBorder}`,
                  }}
                >
                  <div>
                    <div className="flex items-start justify-between gap-2">
                      <span className="font-display font-semibold text-sm leading-tight">
                        {p.title}
                      </span>
                      {rec?.completed && (
                        <div className="flex items-center gap-0.5 shrink-0" aria-label={`${rec.stars} yıldız`}>
                          {[1, 2, 3].map((st) => (
                            <Star
                              key={st}
                              className="w-3 h-3"
                              fill={st <= rec.stars ? theme.swatchAccent : 'transparent'}
                              stroke={st <= rec.stars ? theme.swatchAccent : theme.studioTextMuted}
                            />
                          ))}
                        </div>
                      )}
                    </div>
                    <div
                      className="mt-2 text-xs font-mono-num"
                      style={{ color: theme.studioTextMuted }}
                    >
                      {p.metrics.clueCount}/{p.metrics.maxClues} ipucu · Hedef {formatSec(p.parSeconds)}
                    </div>
                  </div>
                  <div
                    className="mt-3 pt-2 text-[11px] flex items-center justify-between"
                    style={{
                      borderTop: `1px solid ${theme.panelBorder}`,
                      color: theme.studioTextMuted,
                    }}
                  >
                    <span>{p.metrics.logicSolved ? 'Saf mantık' : 'İleri eleme'}</span>
                    <span className="font-mono-num">
                      {rec?.bestSeconds != null ? formatSec(rec.bestSeconds) : isCurrent ? 'Aktif' : 'Oyna'}
                    </span>
                  </div>
                </button>
              );
            })}
          </div>

          {/* Özel bulmacalar */}
          {customPuzzles.length > 0 && (
            <div className="space-y-2">
              <h3 className="text-xs font-semibold" style={{ color: theme.studioTextMuted }}>
                Eklenen Özel Bulmacalar
              </h3>
              <div className="grid sm:grid-cols-2 gap-2.5">
                {customPuzzles.map((p) => (
                  <button
                    key={p.id}
                    type="button"
                    onClick={() => {
                      onSelectPuzzle(p);
                      onClose();
                    }}
                    className="flex items-center justify-between p-3 rounded-xl text-left"
                    style={{
                      backgroundColor: theme.panelSurface,
                      border: `1px solid ${theme.panelBorder}`,
                    }}
                  >
                    <span className="text-sm font-semibold truncate">{p.title}</span>
                    <span className="text-xs font-mono-num shrink-0 ml-2" style={{ color: theme.studioTextMuted }}>
                      {p.size}×{p.size}
                    </span>
                  </button>
                ))}
              </div>
            </div>
          )}

          {/* Özel bulmaca ekleme bölümü */}
          <div className="pt-2" style={{ borderTop: `1px solid ${theme.panelBorder}` }}>
            <button
              type="button"
              onClick={() => setShowCustomForm((v) => !v)}
              className="flex items-center gap-1.5 text-xs font-semibold"
              style={{ color: theme.semantic.primary }}
            >
              <Plus className="w-3.5 h-3.5" />
              <span>{showCustomForm ? 'Özel Bulmaca Formunu Gizle' : 'Elle Hazırlanmış Bulmaca Ekle (JSON)'}</span>
            </button>

            {showCustomForm && (
              <div className="mt-3 space-y-2.5">
                <textarea
                  value={customJson}
                  onChange={(e) => setCustomJson(e.target.value)}
                  rows={8}
                  aria-label="Özel bulmaca JSON verisi"
                  className="w-full p-3 rounded-xl font-mono-num text-xs focus:outline-none focus:ring-2"
                  style={{
                    backgroundColor: theme.panelWell,
                    color: theme.studioTextPrimary,
                    border: `1px solid ${theme.panelBorder}`,
                  }}
                />
                {customError && (
                  <div
                    className="flex items-center gap-2 p-2.5 rounded-lg text-xs"
                    style={{
                      backgroundColor: theme.semantic.warnBg,
                      color: theme.semantic.warnText,
                      border: `1px solid ${theme.semantic.warnBorder}`,
                    }}
                  >
                    <AlertCircle className="w-4 h-4 shrink-0" />
                    <span>{customError}</span>
                  </div>
                )}
                <button
                  type="button"
                  onClick={handleImport}
                  className="px-4 py-2 rounded-xl text-xs font-semibold"
                  style={{
                    backgroundColor: theme.semantic.primary,
                    color: theme.semantic.primaryText,
                  }}
                >
                  Doğrula ve Koleksiyona Ekle
                </button>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};
