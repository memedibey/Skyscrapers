import React, { useMemo, useState } from 'react';
import { AlertTriangle, Check } from 'lucide-react';
import {
  type BuildingStyleId,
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
import type { PlacementToolMode } from './ActionControls';
import { SkyscraperSvg } from './SkyscraperSvg';

export interface ClueHoverInfo {
  dir: Direction;
  index: number;
  visibleCount: number;
  expected: number | null;
}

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
  showBuildingNumbers?: boolean;
  activeHeight?: number | null;
  toolMode?: PlacementToolMode;
  isVictory: boolean;
  theme: StudioThemeTokens;
  paletteId: MaterialPaletteId;
  buildingStyle?: BuildingStyleId;
  cellSize: number;
  clueSize: number;
  onSelectCell: (row: number, col: number, shiftKey?: boolean) => void;
  onPointerDownCell?: (row: number, col: number, e: React.PointerEvent<HTMLButtonElement>) => void;
  onReleaseBrush?: () => void;
  onHoverClue?: (info: ClueHoverInfo | null) => void;
  dragOriginCell?: { row: number; col: number } | null;
  dragHoverCell?: { row: number; col: number } | null;
  dragPreviewHeight?: number | null;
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

function isHexDark(hex: string): boolean {
  const clean = hex.replace('#', '');
  if (clean.length !== 6) return true;
  const r = parseInt(clean.slice(0, 2), 16);
  const g = parseInt(clean.slice(2, 4), 16);
  const b = parseInt(clean.slice(4, 6), 16);
  return (0.299 * r + 0.587 * g + 0.114 * b) / 255 < 0.55;
}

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
  showBuildingNumbers = false,
  activeHeight = null,
  toolMode = 'place',
  isVictory,
  theme,
  paletteId,
  buildingStyle = 'classic',
  cellSize,
  clueSize,
  onSelectCell,
  onPointerDownCell,
  onReleaseBrush,
  onHoverClue,
  dragOriginCell = null,
  dragHoverCell = null,
  dragPreviewHeight = null,
}) => {
  const [hoveredClue, setHoveredClue] = useState<{ dir: Direction; index: number } | null>(null);
  const [hoveredCell, setHoveredCell] = useState<{ row: number; col: number } | null>(null);
  const isLightBoard = !theme.isDark;

  const sightSimulation = useMemo(() => {
    if (!hoveredClue) return null;
    const { dir, index } = hoveredClue;
    const visibleKeys = new Set<string>();
    const blockedKeys = new Set<string>();
    const lineKeys = new Set<string>();
    let maxSeen = 0;

    for (let step = 0; step < size; step++) {
      const r =
        dir === 'top' ? step : dir === 'bottom' ? size - 1 - step : index;
      const c =
        dir === 'left' ? step : dir === 'right' ? size - 1 - step : index;
      const k = cellKey(r, c);
      lineKeys.add(k);
      const val = grid[r][c];
      if (val > 0) {
        if (val > maxSeen) {
          maxSeen = val;
          visibleKeys.add(k);
        } else {
          blockedKeys.add(k);
        }
      }
    }

    return {
      dir,
      index,
      visibleKeys,
      blockedKeys,
      lineKeys,
      visibleCount: visibleKeys.size,
      expected: clues[dir][index],
    };
  }, [hoveredClue, grid, clues, size]);

  const handleClueEnter = (dir: Direction, index: number) => {
    setHoveredClue({ dir, index });
    if (onHoverClue) {
      let maxSeen = 0;
      let count = 0;
      for (let step = 0; step < size; step++) {
        const r = dir === 'top' ? step : dir === 'bottom' ? size - 1 - step : index;
        const c = dir === 'left' ? step : dir === 'right' ? size - 1 - step : index;
        const val = grid[r][c];
        if (val > maxSeen) {
          maxSeen = val;
          count++;
        }
      }
      onHoverClue({ dir, index, visibleCount: count, expected: clues[dir][index] });
    }
  };

  const handleClueLeave = () => {
    setHoveredClue(null);
    onHoverClue?.(null);
  };

  const grainLines = useMemo(() => {
    const rand = mulberry32(size * 701 + 19);
    const out: string[] = [];
    for (let i = 0; i < 16; i++) {
      const y = (i + 0.5) * (100 / 16);
      const midY = y + (rand() - 0.5) * 3.4;
      out.push(
        `M 0 ${y.toFixed(1)} Q 50 ${midY.toFixed(1)} 100 ${(y + (rand() - 0.5) * 1.6).toFixed(1)}`
      );
    }
    return out;
  }, [size]);

  const isChassisDark = isHexDark(theme.chassisVia);
  const gap = 3;
  const channelGap = cellSize >= 68 ? 3 : 2;
  const cavityPad = cellSize >= 68 ? 5 : cellSize >= 46 ? 4 : 3;
  const boardInnerWidth = size * cellSize + (size - 1) * gap + cavityPad * 2;
  const clueFontPx = Math.max(12, Math.min(20, Math.round(clueSize * 0.56)));
  const rivetSize = Math.max(12, Math.min(17, Math.round(clueSize * 0.5)));

  const isClueHighlighted = (dir: Direction, index: number): boolean => {
    if (activeHint?.highlightDirection === dir) {
      if ((dir === 'left' || dir === 'right') && activeHint.highlightRow === index) return true;
      if ((dir === 'top' || dir === 'bottom') && activeHint.highlightCol === index) return true;
    }
    if (!showSightlines || !selectedCell) return false;
    if (dir === 'left' || dir === 'right') return selectedCell.row === index;
    return selectedCell.col === index;
  };

  /** Şasinin 4 köşesinde fırçalı pirinç pusula rozetleri */
  const renderCornerRivet = (corner: 'tl' | 'tr' | 'bl' | 'br') => (
    <div
      key={corner}
      aria-hidden="true"
      className="flex items-center justify-center shrink-0"
      style={{ width: clueSize, height: clueSize }}
    >
      <div
        className="relative flex items-center justify-center rounded-full"
        style={{
          width: rivetSize,
          height: rivetSize,
          background: `linear-gradient(145deg, ${theme.sliderFrom} 0%, ${theme.sliderVia} 58%, ${theme.sliderTo} 100%)`,
          border: `1px solid ${isChassisDark ? 'rgba(0,0,0,0.45)' : 'rgba(68,46,16,0.38)'}`,
          boxShadow: isChassisDark
            ? 'inset 0 1px 1px rgba(255,255,255,0.52), 0 2px 4px rgba(0,0,0,0.55)'
            : 'inset 0 1px 1px rgba(255,255,255,0.72), 0 1.5px 3px rgba(28,20,10,0.28)',
        }}
      >
        <svg viewBox="0 0 16 16" className="w-[70%] h-[70%] opacity-65">
          <line
            x1="8"
            y1="2.5"
            x2="8"
            y2="13.5"
            stroke={isChassisDark ? '#2B1B08' : '#3E270C'}
            strokeWidth="1.2"
            strokeLinecap="round"
          />
          <line
            x1="2.5"
            y1="8"
            x2="13.5"
            y2="8"
            stroke={isChassisDark ? '#2B1B08' : '#3E270C'}
            strokeWidth="1.2"
            strokeLinecap="round"
          />
          <circle
            cx="8"
            cy="8"
            r="1.7"
            fill={theme.sliderFrom}
            stroke={isChassisDark ? '#2B1B08' : '#3E270C'}
            strokeWidth="0.9"
          />
        </svg>
      </div>
    </div>
  );

  /** Mimari pahlı satır/sütun görüş göstergesi madalyonu */
  const renderClueBadge = (dir: Direction, index: number) => {
    const status = validation.lineStatuses[dir][index];
    const value = clues[dir][index];
    const highlighted = isClueHighlighted(dir, index);

    const isSatisfied = status.state === 'satisfied';
    const isViolated = status.state === 'violated';

    let color = isChassisDark ? '#F5EBD8' : '#261C12';
    let bg = isChassisDark
      ? 'linear-gradient(160deg, rgba(255,255,255,0.08) 0%, rgba(0,0,0,0.34) 100%)'
      : 'linear-gradient(160deg, rgba(255,255,255,0.82) 0%, rgba(220,206,184,0.65) 100%)';
    let borderColor = isChassisDark ? 'rgba(255,236,195,0.22)' : 'rgba(62,44,20,0.22)';
    let notchColor = isChassisDark ? 'rgba(232,194,102,0.52)' : 'rgba(110,74,32,0.45)';
    let glowShadow = isChassisDark
      ? 'inset 0 1px 0 rgba(255,255,255,0.12), 0 2px 5px rgba(0,0,0,0.42)'
      : 'inset 0 1px 0 rgba(255,255,255,0.88), 0 2px 5px rgba(48,34,18,0.12)';

    if (value === null) {
      color = theme.rulerTextOutside;
      bg = 'transparent';
      borderColor = 'transparent';
      notchColor = 'transparent';
      glowShadow = 'none';
    } else if (isViolated) {
      color = isChassisDark ? '#FEF3C7' : '#451A03';
      bg = 'rgba(245, 158, 11, 0.24)';
      borderColor = 'rgba(251, 191, 36, 0.90)';
      notchColor = '#FBBF24';
      glowShadow = '0 0 12px -2px rgba(245,158,11,0.52), inset 0 1px 0 rgba(255,255,255,0.22)';
    } else if (isSatisfied) {
      color = isChassisDark ? '#86EFAC' : '#14532D';
      bg = isChassisDark ? 'rgba(34,197,94,0.22)' : 'rgba(22,101,52,0.16)';
      borderColor = isChassisDark ? 'rgba(134,239,172,0.62)' : 'rgba(22,101,52,0.50)';
      notchColor = isChassisDark ? '#4ADE80' : '#15803D';
      glowShadow = '0 0 10px -2px rgba(34,197,94,0.34), inset 0 1px 0 rgba(255,255,255,0.18)';
    } else if (highlighted) {
      color = isChassisDark ? '#FFFBEB' : '#1E140B';
      bg = isChassisDark
        ? `linear-gradient(160deg, ${theme.sliderFrom}55 0%, ${theme.sliderTo}77 100%)`
        : `linear-gradient(160deg, rgba(255,252,245,0.96) 0%, ${theme.sliderFrom}44 100%)`;
      borderColor = isChassisDark ? '#FFFBEB' : theme.sliderTo;
      notchColor = isChassisDark ? '#FFFBEB' : theme.sliderTo;
      glowShadow = `0 0 12px -3px ${theme.sliderFrom}99, inset 0 1px 0 rgba(255,255,255,0.34)`;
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

    const slotW = dir === 'left' || dir === 'right' ? clueSize : cellSize;
    const slotH = dir === 'top' || dir === 'bottom' ? clueSize : cellSize;
    const isTightClue = clueSize <= 28;
    const medH = Math.max(22, Math.min(36, clueSize - 2));

    const notchStyle: React.CSSProperties =
      dir === 'top'
        ? {
            bottom: -4.5,
            left: '50%',
            transform: 'translateX(-50%)',
            borderLeft: '4px solid transparent',
            borderRight: '4px solid transparent',
            borderTop: `4.5px solid ${notchColor}`,
          }
        : dir === 'bottom'
        ? {
            top: -4.5,
            left: '50%',
            transform: 'translateX(-50%)',
            borderLeft: '4px solid transparent',
            borderRight: '4px solid transparent',
            borderBottom: `4.5px solid ${notchColor}`,
          }
        : dir === 'left'
        ? {
            right: -4.5,
            top: '50%',
            transform: 'translateY(-50%)',
            borderTop: '4px solid transparent',
            borderBottom: '4px solid transparent',
            borderLeft: `4.5px solid ${notchColor}`,
          }
        : {
            left: -4.5,
            top: '50%',
            transform: 'translateY(-50%)',
            borderTop: '4px solid transparent',
            borderBottom: '4px solid transparent',
            borderRight: `4.5px solid ${notchColor}`,
          };

    const isClueHovered = hoveredClue?.dir === dir && hoveredClue?.index === index;

    return (
      <div
        key={`${dir}-${index}`}
        className="flex items-center justify-center shrink-0"
        style={{ width: slotW, height: slotH }}
      >
        <button
          type="button"
          disabled={value === null}
          onMouseEnter={value !== null ? () => handleClueEnter(dir, index) : undefined}
          onMouseLeave={value !== null ? handleClueLeave : undefined}
          onFocus={value !== null ? () => handleClueEnter(dir, index) : undefined}
          onBlur={value !== null ? handleClueLeave : undefined}
          onClick={
            value !== null
              ? () => (isClueHovered ? handleClueLeave() : handleClueEnter(dir, index))
              : undefined
          }
          aria-label={`${dirName} ${index + 1}. ipucu: ${value ?? 'yok'}, ${stateLabel}`}
          style={{
            width: value === null ? undefined : `${medH}px`,
            height: `${medH}px`,
            color,
            background: bg,
            borderWidth: value === null ? '0px' : '1.2px',
            borderStyle: 'solid',
            borderColor: isClueHovered ? theme.sliderFrom : borderColor,
            fontSize: `${clueFontPx}px`,
            boxShadow: isClueHovered
              ? `0 0 16px -1px ${theme.sliderFrom}AA, inset 0 1px 0 rgba(255,255,255,0.4)`
              : glowShadow,
            transform: isClueHovered ? 'scale(1.09)' : undefined,
          }}
          className={`relative flex items-center justify-center rounded-[11px] font-mono-num font-bold transition-all duration-150 focus:outline-none ${
            value !== null ? 'cursor-pointer' : 'cursor-default'
          } ${isViolated ? 'animate-dead-pocket' : ''}`}
        >
          {value === null ? (
            <span aria-hidden="true" />
          ) : (
            <>
              {isTightClue && (
                <span aria-hidden="true" className="absolute -inset-1.5" />
              )}
              <span className="leading-none">{value}</span>
              {isViolated && (
                <span
                  aria-hidden="true"
                  className={`pointer-events-none absolute -top-1.5 -right-1.5 flex items-center justify-center rounded-full shadow ${
                    isTightClue ? 'w-3 h-3' : 'w-3.5 h-3.5'
                  }`}
                  style={{ backgroundColor: '#FBBF24', color: '#1C1408' }}
                >
                  <AlertTriangle className={isTightClue ? 'w-2 h-2' : 'w-2.5 h-2.5'} strokeWidth={3} />
                </span>
              )}
              {isSatisfied && (
                <span
                  aria-hidden="true"
                  className={`pointer-events-none absolute -top-1.5 -right-1.5 flex items-center justify-center rounded-full shadow ${
                    isTightClue ? 'w-3 h-3' : 'w-3.5 h-3.5'
                  }`}
                  style={{ backgroundColor: '#22C55E', color: '#052E16' }}
                >
                  <Check className={isTightClue ? 'w-2 h-2' : 'w-2.5 h-2.5'} strokeWidth={3.5} />
                </span>
              )}
              <span
                aria-hidden="true"
                className="pointer-events-none absolute w-0 h-0"
                style={notchStyle}
              />
            </>
          )}
        </button>
      </div>
    );
  };

  return (
    <div
      data-testid="skyscrapers-board"
      data-size={size}
      data-victory={isVictory ? 'true' : 'false'}
      className="relative inline-flex flex-col items-center justify-center rounded-[18px] sm:rounded-[22px] select-none transition-colors duration-200"
      style={{
        background: `linear-gradient(145deg, ${theme.chassisFrom} 0%, ${theme.chassisVia} 52%, ${theme.chassisTo} 100%)`,
        border: `1.5px solid ${theme.chassisBorder}`,
        padding: cellSize >= 68 ? '6px' : cellSize >= 46 ? '5px' : '4px',
        boxShadow: isChassisDark
          ? '0 26px 64px -18px rgba(0,0,0,0.68), inset 0 1px 0 rgba(255,255,255,0.28), inset 0 -1.5px 0 rgba(0,0,0,0.45)'
          : '0 22px 52px -18px rgba(28,20,10,0.30), inset 0 1px 0 rgba(255,255,255,0.78), inset 0 -1.5px 0 rgba(88,64,34,0.22)',
      }}
    >
      {/* Deterministik damar dokusu */}
      <svg
        viewBox="0 0 100 100"
        preserveAspectRatio="none"
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 w-full h-full rounded-[17px] sm:rounded-[21px] opacity-85"
      >
        {grainLines.map((d, idx) => (
          <path key={idx} d={d} fill="none" stroke={theme.grainStroke} strokeWidth="0.45" />
        ))}
      </svg>

      {/* Zafer kıvılcımları */}
      {isVictory && (
        <div className="pointer-events-none absolute inset-0 overflow-hidden rounded-[26px] z-20">
          <div
            className="animate-board-shimmer absolute inset-y-0 -left-1/3 w-1/2"
            style={{
              background:
                'linear-gradient(90deg, transparent 0%, rgba(255,235,175,0.5) 50%, transparent 100%)',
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
        {/* ÜST ŞERİT */}
        <div className="flex items-center" style={{ marginBottom: `${channelGap}px` }}>
          {renderCornerRivet('tl')}
          <div
            className="flex items-center"
            style={{
              marginLeft: `${channelGap}px`,
              marginRight: `${channelGap}px`,
              gap: `${gap}px`,
              paddingLeft: `${cavityPad}px`,
              paddingRight: `${cavityPad}px`,
            }}
          >
            {Array.from({ length: size }, (_, c) => renderClueBadge('top', c))}
          </div>
          {renderCornerRivet('tr')}
        </div>

        {/* ORTA SATIR */}
        <div className="flex items-center">
          <div
            className="flex flex-col"
            style={{
              marginRight: `${channelGap}px`,
              gap: `${gap}px`,
              paddingTop: `${cavityPad}px`,
              paddingBottom: `${cavityPad}px`,
            }}
          >
            {Array.from({ length: size }, (_, r) => renderClueBadge('left', r))}
          </div>

          {/* Şehir haznesi (gündüz temalarında güneş alan krem/kumtaşı!) */}
          <div
            className="relative rounded-[14px] sm:rounded-[18px]"
            style={{
              width: `${boardInnerWidth}px`,
              padding: `${cavityPad}px`,
              backgroundColor: theme.cavityBg,
              border: `1.5px solid ${theme.cavityBorder}`,
              boxShadow: isLightBoard
                ? 'inset 0 5px 14px rgba(56,42,24,0.16), 0 1px 0 rgba(255,255,255,0.68)'
                : 'inset 0 8px 24px rgba(0,0,0,0.74), 0 1px 0 rgba(255,255,255,0.14)',
            }}
          >
            <div
              role="grid"
              aria-label={`${size}×${size} Gökdelenler oyun tahtası`}
              className="relative grid"
              style={{
                gridTemplateColumns: `repeat(${size}, ${cellSize}px)`,
                gridTemplateRows: `repeat(${size}, ${cellSize}px)`,
                gap: `${gap}px`,
              }}
            >
              {/* Canlı görüş ışını (ipucunun üzerine gelince!) */}
              {sightSimulation && (
                <span
                  aria-hidden="true"
                  className="pointer-events-none absolute z-30 rounded-full transition-all duration-150"
                  style={
                    sightSimulation.dir === 'top' || sightSimulation.dir === 'bottom'
                      ? {
                          left: `${sightSimulation.index * (cellSize + gap)}px`,
                          top: 0,
                          width: `${cellSize}px`,
                          bottom: 0,
                          background:
                            sightSimulation.dir === 'top'
                              ? 'linear-gradient(180deg, rgba(245,190,68,0.28) 0%, rgba(245,190,68,0.04) 100%)'
                              : 'linear-gradient(0deg, rgba(245,190,68,0.28) 0%, rgba(245,190,68,0.04) 100%)',
                          boxShadow: 'inset 0 0 0 2px rgba(234,179,8,0.72)',
                          borderRadius: '12px',
                        }
                      : {
                          top: `${sightSimulation.index * (cellSize + gap)}px`,
                          left: 0,
                          height: `${cellSize}px`,
                          right: 0,
                          background:
                            sightSimulation.dir === 'left'
                              ? 'linear-gradient(90deg, rgba(245,190,68,0.28) 0%, rgba(245,190,68,0.04) 100%)'
                              : 'linear-gradient(270deg, rgba(245,190,68,0.28) 0%, rgba(245,190,68,0.04) 100%)',
                          boxShadow: 'inset 0 0 0 2px rgba(234,179,8,0.72)',
                          borderRadius: '12px',
                        }
                  }
                />
              )}
              {/* Altın görüş hattı */}
              {showSightlines && selectedCell && (
                <>
                  <span
                    aria-hidden="true"
                    className="pointer-events-none absolute left-0 right-0 z-10 rounded-full"
                    style={{
                      top: `${selectedCell.row * (cellSize + gap) + cellSize / 2 - 0.5}px`,
                      height: '1px',
                      background: `linear-gradient(90deg, ${theme.sliderFrom}88 0%, ${theme.sliderFrom}24 50%, ${theme.sliderFrom}88 100%)`,
                    }}
                  />
                  <span
                    aria-hidden="true"
                    className="pointer-events-none absolute top-0 bottom-0 z-10 rounded-full"
                    style={{
                      left: `${selectedCell.col * (cellSize + gap) + cellSize / 2 - 0.5}px`,
                      width: '1px',
                      background: `linear-gradient(180deg, ${theme.sliderFrom}88 0%, ${theme.sliderFrom}24 50%, ${theme.sliderFrom}88 100%)`,
                    }}
                  />
                </>
              )}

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
                  const justPlaced = lastPlacedCell?.row === r && lastPlacedCell?.col === c;

                  const socketBg = isSelected || isAligned ? theme.socketHoverBg : theme.socketBg;
                  const isSightVisible = sightSimulation?.visibleKeys.has(key) ?? false;
                  const isSightBlocked = sightSimulation?.blockedKeys.has(key) ?? false;
                  const showGhost =
                    value === 0 &&
                    toolMode === 'place' &&
                    activeHeight !== null &&
                    hoveredCell?.row === r &&
                    hoveredCell?.col === c &&
                    !sightSimulation;

                  let borderColor = theme.socketBorder;
                  let borderWidth = '1px';
                  let glowShadow = isLightBoard
                    ? 'inset 0 1px 3px rgba(56,42,24,0.10), 0 1px 0 rgba(255,255,255,0.85)'
                    : 'inset 0 2px 6px rgba(0,0,0,0.48), inset 0 1px 0 rgba(255,255,255,0.05)';

                  if (isSightVisible) {
                    borderColor = '#EAB308';
                    borderWidth = '2px';
                    glowShadow = '0 0 14px -2px rgba(234,179,8,0.62)';
                  } else if (isDuplicate || isCheckedErr) {
                    borderColor = '#FBBF24';
                    borderWidth = '2px';
                    glowShadow = 'inset 0 2px 6px rgba(245,158,11,0.26)';
                  } else if (isHintCell) {
                    borderColor = theme.sliderFrom;
                    borderWidth = '2px';
                    glowShadow = `0 0 14px -2px ${theme.sliderFrom}88, inset 0 2px 5px rgba(0,0,0,0.2)`;
                  } else if (isSelected) {
                    borderColor = theme.sliderFrom;
                    borderWidth = '2px';
                    glowShadow = `0 0 0 1px ${theme.sliderFrom}44`;
                  } else if (isHintLine) {
                    borderColor = theme.sliderVia;
                  } else if (isClueConflict) {
                    borderColor = 'rgba(245, 158, 11, 0.72)';
                    borderWidth = '1.5px';
                    glowShadow =
                      'inset 0 0 0 1px rgba(245, 158, 11, 0.22), inset 0 2px 6px rgba(245, 158, 11, 0.12)';
                  } else if (isRowDone && isColDone) {
                    borderColor = theme.semantic.successIcon;
                    borderWidth = '1.5px';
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
                  const bracketColor = theme.rulerTextInside;
                  const isDragOrigin =
                    dragOriginCell?.row === r && dragOriginCell?.col === c;
                  const isDragTarget =
                    dragHoverCell?.row === r && dragHoverCell?.col === c;
                  const showDragGhost =
                    isDragTarget && dragPreviewHeight !== null && !isDragOrigin;
                  const targetBorderColor = isDragTarget
                    ? theme.sliderFrom
                    : borderColor;
                  const targetBorderWidth = isDragTarget ? '2.5px' : borderWidth;
                  const targetShadow = isDragTarget
                    ? `0 0 0 2px ${theme.sliderFrom}55, 0 0 18px -2px ${theme.sliderFrom}aa, inset 0 1px 4px rgba(0,0,0,0.12)`
                    : glowShadow;

                  return (
                    <button
                      key={key}
                      type="button"
                      role="gridcell"
                      aria-label={ariaLabel}
                      aria-selected={isSelected}
                      data-cell={`${r}-${c}`}
                      data-value={value}
                      data-sight-state={
                        isSightVisible ? 'visible' : isSightBlocked ? 'blocked' : undefined
                      }
                      onMouseEnter={() => setHoveredCell({ row: r, col: c })}
                      onMouseLeave={() => setHoveredCell(null)}
                      onPointerDown={(e) => {
                        if (e.button === 0 && value > 0 && onPointerDownCell) {
                          onPointerDownCell(r, c, e);
                        }
                      }}
                      onClick={(e) => onSelectCell(r, c, e.shiftKey)}
                      onContextMenu={(e) => {
                        if (activeHeight !== null && onReleaseBrush) {
                          e.preventDefault();
                          onReleaseBrush();
                        }
                      }}
                      className={`group relative z-20 flex items-center justify-center rounded-[10px] sm:rounded-[12px] focus:outline-none focus-visible:ring-2 focus-visible:ring-offset-1 transition-all duration-150 ${
                        value > 0 ? 'cursor-grab active:cursor-grabbing' : ''
                      } ${isVictory ? 'animate-victory-piece' : ''}`}
                      style={{
                        width: `${cellSize}px`,
                        height: `${cellSize}px`,
                        backgroundColor: socketBg,
                        border: `${targetBorderWidth} solid ${targetBorderColor}`,
                        boxShadow: targetShadow,
                        animationDelay: isVictory ? `${victoryDelayMs}ms` : undefined,
                      }}
                    >
                      {isHintLine && (
                        <span
                          aria-hidden="true"
                          className="pointer-events-none absolute inset-0"
                          style={{ backgroundColor: 'rgba(232,194,102,0.14)' }}
                        />
                      )}

                      {/* Boş parsel: eşit yükseklik kat yuvaları (1..N kat doldurma cetveli!) */}
                      {value === 0 &&
                        noteValues.length === 0 &&
                        !showGhost &&
                        !(isHintCell && activeHint?.candidates.length) && (
                          <svg
                            viewBox="0 0 100 100"
                            aria-hidden="true"
                            className="pointer-events-none absolute inset-0 w-full h-full opacity-45 group-hover:opacity-75 transition-opacity"
                          >
                            {/* Dikey yan kılavuz rayları */}
                            <line
                              x1="6"
                              y1="19"
                              x2="6"
                              y2="95"
                              stroke={bracketColor}
                              strokeWidth="0.9"
                              opacity="0.45"
                            />
                            <line
                              x1="94"
                              y1="19"
                              x2="94"
                              y2="95"
                              stroke={bracketColor}
                              strokeWidth="0.9"
                              opacity="0.45"
                            />
                            {Array.from({ length: size + 1 }, (_, lvl) => {
                              const y = 95 - lvl * (76 / size);
                              const isMid = size % 2 === 0 && lvl === size / 2;
                              const isEdge = lvl === 0 || lvl === size;
                              return (
                                <g key={lvl}>
                                  <line
                                    x1={isEdge ? '6' : '11'}
                                    y1={y}
                                    x2={isEdge ? '94' : '89'}
                                    y2={y}
                                    stroke={bracketColor}
                                    strokeWidth={isEdge ? '1.1' : isMid ? '1.0' : '0.75'}
                                    strokeDasharray={isEdge ? undefined : '3 3'}
                                    opacity={isEdge ? '0.62' : isMid ? '0.54' : '0.34'}
                                  />
                                  <line
                                    x1="6"
                                    y1={y}
                                    x2={isMid ? '10.5' : '9'}
                                    y2={y}
                                    stroke={bracketColor}
                                    strokeWidth="1.0"
                                    opacity="0.65"
                                  />
                                  <line
                                    x1={isMid ? '89.5' : '91'}
                                    y1={y}
                                    x2="94"
                                    y2={y}
                                    stroke={bracketColor}
                                    strokeWidth="1.0"
                                    opacity="0.65"
                                  />
                                </g>
                              );
                            })}
                          </svg>
                        )}

                      {/* Hayalet bina önizlemesi (seri yerleştirme veya sürükle-bırak için!) */}
                      {(showGhost && activeHeight) || showDragGhost ? (
                        <div className="pointer-events-none absolute inset-0 opacity-55 transition-opacity duration-100 z-10">
                          <SkyscraperSvg
                            height={(showDragGhost ? dragPreviewHeight : activeHeight) ?? 1}
                            maxHeight={size}
                            paletteId={paletteId}
                            buildingStyle={buildingStyle}
                            seed={r * 11 + c * 7 + 3}
                            showNumber={showBuildingNumbers}
                            showFloorSlots
                            isLightBoard={isLightBoard}
                          />
                        </div>
                      ) : null}

                      {isHintCell && value === 0 && activeHint?.candidates.length ? (
                        <div className="flex flex-col items-center justify-center px-1 text-center">
                          <span
                            className="font-mono-num font-bold leading-tight"
                            style={{
                              color: theme.sliderFrom,
                              fontSize: `${Math.max(12, Math.round(cellSize * 0.28))}px`,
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
                          className={`relative w-full h-full transition-all duration-150 ${
                            justPlaced ? 'animate-settle' : ''
                          } ${isDragOrigin ? 'opacity-25 scale-95' : isSightBlocked ? 'opacity-30 grayscale-[0.45]' : ''}`}
                        >
                          <SkyscraperSvg
                            height={value}
                            maxHeight={size}
                            paletteId={paletteId}
                            buildingStyle={buildingStyle}
                            seed={r * 11 + c * 7 + 3}
                            showNumber={showBuildingNumbers}
                            showFloorSlots
                            isLightBoard={isLightBoard}
                          />
                          {isSightVisible && (
                            <span
                              aria-hidden="true"
                              className="pointer-events-none absolute top-1 left-1 w-3 h-3 rounded-full"
                              style={{
                                backgroundColor: '#FACC15',
                                border: '1.5px solid #422006',
                                boxShadow: '0 0 8px rgba(250,204,21,0.95)',
                              }}
                            />
                          )}
                          {justPlaced && (
                            <span
                              aria-hidden="true"
                              className="animate-piece-sheen pointer-events-none absolute inset-0"
                              style={{
                                background:
                                  'linear-gradient(90deg, transparent, rgba(255,255,255,0.48), transparent)',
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
                                  fontSize: `${Math.max(
                                    9,
                                    Math.round(cellSize * (size === 6 ? 0.18 : 0.22))
                                  )}px`,
                                  color: active ? theme.rulerTextActive : 'transparent',
                                }}
                              >
                                {nv}
                              </span>
                            );
                          })}
                        </div>
                      ) : null}

                      {(isDuplicate || isCheckedErr) && (
                        <span
                          aria-hidden="true"
                          className="pointer-events-none absolute top-1 right-1 flex items-center justify-center w-4 h-4 rounded-full shadow-sm"
                          style={{ backgroundColor: '#FBBF24', color: '#1C1408' }}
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
              marginLeft: `${channelGap}px`,
              gap: `${gap}px`,
              paddingTop: `${cavityPad}px`,
              paddingBottom: `${cavityPad}px`,
            }}
          >
            {Array.from({ length: size }, (_, r) => renderClueBadge('right', r))}
          </div>
        </div>

        {/* ALT ŞERİT */}
        <div className="flex items-center" style={{ marginTop: `${channelGap}px` }}>
          {renderCornerRivet('bl')}
          <div
            className="flex items-center"
            style={{
              marginLeft: `${channelGap}px`,
              marginRight: `${channelGap}px`,
              gap: `${gap}px`,
              paddingLeft: `${cavityPad}px`,
              paddingRight: `${cavityPad}px`,
            }}
          >
            {Array.from({ length: size }, (_, c) => renderClueBadge('bottom', c))}
          </div>
          {renderCornerRivet('br')}
        </div>
      </div>
    </div>
  );
};
