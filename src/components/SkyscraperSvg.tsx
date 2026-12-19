import React, { useId, useMemo } from 'react';
import {
  MATERIAL_PALETTES,
  type MaterialPaletteId,
  mulberry32,
} from '../core/themes';

interface SkyscraperSvgProps {
  height: number; // 1..maxHeight
  maxHeight: number; // 4 | 5 | 6
  paletteId: MaterialPaletteId;
  seed?: number;
  showNumber?: boolean;
  showFloorSlots?: boolean;
  isLightBoard?: boolean;
  dimmed?: boolean;
  sizePx?: number;
  className?: string;
}

function parseHexRgb(hex: string): [number, number, number] {
  const clean = hex.replace('#', '');
  if (clean.length !== 6) return [128, 128, 128];
  return [
    parseInt(clean.slice(0, 2), 16),
    parseInt(clean.slice(2, 4), 16),
    parseInt(clean.slice(4, 6), 16),
  ];
}

function relativeLum(hex: string): number {
  const [r, g, b] = parseHexRgb(hex).map((v) => {
    const s = v / 255;
    return s <= 0.03928 ? s / 12.92 : Math.pow((s + 0.055) / 1.055, 2.4);
  });
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
}

function contrastRatio(lumA: number, lumB: number): number {
  const hi = Math.max(lumA, lumB);
  const lo = Math.min(lumA, lumB);
  return (hi + 0.05) / (lo + 0.05);
}

function blendHex(a: string, b: string, t: number): string {
  const [ar, ag, ab] = parseHexRgb(a);
  const [br, bg, bb] = parseHexRgb(b);
  const r = Math.round(ar + (br - ar) * t);
  const g = Math.round(ag + (bg - ag) * t);
  const bl = Math.round(ab + (bb - ab) * t);
  return `#${r.toString(16).padStart(2, '0')}${g.toString(16).padStart(2, '0')}${bl
    .toString(16)
    .padStart(2, '0')}`;
}

/**
 * 10/10 Müze Kalitesinde Mimari Gökdelen SVG Bileşeni
 * - Değişmez altın kural: 1..maxHeight arası TÜM katlar birebir eşit dikey
 *   ölçeği paylaşır (baseY=93.5, bayTopY=7.5). Numarasız tek bakışta sayılır.
 * - Her yükseklik kendi özgün mimari tipolojisine sahiptir:
 *   1 kat: geniş sundurmalı & yeşillikli pavilyon
 *   2 kat: balkon korkuluklu şehir dubleksi
 *   3 kat: kemer girişli & teraslı klasik blok
 *   4 kat: dikey pilastrlı butik kule
 *   5 kat: üst katı zarif geri çekilmeli (setback) Art-Deco kule
 *   6/zirve: panoramik gözlem katlı, kademeli taçlı & fenerli başyapıt gökdelen
 * - 10 malzeme paletinin her biri cepheye gerçek doku/friz/parlama yansıtır.
 * - Tek tutarlı ışık kaynağı: sol-üstten 45° sıcak stüdyo ışığı.
 */
export const SkyscraperSvg: React.FC<SkyscraperSvgProps> = React.memo(
  ({
    height,
    maxHeight,
    paletteId,
    seed = 1,
    showNumber = false,
    showFloorSlots = true,
    isLightBoard = false,
    dimmed = false,
    sizePx,
    className = '',
  }) => {
    const reactId = useId();
    const uid = reactId.replace(/[^a-zA-Z0-9_-]/g, '');

    const palette = MATERIAL_PALETTES[paletteId] ?? MATERIAL_PALETTES.natural;
    const toneIndex = Math.max(
      0,
      Math.min(5, Math.round(((height - 1) / Math.max(1, maxHeight - 1)) * 5))
    );
    const tone = palette.tones[toneIndex];
    const floors = Math.max(1, Math.min(maxHeight, height));
    const isMaxTower = floors === maxHeight;
    const hasSetback = floors >= 5 || (isMaxTower && floors >= 4);
    const isPopStyle = palette.pattern === 'marshmallow';
    const isStained = palette.pattern === 'stained';

    // Ortak mimari şaft ızgarası — değişmez kat ölçeği!
    const baseY = 93.5;
    const bayTopY = 7.5;
    const bayH = baseY - bayTopY; // 86 birim
    const tierH = bayH / maxHeight; // 4->21.5, 5->17.2, 6->14.33
    const bodyTopY = baseY - floors * tierH;

    // Dengeli 3/4 kare prizma tipolojisi (ön:yan ~2.1:1 — dolgun maket hacmi!)
    const fwBase =
      floors === 1 ? 53 : floors === 2 ? 50 : floors === 3 ? 48 : floors === 4 ? 46 : floors === 5 ? 45 : 44;
    const depthX =
      floors === 1 ? 22.0 : floors === 2 ? 21.0 : floors === 3 ? 20.5 : floors === 4 ? 19.5 : floors === 5 ? 19.0 : 18.5;
    // Dikey eğimi kontrollü tut: arka köşe ASLA üst kat çizgisine taşmasın
    const depthY = Math.min(4.6, tierH * 0.31);
    const fx = (100 - fwBase - depthX) / 2;
    const frX = fx + fwBase;
    const brX = frX + depthX;
    const blX = fx + depthX;

    // Üst kat geri çekilmesi (setback) — 5 ve zirve kulelerde 4 cepheli heykelsi omuz!
    const setbackFloorStart = hasSetback ? floors - 1 : floors; // 0-indexed son kat geri çekilir
    const sbInset = isMaxTower ? 3.8 : 3.2;
    const sbY = baseY - setbackFloorStart * tierH; // geri çekilme rafı
    const topFx = hasSetback ? fx + sbInset : fx;
    const topFw = hasSetback ? fwBase - sbInset * 2 : fwBase;
    const topFrX = topFx + topFw;
    const topDepthX = hasSetback ? depthX * 0.84 : depthX;
    const topDepthY = depthY * 0.9;
    const topBrX = topFrX + topDepthX;
    const topBlX = topFx + topDepthX;
    const roofBackY = Math.max(2.8, bodyTopY - topDepthY);

    // Deterministik pencere & iç ışık dağılımı + malzeme desen yolları
    const { litPattern, sideLit, textureData } = useMemo(() => {
      const rand = mulberry32(seed * 97 + height * 43 + maxHeight * 23);
      const grid: boolean[][] = [];
      const sLit: boolean[] = [];

      for (let f = 0; f < floors; f++) {
        const isLobby = f === 0;
        const isTop = f === floors - 1;
        // 3/4 kare prizma için ön cephede ferah 3 (setback üst katta 2) pencere aksı
        const cols = hasSetback && isTop ? 2 : 3;
        const row: boolean[] = [];
        for (let c = 0; c < cols; c++) {
          if (isLobby && ((cols === 3 && c === 1) || (cols === 2 && c === 0))) {
            row.push(true); // sıcak lobi kapısı daima ışıklı
          } else if (isTop) {
            row.push(rand() < (isMaxTower ? 0.92 : 0.78));
          } else {
            row.push(rand() < 0.56);
          }
        }
        grid.push(row);
        sLit.push(isTop || isLobby ? rand() < 0.78 : rand() < 0.5);
      }

      // Malzeme dokusu çizgileri
      const marbleVeins: string[] = [];
      if (palette.pattern === 'marble') {
        marbleVeins.push(
          `M ${(fx + fwBase * 0.1).toFixed(1)} ${baseY.toFixed(1)} Q ${(fx + fwBase * 0.42).toFixed(1)} ${(
            bodyTopY +
            (baseY - bodyTopY) * 0.52
          ).toFixed(1)} ${(frX - fwBase * 0.14).toFixed(1)} ${(bodyTopY + 1).toFixed(1)}`
        );
        marbleVeins.push(
          `M ${(fx + fwBase * 0.58).toFixed(1)} ${baseY.toFixed(1)} Q ${(fx + fwBase * 0.74).toFixed(1)} ${(
            bodyTopY +
            (baseY - bodyTopY) * 0.4
          ).toFixed(1)} ${(frX - 2).toFixed(1)} ${(bodyTopY + (baseY - bodyTopY) * 0.16).toFixed(1)}`
        );
      }

      const ashlarLines: { x1: number; y1: number; x2: number; y2: number }[] = [];
      if (palette.pattern === 'magma') {
        for (let f = 0; f < floors; f++) {
          const yMid = baseY - f * tierH - tierH * 0.5;
          ashlarLines.push({ x1: fx, y1: yMid, x2: frX, y2: yMid });
        }
      }

      return {
        litPattern: grid,
        sideLit: sLit,
        textureData: { marbleVeins, ashlarLines },
      };
    }, [palette.pattern, seed, height, maxHeight, floors, hasSetback, isMaxTower, fx, fwBase, frX, bodyTopY, baseY, tierH]);

    // Rafine ışık ve malzeme tonları
    const litGlass = blendHex(tone.windowLit, '#FFF6CC', 0.52);
    const darkGlass = blendHex(tone.windowDark, tone.stroke, 0.24);
    const slabGroove = blendHex(tone.stroke, '#070503', 0.48);
    const slabLip = blendHex(tone.highlight, '#FFFFFF', 0.46);
    const frontLight = blendHex(tone.fill, tone.highlight, 0.24);
    const frontShade = blendHex(tone.fillMid, tone.edge, 0.22);
    const accentTrim = isMaxTower
      ? blendHex(litGlass, '#FFE299', 0.5)
      : blendHex(tone.highlight, '#FFFFFF', 0.28);

    // İsteğe bağlı çatı numarası kontrastı
    const numLum = relativeLum(blendHex(tone.highlight, tone.fill, 0.45));
    const numLight = '#FAF6EE';
    const numDark = '#1A130D';
    const useLightNum =
      contrastRatio(numLum, relativeLum(numLight)) >=
      contrastRatio(numLum, relativeLum(numDark)) * 0.9;

    const frontGradId = `sk3-fr-${uid}`;
    const roofGradId = `sk3-rf-${uid}`;
    const sideGradId = `sk3-sd-${uid}`;
    const glowGradId = `sk3-gl-${uid}`;
    const emberGradId = `sk3-em-${uid}`;
    const mainClipId = `sk3-mc-${uid}`;
    const topClipId = `sk3-tc-${uid}`;

    const slotStroke = isLightBoard ? 'rgba(66, 48, 28, 0.22)' : 'rgba(245, 229, 198, 0.16)';
    const slotMidStroke = isLightBoard ? 'rgba(66, 48, 28, 0.36)' : 'rgba(245, 229, 198, 0.28)';
    const railStroke = isLightBoard ? 'rgba(66, 48, 28, 0.18)' : 'rgba(255,240,210,0.12)';
    const emptyTickStroke = isLightBoard ? 'rgba(66, 48, 28, 0.30)' : 'rgba(255,240,210,0.22)';
    const filledTickStroke = isLightBoard
      ? blendHex(tone.stroke, '#7D5218', 0.35)
      : blendHex(tone.highlight, '#FFE8B0', 0.48);
    const groundShadowColor = isLightBoard ? 'rgba(42, 28, 14, 0.22)' : 'rgba(0,0,0,0.52)';
    const railXLeft = 5.0;
    const railXRight = 95.0;

    // Kat yüksekliği için sağa düşen gerçekçi 45° gölge uzunluğu (ray sınırında tutulur)
    const shadowReach = 2.6 + floors * 0.42;

    // Tekil gövde veya iki kademeli setback gövde poligonları
    const mainTopY = hasSetback ? sbY : bodyTopY;
    const mainBodyH = baseY - mainTopY;
    const lowerSidePts = `${frX},${mainTopY} ${brX},${mainTopY - depthY} ${brX},${Math.max(
      mainTopY - depthY + 1,
      baseY - depthY
    )} ${frX},${baseY}`;

    const lowerRoofPts = `${fx},${mainTopY} ${blX},${mainTopY - depthY} ${brX},${mainTopY - depthY} ${frX},${mainTopY}`;
    const upperSidePts = `${topFrX},${bodyTopY} ${topBrX},${roofBackY} ${topBrX},${Math.max(
      roofBackY + 1,
      sbY - topDepthY
    )} ${topFrX},${sbY}`;
    const upperRoofPts = `${topFx},${bodyTopY} ${topBlX},${roofBackY} ${topBrX},${roofBackY} ${topFrX},${bodyTopY}`;

    // Ortak bir katın ön cephe çizim yardımcısı
    const renderFloorRow = (
      f: number,
      rowFx: number,
      rowFw: number,
      isUpperSetback: boolean
    ) => {
      const yBot = baseY - f * tierH;
      const yTop = yBot - tierH;
      const isLobby = f === 0;
      const isTop = f === floors - 1;
      const rowLit = litPattern[f] ?? [];
      const cols = rowLit.length || 3;

      const padX = floors === 1 ? 4.4 : isUpperSetback ? 4.2 : 4.2;
      const innerW = rowFw - padX * 2;
      const bayGap = cols >= 3 ? 2.4 : 2.9;
      const winW = (innerW - bayGap * (cols - 1)) / cols;
      const winPadTop = Math.max(
        1.5,
        tierH * (floors === 1 ? 0.24 : isTop ? 0.22 : 0.24)
      );
      const winPadBot = Math.max(1.1, tierH * (isLobby ? 0.08 : 0.21));
      const winH = Math.max(2.9, tierH - winPadTop - winPadBot);
      const isObsBand = isMaxTower && isTop && floors >= 5;

      return (
        <g key={f}>
          {/* Alternatif kat ritmi: gözün kat sayısını zahmetsizce yakalamasını sağlar */}
          {f % 2 === 1 && (
            <rect
              x={rowFx}
              y={yTop}
              width={rowFw}
              height={tierH}
              fill="#000000"
              opacity="0.065"
            />
          )}

          {/* Ahşap palet: ince yatay çıta gölgeleri */}
          {palette.pattern === 'wood' && (
            <>
              <line
                x1={rowFx}
                y1={yTop + tierH * 0.16}
                x2={rowFx + rowFw}
                y2={yTop + tierH * 0.16}
                stroke={tone.stroke}
                strokeWidth="0.35"
                opacity="0.18"
              />
              <line
                x1={rowFx}
                y1={yBot - tierH * 0.14}
                x2={rowFx + rowFw}
                y2={yBot - tierH * 0.14}
                stroke={tone.stroke}
                strokeWidth="0.35"
                opacity="0.16"
              />
            </>
          )}

          {/* İznik Çini palet: her binada (setback varsa alt gövde tacında) zarif çini friz şeridi */}
          {palette.pattern === 'iznik' &&
            ((hasSetback && f === setbackFloorStart - 1) || (!hasSetback && isTop)) &&
            (() => {
              const tileCount = Math.max(5, Math.floor(rowFw / 6.5));
              const step = (rowFw - 4) / tileCount;
              return (
                <path
                  d={`M ${rowFx + 2} ${(yTop + 2.3).toFixed(1)} ` +
                    Array.from({ length: tileCount }, (_, i) => {
                      const xMid = rowFx + 2 + step * (i + 0.5);
                      const xEnd = rowFx + 2 + step * (i + 1);
                      return `L ${xMid.toFixed(1)} ${(yTop + 0.9).toFixed(1)} L ${xEnd.toFixed(1)} ${(yTop + 2.3).toFixed(1)}`;
                    }).join(' ')}
                  fill="none"
                  stroke={litGlass}
                  strokeWidth="0.72"
                  opacity="0.82"
                />
              );
            })()}

          {/* 6/6 / zirve kule gözlem katı: derin cam kontrastlı ışıklı panoramik şerit */}
          {isObsBand ? (
            <g>
              <rect
                x={rowFx + 2.2}
                y={yTop + tierH * 0.22}
                width={rowFw - 4.4}
                height={tierH * 0.58}
                rx="1.0"
                fill={blendHex(tone.windowDark, tone.fill, 0.28)}
                stroke={slabGroove}
                strokeWidth="0.65"
              />
              {/* İçten sızan sıcak gözlem katı ışığı */}
              <rect
                x={rowFx + 2.7}
                y={yTop + tierH * 0.5}
                width={rowFw - 5.4}
                height={tierH * 0.26}
                rx="0.5"
                fill={`url(#${glowGradId})`}
                opacity="0.82"
              />
              {/* İnce panoramik düşey cam kayıtları */}
              {[0.25, 0.5, 0.75].map((t) => (
                <line
                  key={t}
                  x1={rowFx + 2.2 + (rowFw - 4.4) * t}
                  y1={yTop + tierH * 0.22}
                  x2={rowFx + 2.2 + (rowFw - 4.4) * t}
                  y2={yTop + tierH * 0.8}
                  stroke={slabGroove}
                  strokeWidth="0.62"
                  opacity="0.72"
                />
              ))}
              {/* Cam diyagonal gökyüzü yansıması */}
              <polygon
                points={`${rowFx + 3.8},${yTop + tierH * 0.78} ${rowFx + 11.2},${yTop + tierH * 0.24} ${rowFx + 16.2},${yTop + tierH * 0.24} ${rowFx + 8.8},${yTop + tierH * 0.78}`}
                fill="#FFFFFF"
                opacity="0.34"
              />
            </g>
          ) : (
            rowLit.map((isLit, c) => {
              const wx = rowFx + padX + c * (winW + bayGap);
              const wy = yTop + winPadTop;
              const isPortal =
                isLobby &&
                ((cols === 3 && c === 1) || (cols === 4 && (c === 1 || c === 2)));
              const rxVal = isPopStyle ? 2.1 : isPortal ? 1.8 : 0.7;

              return (
                <g key={c}>
                  {/* Gömülü pencere nişi */}
                  <rect
                    x={wx - 0.45}
                    y={wy - 0.35}
                    width={winW + 0.9}
                    height={winH + 0.7}
                    rx={rxVal + 0.25}
                    fill={slabGroove}
                    opacity="0.54"
                  />

                  {/* Cam yüzeyi */}
                  <rect
                    x={wx}
                    y={wy}
                    width={winW}
                    height={winH}
                    rx={rxVal}
                    fill={isLit ? `url(#${glowGradId})` : darkGlass}
                    opacity={isLit ? 0.98 : 0.76}
                  />

                  {/* Vitray kurşun şeritleri / klasik orta pencere kaydı */}
                  {isStained && (
                    <>
                      <line
                        x1={wx + winW / 2}
                        y1={wy}
                        x2={wx + winW / 2}
                        y2={wy + winH}
                        stroke={slabGroove}
                        strokeWidth="0.5"
                        opacity="0.62"
                      />
                      <line
                        x1={wx}
                        y1={wy + winH * 0.42}
                        x2={wx + winW}
                        y2={wy + winH * 0.42}
                        stroke={slabGroove}
                        strokeWidth="0.45"
                        opacity="0.5"
                      />
                    </>
                  )}

                  {/* Diyagonal cam ışık parlaması */}
                  <polygon
                    points={`${wx + 0.4},${wy + winH * 0.85} ${wx + winW * 0.56},${wy + 0.35} ${wx + winW * 0.82},${wy + 0.35} ${wx + winW * 0.26},${wy + winH * 0.85}`}
                    fill="#FFFFFF"
                    opacity={isLit ? 0.34 : 0.14}
                  />

                  {/* Alt pencere denizliği (gölge derinliği!) */}
                  {!isPortal && (
                    <line
                      x1={wx - 0.5}
                      y1={wy + winH + 0.55}
                      x2={wx + winW + 0.5}
                      y2={wy + winH + 0.55}
                      stroke={slabLip}
                      strokeWidth="0.6"
                      opacity="0.5"
                    />
                  )}
                </g>
              );
            })
          )}

          {/* 2-3 katlı binalarda şık giriş tentesi / 2F balkon korkuluğu (1F'te saçakla çakışmaması için tente kaldırıldı) */}
          {isLobby && (floors === 2 || floors === 3) && (
            <rect
              x={rowFx + rowFw * 0.24}
              y={yTop + Math.max(1.2, tierH * 0.14)}
              width={rowFw * 0.52}
              height={1.45}
              rx="0.45"
              fill={blendHex(tone.stroke, tone.highlight, 0.28)}
              stroke={slabGroove}
              strokeWidth="0.4"
            />
          )}
          {f === 1 && floors === 2 && (
            <line
              x1={rowFx + 4.5}
              y1={yBot - 2.3}
              x2={rowFx + rowFw - 4.5}
              y2={yBot - 2.3}
              stroke={slabLip}
              strokeWidth="0.68"
              opacity="0.82"
            />
          )}

          {/* Tekil, net, pahlı kat ayırıcı döşeme kornişi (çift gürültülü şerit YOK!) */}
          {f > 0 && !isUpperSetback && (
            <g>
              <line
                x1={rowFx}
                y1={yBot - 0.5}
                x2={rowFx + rowFw}
                y2={yBot - 0.5}
                stroke={slabGroove}
                strokeWidth="1.25"
                opacity="0.88"
              />
              <line
                x1={rowFx}
                y1={yBot + 0.55}
                x2={rowFx + rowFw}
                y2={yBot + 0.55}
                stroke={slabLip}
                strokeWidth="0.72"
                opacity="0.72"
              />
            </g>
          )}
        </g>
      );
    };

    return (
      <svg
        viewBox="0 0 100 100"
        width={sizePx}
        height={sizePx}
        aria-hidden="true"
        className={`block w-full h-full select-none ${dimmed ? 'opacity-45' : ''} ${className}`}
      >
        <defs>
          <linearGradient id={frontGradId} x1="0%" y1="0%" x2="100%" y2="0%">
            <stop offset="0%" stopColor={frontLight} />
            <stop offset="56%" stopColor={tone.fill} />
            <stop offset="100%" stopColor={frontShade} />
          </linearGradient>

          <linearGradient id={roofGradId} x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor={blendHex(tone.highlight, '#FFFFFF', 0.34)} />
            <stop offset="55%" stopColor={tone.highlight} />
            <stop offset="100%" stopColor={tone.fill} />
          </linearGradient>

          <linearGradient id={sideGradId} x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor={tone.edge} />
            <stop offset="100%" stopColor={blendHex(tone.edge, tone.stroke, 0.62)} />
          </linearGradient>

          <linearGradient id={glowGradId} x1="0%" y1="0%" x2="0%" y2="100%">
            <stop offset="0%" stopColor={litGlass} stopOpacity="0.98" />
            <stop offset="100%" stopColor={tone.windowLit} stopOpacity="0.86" />
          </linearGradient>

          <linearGradient id={emberGradId} x1="0%" y1="100%" x2="0%" y2="0%">
            <stop offset="0%" stopColor="#FF7B29" stopOpacity="0.46" />
            <stop offset="100%" stopColor="#FF7B29" stopOpacity="0" />
          </linearGradient>

          <clipPath id={mainClipId}>
            <rect x={fx} y={mainTopY} width={fwBase} height={mainBodyH} rx="0.9" />
          </clipPath>

          {hasSetback && (
            <clipPath id={topClipId}>
              <rect x={topFx} y={bodyTopY} width={topFw} height={tierH} rx="0.8" />
            </clipPath>
          )}
        </defs>

        {/* 1) BOŞ KAT YUVALARI CETVELİ (1..N kat doldurma rehberi) */}
        {showFloorSlots && (
          <g>
            <line
              x1={railXLeft}
              y1={bayTopY}
              x2={railXLeft}
              y2={baseY}
              stroke={railStroke}
              strokeWidth="0.9"
            />
            <line
              x1={railXRight}
              y1={bayTopY}
              x2={railXRight}
              y2={baseY}
              stroke={railStroke}
              strokeWidth="0.9"
            />
            {Array.from({ length: maxHeight + 1 }, (_, lvl) => {
              const y = baseY - lvl * tierH;
              const isFilledTick = lvl > 0 && lvl <= floors;
              const isMidLevel = maxHeight % 2 === 0 && lvl === maxHeight / 2;
              const isEmptyShelf = lvl > floors && lvl < maxHeight;
              const isTopCap = lvl === maxHeight;
              return (
                <g key={lvl}>
                  {(isEmptyShelf || (isTopCap && floors < maxHeight)) && (
                    <line
                      x1={railXLeft + 3}
                      y1={y}
                      x2={railXRight - 3}
                      y2={y}
                      stroke={isMidLevel ? slotMidStroke : slotStroke}
                      strokeWidth={isMidLevel ? 1.05 : isTopCap ? 0.95 : 0.78}
                      strokeDasharray={isTopCap ? '4 2.4' : '2.6 2.6'}
                    />
                  )}
                  <line
                    x1={railXLeft}
                    y1={y}
                    x2={railXLeft + (isMidLevel ? 4.4 : 2.8)}
                    y2={y}
                    stroke={isFilledTick ? filledTickStroke : isMidLevel ? slotMidStroke : emptyTickStroke}
                    strokeWidth={isFilledTick ? 1.6 : 0.9}
                    strokeLinecap="round"
                  />
                  <line
                    x1={railXRight - (isMidLevel ? 4.4 : 2.8)}
                    y1={y}
                    x2={railXRight}
                    y2={y}
                    stroke={isFilledTick ? filledTickStroke : isMidLevel ? slotMidStroke : emptyTickStroke}
                    strokeWidth={isFilledTick ? 1.6 : 0.9}
                    strokeLinecap="round"
                  />
                </g>
              );
            })}
          </g>
        )}

        {/* 2) 45° zemin düşen gölgesi + taş podyum kaidesi + lobi ışık yansıması */}
        <polygon
          points={`${fx + 1},${baseY} ${frX},${baseY} ${brX},${Math.max(
            mainTopY - depthY + 1,
            baseY - depthY
          )} ${Math.min(94.5, brX + shadowReach)},${baseY + 2.0} ${fx + 4.0},${baseY + 2.5}`}
          fill={groundShadowColor}
        />
        <rect
          x={fx - 1.8}
          y={baseY - 0.8}
          width={fwBase + depthX + 2.8}
          height={2.0}
          rx="0.75"
          fill={blendHex(tone.stroke, '#100B08', 0.3)}
          opacity="0.86"
        />
        {/* Sıcak lobi yere vuran ışık lekesi */}
        <ellipse
          cx={fx + fwBase * 0.5}
          cy={baseY + 0.3}
          rx={fwBase * 0.22}
          ry="1.1"
          fill={litGlass}
          opacity="0.24"
        />

        {/* Botanik peyzaj vurgusu: yalnızca ahşap, mermer ve pastel temalarda doğal adaçayı çalıları */}
        {(palette.pattern === 'wood' || palette.pattern === 'marble' || palette.pattern === 'pastel') &&
          (floors === 1 || palette.pattern === 'pastel') && (
            <g>
              <circle
                cx={Math.max(8, fx - 1.2)}
                cy={baseY - 1.4}
                r={floors === 1 ? 2.2 : 1.55}
                fill="#5A8C64"
                stroke="#315239"
                strokeWidth="0.45"
              />
              <circle
                cx={Math.min(92, frX + depthX * 0.72 + 0.8)}
                cy={baseY - 1.6}
                r={floors === 1 ? 1.95 : 1.4}
                fill="#4A7A55"
                stroke="#2A4731"
                strokeWidth="0.45"
              />
            </g>
          )}

        {/* 3) ALT ANA KÜTLE — Genişletilmiş 3/4 Sağ Yan Gölgeli Cephe (2 gerçek perspektif pencere aksı!) */}
        <polygon
          points={lowerSidePts}
          fill={`url(#${sideGradId})`}
          stroke={tone.stroke}
          strokeWidth="0.92"
          strokeLinejoin="round"
        />
        {Array.from({ length: hasSetback ? setbackFloorStart : floors }, (_, f) => {
          const yBot = baseY - f * tierH;
          const yTop = yBot - tierH;
          const padV = tierH * 0.24;
          const sideBays: [number, number][] = [
            [0.14, 0.44],
            [0.56, 0.86],
          ];
          return (
            <g key={f}>
              {/* Alternatif kat ritmi sağ yan cephede de kesintisiz devam eder */}
              {f % 2 === 1 && (
                <polygon
                  points={`${frX},${yTop} ${brX},${yTop - depthY} ${brX},${yBot - depthY} ${frX},${yBot}`}
                  fill="#000000"
                  opacity="0.08"
                />
              )}
              {f > 0 && (
                <line
                  x1={frX}
                  y1={yBot}
                  x2={brX}
                  y2={yBot - depthY}
                  stroke={slabGroove}
                  strokeWidth="1.05"
                  opacity="0.78"
                />
              )}
              {palette.pattern === 'iznik' &&
                ((hasSetback && f === setbackFloorStart - 1) || (!hasSetback && f === floors - 1)) && (
                  <line
                    x1={frX + 1.2}
                    y1={yTop + 2.1}
                    x2={brX - 1.2}
                    y2={yTop + 2.1 - depthY}
                    stroke={litGlass}
                    strokeWidth="0.68"
                    strokeDasharray="2.2 1.6"
                    opacity="0.7"
                  />
                )}
              {sideBays.map(([t0, t1], bIdx) => {
                const isSideWindowLit = bIdx === 0 ? sideLit[f] : !sideLit[f] && f % 2 === 0;
                const x0 = frX + depthX * t0;
                const x1 = frX + depthX * t1;
                const pts = `${x0.toFixed(1)},${(yTop + padV - depthY * t0).toFixed(1)} ${x1.toFixed(1)},${(
                  yTop +
                  padV -
                  depthY * t1
                ).toFixed(1)} ${x1.toFixed(1)},${(yBot - padV - depthY * t1).toFixed(1)} ${x0.toFixed(1)},${(
                  yBot -
                  padV -
                  depthY * t0
                ).toFixed(1)}`;
                const sheenPts = `${(x0 + 0.5).toFixed(1)},${(yBot - padV - 0.6 - depthY * t0).toFixed(1)} ${(
                  x0 +
                  (x1 - x0) * 0.62
                ).toFixed(1)},${(yTop + padV + 0.4 - depthY * (t0 + (t1 - t0) * 0.62)).toFixed(1)} ${(
                  x0 +
                  (x1 - x0) * 0.88
                ).toFixed(1)},${(yTop + padV + 0.4 - depthY * (t0 + (t1 - t0) * 0.88)).toFixed(1)} ${(
                  x0 +
                  (x1 - x0) * 0.3
                ).toFixed(1)},${(yBot - padV - 0.6 - depthY * (t0 + (t1 - t0) * 0.3)).toFixed(1)}`;
                return (
                  <g key={bIdx}>
                    <polygon
                      points={pts}
                      fill={isSideWindowLit ? litGlass : darkGlass}
                      stroke={slabGroove}
                      strokeWidth="0.45"
                      opacity={isSideWindowLit ? 0.68 : 0.56}
                    />
                    <polygon
                      points={sheenPts}
                      fill="#FFFFFF"
                      opacity={isSideWindowLit ? 0.24 : 0.1}
                    />
                  </g>
                );
              })}
            </g>
          );
        })}

        {/* 4) ALT ANA KÜTLE — Ön cephe */}
        <rect
          x={fx}
          y={mainTopY}
          width={fwBase}
          height={mainBodyH}
          rx="0.9"
          fill={`url(#${frontGradId})`}
          stroke={tone.stroke}
          strokeWidth="0.95"
        />
        <g clipPath={`url(#${mainClipId})`}>
          {/* Köşe mimari pilastr gölgeleri */}
          <rect x={fx} y={mainTopY} width={2.8} height={mainBodyH} fill={tone.highlight} opacity="0.24" />
          <rect x={frX - 2.6} y={mainTopY} width={2.6} height={mainBodyH} fill={tone.stroke} opacity="0.22" />

          {/* Metalik / cam cephe diagonal parlama bandı */}
          {(palette.pattern === 'metallic' || palette.pattern === 'sunset' || palette.pattern === 'stained') && (
            <polygon
              points={`${fx + fwBase * 0.08},${baseY} ${fx + fwBase * 0.36},${mainTopY} ${fx + fwBase * 0.5},${mainTopY} ${fx + fwBase * 0.22},${baseY}`}
              fill="#FFFFFF"
              opacity={palette.pattern === 'metallic' ? 0.16 : 0.11}
            />
          )}

          {/* Mermer diyagonal damarları */}
          {textureData.marbleVeins.map((d, i) => (
            <path key={i} d={d} fill="none" stroke={tone.stroke} strokeWidth="0.65" opacity="0.16" />
          ))}

          {/* Magma bazalt derzi + alttan yükselen sıcak kor ışıltısı */}
          {palette.pattern === 'magma' && (
            <>
              <rect
                x={fx}
                y={baseY - Math.min(mainBodyH, tierH * 1.4)}
                width={fwBase}
                height={Math.min(mainBodyH, tierH * 1.4)}
                fill={`url(#${emberGradId})`}
              />
              {textureData.ashlarLines.map((ln, i) => (
                <line
                  key={i}
                  x1={ln.x1}
                  y1={ln.y1}
                  x2={ln.x2}
                  y2={ln.y2}
                  stroke={slabGroove}
                  strokeWidth="0.5"
                  opacity="0.22"
                />
              ))}
            </>
          )}

          {/* Alt kütlenin tüm katları */}
          {Array.from({ length: hasSetback ? setbackFloorStart : floors }, (_, f) =>
            renderFloorRow(f, fx, fwBase, false)
          )}
        </g>

        {/* Alt kütle çatı / setback omuz terası */}
        <polygon
          points={lowerRoofPts}
          fill={`url(#${roofGradId})`}
          stroke={tone.stroke}
          strokeWidth="0.9"
          strokeLinejoin="round"
        />

        {/* 1 katlı pavilyon: zarif dışa taşan çatı saçağı */}
        {floors === 1 && (
          <line
            x1={fx - 2.2}
            y1={bodyTopY + 0.5}
            x2={frX + 2.2}
            y2={bodyTopY + 0.5}
            stroke={slabGroove}
            strokeWidth="1.25"
            strokeLinecap="round"
          />
        )}

        {/* Setback omuz parapet çizgisi (yüzen yeşil noktalar kaldırıldı — temiz mimari omuz!) */}
        {hasSetback && (
          <g>
            <line
              x1={fx + 0.6}
              y1={sbY - 0.85}
              x2={topFx}
              y2={sbY - 0.85}
              stroke={slabLip}
              strokeWidth="0.95"
              strokeLinecap="round"
              opacity="0.88"
            />
            <line
              x1={topFrX}
              y1={sbY - 0.85}
              x2={frX - 0.6}
              y2={sbY - 0.85}
              stroke={slabLip}
              strokeWidth="0.95"
              strokeLinecap="round"
              opacity="0.88"
            />
            <line
              x1={fx + 0.6}
              y1={sbY + 0.25}
              x2={topFx}
              y2={sbY + 0.25}
              stroke={slabGroove}
              strokeWidth="0.7"
              opacity="0.65"
            />
            <line
              x1={topFrX}
              y1={sbY + 0.25}
              x2={frX - 0.6}
              y2={sbY + 0.25}
              stroke={slabGroove}
              strokeWidth="0.7"
              opacity="0.65"
            />
          </g>
        )}

        {/* 5) ÜST GERİ ÇEKİLMİŞ KULE KAT (5 ve zirve kuleler) */}
        {hasSetback && (
          <g>
            <polygon
              points={upperSidePts}
              fill={`url(#${sideGradId})`}
              stroke={tone.stroke}
              strokeWidth="0.88"
              strokeLinejoin="round"
            />
            {/* Üst setback sağ yan perspektif pencere */}
            {(() => {
              const t0 = 0.16;
              const t1 = 0.84;
              const padV = tierH * 0.24;
              const sx0 = topFrX + topDepthX * t0;
              const sx1 = topFrX + topDepthX * t1;
              const pts = `${sx0.toFixed(1)},${(bodyTopY + padV - topDepthY * t0).toFixed(1)} ${sx1.toFixed(1)},${(
                bodyTopY +
                padV -
                topDepthY * t1
              ).toFixed(1)} ${sx1.toFixed(1)},${(sbY - padV - topDepthY * t1).toFixed(1)} ${sx0.toFixed(1)},${(
                sbY -
                padV -
                topDepthY * t0
              ).toFixed(1)}`;
              return (
                <polygon
                  points={pts}
                  fill={isMaxTower ? blendHex(tone.windowDark, tone.fill, 0.28) : litGlass}
                  stroke={slabGroove}
                  strokeWidth="0.45"
                  opacity={isMaxTower ? 0.78 : 0.56}
                />
              );
            })()}
            <rect
              x={topFx}
              y={bodyTopY}
              width={topFw}
              height={tierH}
              rx="0.8"
              fill={`url(#${frontGradId})`}
              stroke={tone.stroke}
              strokeWidth="0.9"
            />
            <g clipPath={`url(#${topClipId})`}>
              <rect x={topFx} y={bodyTopY} width={2.2} height={tierH} fill={tone.highlight} opacity="0.28" />
              <rect x={topFrX - 2.2} y={bodyTopY} width={2.2} height={tierH} fill={tone.stroke} opacity="0.2" />
              {renderFloorRow(floors - 1, topFx, topFw, true)}
            </g>

            {/* Üst çatı tablası */}
            <polygon
              points={upperRoofPts}
              fill={`url(#${roofGradId})`}
              stroke={tone.stroke}
              strokeWidth="0.88"
              strokeLinejoin="round"
            />
          </g>
        )}

        {/* 6) Zirve Mimari Taç & Fener — Gerçek 3B izometrik kademeli taç + zarif tepe feneri */}
        {isMaxTower ? (() => {
          const cInset = topFw * 0.22;
          const cFx = topFx + cInset;
          const cFw = topFw - cInset * 2;
          const cFrX = cFx + cFw;
          const cDx = topDepthX * 0.56;
          const cDy = Math.min(2.0, topDepthY * 0.54);
          const cBotY = bodyTopY - topDepthY * 0.34;
          const cTopY = Math.max(3.6, cBotY - 2.2);
          const cBackY = Math.max(2.1, cTopY - cDy);
          const spireX = cFx + cFw * 0.5 + cDx * 0.45;
          return (
            <g>
              {/* Taç sağ yan gölgeli cephe */}
              <polygon
                points={`${cFrX},${cTopY} ${cFrX + cDx},${cBackY} ${cFrX + cDx},${cBotY - cDy} ${cFrX},${cBotY}`}
                fill={`url(#${sideGradId})`}
                stroke={tone.stroke}
                strokeWidth="0.55"
                strokeLinejoin="round"
              />
              {/* Taç ön cephe */}
              <rect
                x={cFx}
                y={cTopY}
                width={cFw}
                height={Math.max(1.5, cBotY - cTopY)}
                rx="0.4"
                fill={accentTrim}
                stroke={tone.stroke}
                strokeWidth="0.58"
              />
              {/* Taç üst izometrik tablası */}
              <polygon
                points={`${cFx},${cTopY} ${cFx + cDx},${cBackY} ${cFrX + cDx},${cBackY} ${cFrX},${cTopY}`}
                fill={blendHex(tone.highlight, '#FFFFFF', 0.42)}
                stroke={tone.stroke}
                strokeWidth="0.55"
                strokeLinejoin="round"
              />
              {/* İnce kademeli spire & sıcak işaret feneri */}
              <line
                x1={spireX}
                y1={cBackY + cDy * 0.42}
                x2={spireX}
                y2={1.7}
                stroke={tone.stroke}
                strokeWidth="0.95"
                strokeLinecap="round"
              />
              <circle
                cx={spireX}
                cy={1.7}
                r="1.45"
                fill="#FFEFA0"
                opacity="0.34"
              />
              <circle
                cx={spireX}
                cy={1.7}
                r="0.8"
                fill="#FFF7C8"
                stroke={tone.stroke}
                strokeWidth="0.35"
              />
            </g>
          );
        })() : (
          floors >= 3 && (
            <polygon
              points={`${topFx + topFw * 0.22},${bodyTopY - (hasSetback ? topDepthY : depthY) * 0.25} ${
                (hasSetback ? topBlX : blX) + topFw * 0.22
              },${(hasSetback ? roofBackY : mainTopY - depthY) + (hasSetback ? topDepthY : depthY) * 0.24} ${
                (hasSetback ? topBlX : blX) + topFw * 0.78
              },${(hasSetback ? roofBackY : mainTopY - depthY) + (hasSetback ? topDepthY : depthY) * 0.24} ${
                topFx + topFw * 0.78
              },${bodyTopY - (hasSetback ? topDepthY : depthY) * 0.25}`}
              fill={floors >= 5 ? litGlass : blendHex(tone.fillMid, tone.highlight, 0.35)}
              stroke={tone.stroke}
              strokeWidth="0.5"
              opacity={floors >= 5 ? 0.68 : 0.45}
            />
          )
        )}

        {/* Sol-üst 45° keskin ışık kenar parıltısı */}
        <polyline
          points={`${(hasSetback ? topBlX : blX) + 0.4},${
            (hasSetback ? roofBackY : mainTopY - depthY) + 0.25
          } ${topFx + 0.4},${bodyTopY + 0.2} ${topFrX - 0.4},${bodyTopY + 0.2}`}
          fill="none"
          stroke="#FFFFFF"
          strokeWidth="1.05"
          strokeLinecap="round"
          strokeLinejoin="round"
          opacity="0.6"
        />
        <line
          x1={fx + 0.55}
          y1={mainTopY + 0.8}
          x2={fx + 0.55}
          y2={baseY - 0.6}
          stroke={tone.highlight}
          strokeWidth="0.85"
          opacity="0.52"
        />

        {/* 7) İsteğe bağlı çatı numarası (VARSAYILAN: KAPALI) */}
        {showNumber && (
          <g>
            <circle
              cx={topFx + topFw / 2}
              cy={bodyTopY + Math.min(tierH * 0.5, 9.5)}
              r="7.4"
              fill={useLightNum ? 'rgba(18,12,8,0.68)' : 'rgba(255,250,240,0.82)'}
              stroke={useLightNum ? 'rgba(255,245,220,0.35)' : 'rgba(28,20,12,0.28)'}
              strokeWidth="0.7"
            />
            <text
              x={topFx + topFw / 2}
              y={bodyTopY + Math.min(tierH * 0.5, 9.5) + 0.4}
              textAnchor="middle"
              dominantBaseline="central"
              fill={useLightNum ? numLight : numDark}
              style={{
                fontFamily: 'var(--font-mono)',
                fontSize: '10.5px',
                fontWeight: 800,
              }}
            >
              {height}
            </text>
          </g>
        )}
      </svg>
    );
  }
);

SkyscraperSvg.displayName = 'SkyscraperSvg';
