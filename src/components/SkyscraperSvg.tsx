import React, { useMemo } from 'react';
import {
  MATERIAL_PALETTES,
  type MaterialPaletteId,
  mulberry32,
} from '../core/themes';

interface SkyscraperSvgProps {
  height: number; // 1..size
  maxHeight: number; // 4 | 5 | 6
  paletteId: MaterialPaletteId;
  seed?: number;
  showNumber?: boolean;
  dimmed?: boolean;
  sizePx?: number;
  className?: string;
}

/**
 * Her bina yüksekliğini 1–N arasında mimari siluet, çatı kademesi, kat çizgileri,
 * pencere ritmi ve sabit tohumlu (deterministic PRNG) malzeme dokusuyla çizen SVG bileşeni.
 */
export const SkyscraperSvg: React.FC<SkyscraperSvgProps> = React.memo(
  ({
    height,
    maxHeight,
    paletteId,
    seed = 1,
    showNumber = true,
    dimmed = false,
    sizePx,
    className = '',
  }) => {
    const palette = MATERIAL_PALETTES[paletteId] ?? MATERIAL_PALETTES.natural;
    const toneIndex = Math.max(0, Math.min(5, Math.round(((height - 1) / Math.max(1, maxHeight - 1)) * 5)));
    const tone = palette.tones[toneIndex];

    // Yükseklik oranı: 1 en alçak pavyon, N en görkemli kule
    const ratio = maxHeight <= 1 ? 1 : (height - 1) / (maxHeight - 1);
    const towerTopY = 58 - ratio * 44; // 1 -> 58 (kısa), N -> 14 (en yüksek)
    const roofDepth = 10 + ratio * 6;
    const bodyX = 18 - ratio * 3.5; // yüksek binalar daha güçlü taban oturumu alır
    const bodyW = 64 + ratio * 7;
    const baseBottom = 88;
    const bodyTop = towerTopY + roofDepth;
    const bodyH = Math.max(14, baseBottom - bodyTop);
    const sideW = Math.max(6, Math.round(7 + ratio * 5));
    const frontW = bodyW - sideW;

    const gradId = `sky-g-${paletteId}-${height}-${maxHeight}-${seed}`;
    const roofId = `sky-r-${paletteId}-${height}-${maxHeight}-${seed}`;

    const windows = useMemo(() => {
      const rand = mulberry32(seed * 97 + height * 31 + maxHeight * 13);
      const floors = Math.min(height, maxHeight === 6 ? 6 : maxHeight);
      const cols = Math.max(2, Math.min(3, height >= 3 ? 3 : 2));
      const padX = 5;
      const padY = 4;
      const availW = frontW - padX * 2;
      const availH = bodyH - padY * 2;
      const stepY = availH / Math.max(1, floors);
      const stepX = availW / Math.max(1, cols);
      const winW = Math.max(4, stepX * 0.56);
      const winH = Math.max(3, Math.min(7, stepY * 0.48));
      const items: { x: number; y: number; w: number; h: number; lit: boolean }[] = [];

      for (let f = 0; f < floors; f++) {
        for (let c = 0; c < cols; c++) {
          items.push({
            x: bodyX + padX + c * stepX + (stepX - winW) / 2,
            y: bodyTop + padY + f * stepY + (stepY - winH) / 2,
            w: winW,
            h: winH,
            lit: rand() > 0.42,
          });
        }
      }
      return items;
    }, [seed, height, maxHeight, bodyX, bodyTop, frontW, bodyH]);

    const grainPaths = useMemo(() => {
      if (palette.pattern !== 'wood' && palette.pattern !== 'marble' && palette.pattern !== 'magma') {
        return [];
      }
      const rand = mulberry32(seed * 17 + height * 53);
      const count = palette.pattern === 'marble' ? 3 : 4;
      const paths: string[] = [];
      for (let i = 0; i < count; i++) {
        const y = bodyTop + 3 + (bodyH - 6) * ((i + 0.5) / count);
        const midX = bodyX + frontW * (0.3 + rand() * 0.4);
        const dy = (rand() - 0.5) * 6;
        paths.push(`M ${bodyX + 1} ${y.toFixed(1)} Q ${midX.toFixed(1)} ${(y + dy).toFixed(1)} ${(bodyX + frontW - 1).toFixed(1)} ${(y + dy * 0.4).toFixed(1)}`);
      }
      return paths;
    }, [palette.pattern, seed, height, bodyX, bodyTop, frontW, bodyH]);

    // Çatı yükseltisi / taç mimarisi
    const hasSetback = height >= 4;
    const hasSpire = height === maxHeight && maxHeight >= 5;

    return (
      <svg
        viewBox="0 0 100 100"
        width={sizePx}
        height={sizePx}
        aria-hidden="true"
        className={`block w-full h-full select-none ${dimmed ? 'opacity-45' : ''} ${className}`}
      >
        <defs>
          <linearGradient id={gradId} x1="0%" y1="0%" x2="0%" y2="100%">
            <stop offset="0%" stopColor={tone.fill} />
            <stop offset="100%" stopColor={tone.fillMid} />
          </linearGradient>
          <linearGradient id={roofId} x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor={tone.highlight} />
            <stop offset="100%" stopColor={tone.fill} />
          </linearGradient>
        </defs>

        {/* Zemin gölgesi (derinlik hissi) */}
        <polygon
          points={`${bodyX + 3},${baseBottom} ${bodyX + bodyW + 5},${baseBottom - 1} ${bodyX + bodyW + 8},${baseBottom + 6} ${bodyX + 8},${baseBottom + 7}`}
          fill="rgba(0,0,0,0.34)"
        />

        {/* Yüksek kuleler için arka taç/kademeli teras */}
        {hasSetback && (
          <g>
            <polygon
              points={`${bodyX + frontW * 0.2},${towerTopY - 4} ${bodyX + frontW * 0.78},${towerTopY - 4} ${bodyX + frontW * 0.78 + sideW * 0.5},${towerTopY + 3} ${bodyX + frontW * 0.2 + sideW * 0.5},${towerTopY + 3}`}
              fill={tone.highlight}
              stroke={tone.stroke}
              strokeWidth="1.2"
            />
            <rect
              x={bodyX + frontW * 0.2}
              y={towerTopY + 1}
              width={frontW * 0.58}
              height={7}
              fill={tone.fill}
              stroke={tone.stroke}
              strokeWidth="1"
            />
          </g>
        )}

        {/* En yüksek gökdelen için zarif anten/kule ucu */}
        {hasSpire && (
          <g>
            <line
              x1={bodyX + frontW * 0.5}
              y1={towerTopY - 4}
              x2={bodyX + frontW * 0.5}
              y2={Math.max(3, towerTopY - 11)}
              stroke={tone.highlight}
              strokeWidth="2.1"
              strokeLinecap="round"
            />
            <circle
              cx={bodyX + frontW * 0.5}
              cy={Math.max(3, towerTopY - 11)}
              r="2"
              fill={tone.highlight}
            />
          </g>
        )}

        {/* Ön cephe */}
        <rect
          x={bodyX}
          y={bodyTop}
          width={frontW}
          height={bodyH}
          rx="1.5"
          fill={`url(#${gradId})`}
          stroke={tone.stroke}
          strokeWidth="1.5"
        />

        {/* Yan perspektif cephesi (gölgeli derinlik) */}
        <polygon
          points={`${bodyX + frontW},${bodyTop} ${bodyX + bodyW},${bodyTop - roofDepth * 0.55} ${bodyX + bodyW},${baseBottom - roofDepth * 0.55} ${bodyX + frontW},${baseBottom}`}
          fill={tone.edge}
          stroke={tone.stroke}
          strokeWidth="1.4"
          strokeLinejoin="round"
        />

        {/* Üst çatı tablası */}
        <polygon
          points={`${bodyX},${bodyTop} ${bodyX + sideW},${bodyTop - roofDepth * 0.55} ${bodyX + bodyW},${bodyTop - roofDepth * 0.55} ${bodyX + frontW},${bodyTop}`}
          fill={`url(#${roofId})`}
          stroke={tone.stroke}
          strokeWidth="1.4"
          strokeLinejoin="round"
        />

        {/* Üst ışık kenarı */}
        <line
          x1={bodyX + 1.5}
          y1={bodyTop + 0.8}
          x2={bodyX + frontW - 1.5}
          y2={bodyTop + 0.8}
          stroke={tone.highlight}
          strokeWidth="1.2"
          opacity="0.7"
        />

        {/* Sabit tohumlu malzeme damarları */}
        {grainPaths.map((d, idx) => (
          <path
            key={idx}
            d={d}
            fill="none"
            stroke={palette.pattern === 'magma' ? tone.windowLit : tone.stroke}
            strokeWidth={palette.pattern === 'marble' ? '0.9' : '1.1'}
            opacity={palette.pattern === 'magma' ? 0.28 : 0.16}
          />
        ))}

        {/* İznik çini geometrik kuşak */}
        {palette.pattern === 'iznik' && (
          <line
            x1={bodyX + 2}
            y1={bodyTop + 3.5}
            x2={bodyX + frontW - 2}
            y2={bodyTop + 3.5}
            stroke={tone.windowLit}
            strokeWidth="1.4"
            strokeDasharray="3 2"
            opacity="0.7"
          />
        )}

        {/* Kat çizgileri ve pencere ızgarası */}
        {!showNumber &&
          windows.map((w, idx) => (
            <rect
              key={idx}
              x={w.x}
              y={w.y}
              width={w.w}
              height={w.h}
              rx="0.8"
              fill={w.lit ? tone.windowLit : tone.windowDark}
            />
          ))}

        {showNumber && (
          <>
            {windows.map((w, idx) => (
              <rect
                key={idx}
                x={w.x}
                y={w.y}
                width={w.w}
                height={w.h}
                rx="0.8"
                fill={w.lit ? tone.windowLit : tone.windowDark}
                opacity="0.55"
              />
            ))}
            {/* Sayısal yükseklik rozeti (yüksek kontrast) */}
            <g>
              <rect
                x={bodyX + frontW * 0.5 - 14}
                y={bodyTop + bodyH * 0.5 - 13}
                width="28"
                height="26"
                rx="6"
                fill={tone.fillMid}
                fillOpacity="0.92"
                stroke={tone.stroke}
                strokeWidth="1.3"
              />
              <text
                x={bodyX + frontW * 0.5}
                y={bodyTop + bodyH * 0.5 + 1}
                textAnchor="middle"
                dominantBaseline="central"
                fill={tone.ink}
                style={{
                  fontFamily: 'var(--font-mono)',
                  fontSize: '20px',
                  fontWeight: 700,
                }}
              >
                {height}
              </text>
            </g>
          </>
        )}

        {/* Yükseklik göstergesi noktaları (sol yan kenar — renk tek başına bilgi taşımaz) */}
        <g opacity="0.72">
          {Array.from({ length: Math.min(height, maxHeight) }).map((_, i) => (
            <rect
              key={i}
              x={bodyX + frontW + 2.5}
              y={baseBottom - 6 - i * ((bodyH - 10) / Math.max(1, maxHeight - 1))}
              width={Math.max(2.5, sideW - 5)}
              height={2.2}
              rx="0.6"
              fill={tone.windowLit}
            />
          ))}
        </g>
      </svg>
    );
  }
);

SkyscraperSvg.displayName = 'SkyscraperSvg';
