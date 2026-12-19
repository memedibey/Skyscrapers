import React, { useMemo } from 'react';
import { AlertTriangle, Check } from 'lucide-react';
import {
  type MaterialPaletteId,
  mulberry32,
  type StudioThemeTokens,
} from '../core/themes';
import {
  type BoardSize,
  cellKey,
  type Clues,
  type Direction,
  type HintResult,
  type ValidationResult,
} from '../game/types';
import { SkyscraperSvg } from './SkyscraperSvg';

interface SkyscrapersBoardProps {
  size: BoardSize;
  grid: number[][];
  notes: number[][];
  clues: Clues;
  validation: ValidationResult;
  selectedCell: { row: number; col: number } | null;
  checkedErrors: Set<string>;
  activeHint: HintResult | null;
  lastPlacedCell: { row: number; col: number; seq: number } | null;
  showSightlines: boolean;
  isVictory: boolean;
  theme: StudioThemeTokens;
  paletteId: MaterialPaletteId;
  cellSize: number;
  clueSize: number;
  onSelectCell: (row: number, col: number) => void;
}

const VICTORY_SPARKS = [
  { vx: '-36px', vy: '-48px', vr: '-120deg', left: '20%', top: '28%', delay: '40ms' },
  { vx: '40px', vy: '-52px', vr: '130deg', left: '78%', top: '26%', delay: '90ms' },
  { vx: '-50px', vy: '-18px', vr: '-170deg', left: '16%', top: '62%', delay: '140ms' },
  { vx: '46px', vy: '-20px', vr: '160deg', left: '82%', top: '58%', delay: '190ms' },
  { vx: '0px', vy: '-58px', vr: '80deg', left: '50%', top: '16%', delay: '60ms' },
  { vx: '22px', vy: '34px', vr: '110deg', left: '66%', top: '78%', delay: '170ms' },
  { vx: '-24px', vy: '30px', vr: '-90deg', left: '34%', top: '76%', delay: '120ms' },
];

export const SkyscrapersBoard: React.FC<SkyscrapersBoardProps> = ({
  size,
  grid,
  notes,
  clues,
  validation,
  selectedCell,
  checkedErrors,
  activeHint,
  lastPlacedCell,
  showSightlines,
  isVictory,
  theme,
  paletteId,
  cellSize,
  clueSize,
  onSelectCell,
}) => {
  // Şasi için deterministik ahşap/taş damar çizgileri
  const grainLines = useMemo(() => {
    const rand = mulberry32(size * 701 + 19);
    const out: string[] = [];
    for (let i = 0; i < 12; i++) {
      const y = (i + 0.5) * (100 / 12);
      const midY = y + (rand() - 0.5) * 4;
      out.push(`M 0 ${y.toFixed(1)} Q 50 ${midY.toFixed(1)} 100 ${(y + (rand() - 0.5) * 2).toFixed(1)}`);
    }
    return out;
  }, [size]);

  const gap = size === 6 ? 3 : 4;
  const cavityPad = cellSize >= 56 ? 10 : cellSize >= 42 ? 8 : 6;
  const boardInnerWidth = size * cellSize + (size - 1) * gap + cavityPad * 2;
  const clueFontPx = Math.max(12, Math.min(20, Math.round(clueSize * 0.46)));

  const isClueHighlighted = (dir: Direction, index: number): boolean => {
    if (activeHint?.highlightDirection === dir) {
      if ((dir === 'left' || dir === 'right') && activeHint.highlightRow === index) return true;
      if ((dir === 'top' || dir === 'bottom') && activeHint.highlightCol === index) return true;
    }
    if (!showSightlines || !selectedCell) return false;
    if (dir === 'left' || dir === 'right') return selectedCell.row === index;
    return selectedCell.col === index;
  };

  const renderClueBadge = (dir: Direction, index: number) => {
    const status = validation.lineStatuses[dir][index];
    const value = clues[dir][index];
    const highlighted = isClueHighlighted(dir, index);

    const isSatisfied = status.state === 'satisfied';
    const isViolated = status.state === 'violated';

    let color = theme.rulerTextInside;
    let bg = 'transparent';
    let border = '1px solid transparent';

    if (value === null) {
      color = theme.rulerTextOutside;
    } else if (isViolated) {
      color = theme.semantic.warnIcon;
      bg = theme.isDark ? 'rgba(240,186,89,0.16)' : 'rgba(217,130,24,0.18)';
      border = `1px solid ${theme.semantic.warnBorder}`;
    } else if (isSatisfied) {
      color = theme.semantic.successIcon;
      bg = theme.isDark ? 'rgba(102,199,148,0.14)' : 'rgba(56,133,96,0.18)';
      border = `1px solid ${theme.semantic.successBorder}`;
    } else if (highlighted) {
      color = theme.rulerTextActive;
      bg = theme.isDark ? 'rgba(255,255,255,0.06)' : 'rgba(0,0,0,0.12)';
      border = `1px solid ${theme.chassisBorder}`;
    }

    const dirName =
      dir === 'top' ? 'Üst' : dir === 'bottom' ? 'Alt' : dir === 'left' ? 'Sol' : 'Sağ';
    const stateLabel =
      value === null
        ? 'boş ipucu'
        : isViolated
        ? 'çelişki'
        : isSatisfied
        ? 'sağlandı'
        : 'bekliyor';

    return (
      <div
        key={`${dir}-${index}`}
        aria-label={`${dirName} ${index + 1}. ipucu: ${value ?? 'yok'}, ${stateLabel}`}
        style={{
          width: dir === 'left' || dir === 'right' ? clueSize : cellSize,
          height: dir === 'top' || dir === 'bottom' ? clueSize : cellSize,
          color,
          backgroundColor: bg,
          border,
          fontSize: `${clueFontPx}px`,
        }}
        className={`relative flex items-center justify-center rounded-lg font-mono-num font-semibold transition-colors duration-150 ${
          isViolated ? 'animate-dead-pocket' : ''
        }`}
      >
        {value === null ? (
          <span className="opacity-50" aria-hidden="true">
            –
          </span>
        ) : (
          <span className="flex items-center gap-0.5 leading-none">
            <span>{value}</span>
            {isSatisfied && (
              <Check className="w-2.5 h-2.5 sm:w-3 sm:h-3 shrink-0" strokeWidth={3} aria-hidden="true" />
            )}
            {isViolated && (
              <AlertTriangle
                className="w-2.5 h-2.5 sm:w-3 sm:h-3 shrink-0"
                strokeWidth={2.6}
                aria-hidden="true"
              />
            )}
          </span>
        )}
      </div>
    );
  };

  return (
    <div
      data-testid="skyscrapers-board"
      data-size={size}
      data-victory={isVictory ? 'true' : 'false'}
      className="relative inline-flex flex-col items-center justify-center rounded-[18px] sm:rounded-[24px] lg:rounded-[26px] select-none transition-colors duration-200"
      style={{
        background: `linear-gradient(145deg, ${theme.chassisFrom} 0%, ${theme.chassisVia} 52%, ${theme.chassisTo} 100%)`,
        border: `1.5px solid ${theme.chassisBorder}`,
        padding: cellSize >= 56 ? '14px' : cellSize >= 42 ? '10px' : '8px',
        boxShadow:
          '0 24px 56px -16px rgba(24,16,10,0.48), inset 0 1px 0 rgba(255,255,255,0.22)',
      }}
    >
      {/* Deterministik şasi damar dokusu */}
      <svg
        viewBox="0 0 100 100"
        preserveAspectRatio="none"
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 w-full h-full rounded-[17px] sm:rounded-[23px] opacity-80"
      >
        {grainLines.map((d, idx) => (
          <path key={idx} d={d} fill="none" stroke={theme.grainStroke} strokeWidth="0.45" />
        ))}
      </svg>

      {/* Zafer kıvılcımları */}
      {isVictory && (
        <div className="pointer-events-none absolute inset-0 overflow-hidden rounded-[22px] z-20">
          <div
            className="animate-board-shimmer absolute inset-y-0 -left-1/3 w-1/2"
            style={{
              background:
                'linear-gradient(90deg, transparent 0%, rgba(255,235,175,0.48) 50%, transparent 100%)',
            }}
          />
          {VICTORY_SPARKS.map((sp, i) => (
            <span
              key={i}
              className="animate-victory-spark absolute w-2.5 h-2.5 rounded-sm"
              style={
                {
                  left: sp.left,
                  top: sp.top,
                  backgroundColor: theme.swatchAccent,
                  animationDelay: sp.delay,
                  '--vx': sp.vx,
                  '--vy': sp.vy,
                  '--vr': sp.vr,
                } as React.CSSProperties
              }
            />
          ))}
        </div>
      )}

      <div className="relative z-10 flex flex-col items-center">
        {/* ÜST İPUÇLARI */}
        <div
          className="flex items-center"
          style={{
            marginBottom: `${Math.max(4, gap + 1)}px`,
            gap: `${gap}px`,
            paddingLeft: `${cavityPad}px`,
            paddingRight: `${cavityPad}px`,
          }}
        >
          {Array.from({ length: size }, (_, c) => renderClueBadge('top', c))}
        </div>

        {/* ORTA SATIR: SOL İPUCU + İÇ OYUK HAZNE + SAĞ İPUCU */}
        <div className="flex items-center">
          {/* Sol ipuçları */}
          <div
            className="flex flex-col"
            style={{
              marginRight: `${Math.max(4, gap + 1)}px`,
              gap: `${gap}px`,
              paddingTop: `${cavityPad}px`,
              paddingBottom: `${cavityPad}px`,
            }}
          >
            {Array.from({ length: size }, (_, r) => renderClueBadge('left', r))}
          </div>

          {/* 3. Katman: Derin inset gölgeli iç oyuk hazne */}
          <div
            className="relative rounded-xl sm:rounded-2xl"
            style={{
              width: `${boardInnerWidth}px`,
              padding: `${cavityPad}px`,
              backgroundColor: theme.cavityBg,
              border: `1.5px solid ${theme.cavityBorder}`,
              boxShadow: 'inset 0 6px 18px rgba(0,0,0,0.72)',
            }}
          >
            <div
              role="grid"
              aria-label={`${size}×${size} Gökdelenler oyun tahtası`}
              className="grid"
              style={{
                gridTemplateColumns: `repeat(${size}, ${cellSize}px)`,
                gridTemplateRows: `repeat(${size}, ${cellSize}px)`,
                gap: `${gap}px`,
              }}
            >
              {Array.from({ length: size }, (_, r) =>
                Array.from({ length: size }, (_, c) => {
                  const value = grid[r][c];
                  const noteMask = notes[r][c];
                  const key = cellKey(r, c);
                  const isSelected = selectedCell?.row === r && selectedCell?.col === c;
                  const isAligned =
                    showSightlines &&
                    selectedCell !== null &&
                    !isSelected &&
                    (selectedCell.row === r || selectedCell.col === c);
                  const isDuplicate = validation.conflicts.duplicateCells.has(key);
                  const isCheckedErr = checkedErrors.has(key);
                  const isClueConflict = validation.conflicts.cells.has(key) && !isDuplicate;
                  const isHintCell =
                    activeHint?.highlightCell?.row === r && activeHint?.highlightCell?.col === c;
                  const isHintLine =
                    activeHint !== null &&
                    !isHintCell &&
                    ((activeHint.highlightRow !== null && activeHint.highlightRow === r) ||
                      (activeHint.highlightCol !== null && activeHint.highlightCol === c));
                  const isRowDone = validation.rowComplete[r];
                  const isColDone = validation.colComplete[c];
                  const justPlaced =
                    lastPlacedCell?.row === r && lastPlacedCell?.col === c;

                  const socketBg = isSelected
                    ? theme.socketHoverBg
                    : isAligned
                    ? theme.socketHoverBg
                    : theme.socketBg;

                  let borderColor = theme.socketBorder;
                  let ringStyle = 'none';

                  if (isDuplicate || isCheckedErr) {
                    borderColor = theme.semantic.warnIcon;
                    ringStyle = `0 0 0 2px ${theme.semantic.warnIcon}`;
                  } else if (isHintCell) {
                    borderColor = theme.sliderFrom;
                    ringStyle = `0 0 0 2.5px ${theme.sliderFrom}`;
                  } else if (isSelected) {
                    borderColor = theme.sliderFrom;
                    ringStyle = `0 0 0 2px ${theme.sliderFrom}`;
                  } else if (isHintLine) {
                    borderColor = theme.sliderVia;
                  } else if (isRowDone && isColDone && !isClueConflict) {
                    borderColor = theme.semantic.successIcon;
                  }

                  const noteValues: number[] = [];
                  if (value === 0 && noteMask !== 0) {
                    for (let v = 1; v <= size; v++) {
                      if (noteMask & (1 << (v - 1))) noteValues.push(v);
                    }
                  }

                  const statusText = isDuplicate
                    ? ', tekrar çakışması'
                    : isCheckedErr
                    ? ', hatalı yerleşim'
                    : '';
                  const ariaLabel =
                    value > 0
                      ? `${r + 1}. satır, ${c + 1}. sütun, ${value} katlı bina${statusText}`
                      : `${r + 1}. satır, ${c + 1}. sütun, boş${
                          noteValues.length ? `, notlar: ${noteValues.join(', ')}` : ''
                        }`;

                  const victoryDelayMs = (r + c) * 55;

                  return (
                    <button
                      key={key}
                      type="button"
                      role="gridcell"
                      aria-label={ariaLabel}
                      aria-selected={isSelected}
                      data-cell={`${r}-${c}`}
                      data-value={value}
                      onClick={() => onSelectCell(r, c)}
                      className={`group relative flex items-center justify-center rounded-[8px] sm:rounded-[10px] overflow-hidden focus:outline-none focus-visible:ring-2 focus-visible:ring-offset-1 transition-colors duration-150 ${
                        isVictory ? 'animate-victory-piece' : ''
                      }`}
                      style={{
                        width: `${cellSize}px`,
                        height: `${cellSize}px`,
                        backgroundColor: socketBg,
                        border: `1.5px solid ${borderColor}`,
                        boxShadow:
                          ringStyle !== 'none'
                            ? `${ringStyle}, inset 0 2px 5px rgba(0,0,0,0.48)`
                            : 'inset 0 2px 5px rgba(0,0,0,0.48)',
                        animationDelay: isVictory ? `${victoryDelayMs}ms` : undefined,
                      }}
                    >
                      {/* İpucu satır/sütun yumuşak ışığı */}
                      {isHintLine && (
                        <span
                          aria-hidden="true"
                          className="pointer-events-none absolute inset-0"
                          style={{ backgroundColor: 'rgba(232,194,102,0.12)' }}
                        />
                      )}

                      {/* İpucu hedef hücrede önerilen aday gösterimi */}
                      {isHintCell && value === 0 && activeHint?.candidates.length ? (
                        <div className="flex flex-col items-center justify-center px-1 text-center">
                          <span
                            className="font-mono-num font-semibold leading-tight"
                            style={{
                              color: theme.sliderFrom,
                              fontSize: `${Math.max(10, Math.round(cellSize * 0.24))}px`,
                            }}
                          >
                            {activeHint.suggestedValue
                              ? activeHint.suggestedValue
                              : activeHint.candidates.join('·')}
                          </span>
                        </div>
                      ) : value > 0 ? (
                        <div
                          key={`${key}-${value}-${justPlaced ? lastPlacedCell.seq : 0}`}
                          className={`relative w-full h-full p-[2px] ${
                            justPlaced ? 'animate-settle' : ''
                          }`}
                        >
                          <SkyscraperSvg
                            height={value}
                            maxHeight={size}
                            paletteId={paletteId}
                            seed={r * 11 + c * 7 + 3}
                            showNumber
                          />
                          {justPlaced && (
                            <span
                              aria-hidden="true"
                              className="animate-piece-sheen pointer-events-none absolute inset-0"
                              style={{
                                background:
                                  'linear-gradient(90deg, transparent, rgba(255,255,255,0.42), transparent)',
                              }}
                            />
                          )}
                        </div>
                      ) : noteValues.length > 0 ? (
                        <div
                          className="grid w-full h-full p-1 place-items-center"
                          style={{
                            gridTemplateColumns: size <= 4 ? 'repeat(2, 1fr)' : 'repeat(3, 1fr)',
                          }}
                        >
                          {Array.from({ length: size }, (_, idx) => {
                            const nv = idx + 1;
                            const active = (noteMask & (1 << idx)) !== 0;
                            return (
                              <span
                                key={nv}
                                className="font-mono-num font-semibold leading-none"
                                style={{
                                  fontSize: `${Math.max(8, Math.round(cellSize * (size === 6 ? 0.17 : 0.21)))}px`,
                                  color: active ? theme.rulerTextActive : 'transparent',
                                }}
                              >
                                {nv}
                              </span>
                            );
                          })}
                        </div>
                      ) : (
                        <span
                          aria-hidden="true"
                          className="w-1.5 h-1.5 rounded-full opacity-20 group-hover:opacity-45 transition-opacity"
                          style={{ backgroundColor: theme.rulerTextInside }}
                        />
                      )}

                      {/* Çakışma / kontrol hatası simgesi (renk tek başına bilgi taşımaz) */}
                      {(isDuplicate || isCheckedErr) && (
                        <span
                          aria-hidden="true"
                          className="pointer-events-none absolute top-0.5 right-0.5 flex items-center justify-center w-4 h-4 rounded-full"
                          style={{
                            backgroundColor: theme.semantic.warnIcon,
                            color: '#1A1206',
                          }}
                        >
                          <AlertTriangle className="w-2.5 h-2.5" strokeWidth={2.8} />
                        </span>
                      )}
                    </button>
                  );
                })
              )}
            </div>
          </div>

          {/* Sağ ipuçları */}
          <div
            className="flex flex-col"
            style={{
              marginLeft: `${Math.max(4, gap + 1)}px`,
              gap: `${gap}px`,
              paddingTop: `${cavityPad}px`,
              paddingBottom: `${cavityPad}px`,
            }}
          >
            {Array.from({ length: size }, (_, r) => renderClueBadge('right', r))}
          </div>
        </div>

        {/* ALT İPUÇLARI */}
        <div
          className="flex items-center"
          style={{
            marginTop: `${Math.max(4, gap + 1)}px`,
            gap: `${gap}px`,
            paddingLeft: `${cavityPad}px`,
            paddingRight: `${cavityPad}px`,
          }}
        >
          {Array.from({ length: size }, (_, c) => renderClueBadge('bottom', c))}
        </div>
      </div>
    </div>
  );
};
