import React, { useId, useMemo } from 'react';
import {
  type BuildingStyleId,
  MATERIAL_PALETTES,
  type MaterialPaletteId,
  mulberry32,
} from '../core/themes';

interface SkyscraperSvgProps {
  height: number; // 1..maxHeight
  maxHeight: number; // 4 | 5 | 6
  paletteId: MaterialPaletteId;
  buildingStyle?: BuildingStyleId;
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
 *   ölçeği paylaşır (baseY=94.0, bayTopY=12.5). Numarasız tek bakışta sayılır.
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
    buildingStyle = 'classic',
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

    // Ortak mimari şaft ızgarası — değişmez kat ölçeği + görkemli ikon taç/kubbe başlığı!
    const baseY = 95.0;
    const bayTopY = 19.0;
    const bayH = baseY - bayTopY; // 76.0 birim
    const tierH = bayH / maxHeight; // 4->19.0, 5->15.2, 6->12.67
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

    // Rafine ışık ve malzeme tonları (1. kat dahil tüm tonlar beyazlaşmadan net ayrışır!)
    const litGlass = isLightBoard
      ? blendHex(tone.windowLit, '#FFE28A', 0.42)
      : blendHex(tone.windowLit, '#FFF6CC', 0.56);
    const darkGlass = isStained
      ? blendHex(tone.highlight, tone.fill, 0.26)
      : isLightBoard
      ? blendHex(tone.stroke, '#1C2430', 0.42)
      : blendHex(tone.fillMid, tone.stroke, 0.34);
    const slabGroove = isLightBoard
      ? blendHex(tone.stroke, '#100B06', 0.42)
      : blendHex(tone.stroke, '#080604', 0.45);
    const outerStroke = isLightBoard
      ? blendHex(tone.stroke, '#120C07', 0.26)
      : blendHex(tone.highlight, tone.fill, 0.42);
    const slabLip = blendHex(tone.highlight, '#FFFFFF', 0.48);
    const frontLight = blendHex(tone.fill, tone.highlight, 0.16);
    const frontShade = blendHex(tone.fillMid, tone.edge, 0.22);
    const accentTrim = isMaxTower
      ? blendHex(litGlass, '#FFE299', 0.48)
      : blendHex(tone.highlight, '#FFFFFF', 0.24);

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

      // Zeminden göğe doğal ton geçişi: aynı rengin içinde zemin dengeli, üst kat aydınlık!
      const floorRatio = floors > 1 ? f / (floors - 1) : 0.65;
      const shadeOpacity = floorRatio < 0.45 ? (0.45 - floorRatio) * (isLightBoard ? 0.18 : 0.1) : 0;
      const lightOpacity = floorRatio > 0.45 ? (floorRatio - 0.45) * 0.24 : 0;

      return (
        <g key={f}>
          {/* Zemin katta tok ağırlık, üst katlarda güneş açıklığı */}
          {shadeOpacity > 0 && (
            <rect
              x={rowFx}
              y={yTop}
              width={rowFw}
              height={tierH}
              fill="#120B05"
              opacity={shadeOpacity.toFixed(3)}
            />
          )}
          {lightOpacity > 0 && (
            <rect
              x={rowFx}
              y={yTop}
              width={rowFw}
              height={tierH}
              fill="#FFF7E2"
              opacity={lightOpacity.toFixed(3)}
            />
          )}
          {/* Alternatif kat ritmi: gözün kat sayısını zahmetsizce yakalamasını sağlar */}
          {f % 2 === 1 && (
            <rect
              x={rowFx}
              y={yTop}
              width={rowFw}
              height={tierH}
              fill="#000000"
              opacity="0.055"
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
              {/* İçten sızan sıcak gözlem katı ışığı (6/6 ayrımını hızlandırır) */}
              <rect
                x={rowFx + 2.6}
                y={yTop + tierH * 0.46}
                width={rowFw - 5.2}
                height={tierH * 0.31}
                rx="0.5"
                fill={`url(#${glowGradId})`}
                opacity="0.94"
              />
              {/* Alt altın gözlem halkası */}
              <line
                x1={rowFx + 2.4}
                y1={yTop + tierH * 0.82}
                x2={rowFx + rowFw - 2.4}
                y2={yTop + tierH * 0.82}
                stroke="#FFE89E"
                strokeWidth="0.65"
                opacity="0.72"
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
              const rxVal = isPopStyle ? 2.1 : isPortal ? 1.8 : buildingStyle === 'paris' ? 1.2 : 0.7;
              const isArchedWin =
                buildingStyle === 'istanbul' ||
                buildingStyle === 'russia' ||
                buildingStyle === 'london' ||
                (buildingStyle === 'newyork' && isPortal) ||
                (buildingStyle === 'paris' && (isLobby || isTop));
              const archPath = (x: number, y: number, w: number, h: number) => {
                const mid = x + w / 2;
                const shoulder = y + Math.min(h * 0.42, w * 0.56);
                if (buildingStyle === 'istanbul' || buildingStyle === 'london') {
                  // Sivri Osmanlı / Gotik lanset kemeri
                  return `M ${x},${y + h} V ${shoulder} Q ${x},${y + h * 0.06} ${mid},${y} Q ${x + w},${y + h * 0.06} ${x + w},${shoulder} V ${y + h} Z`;
                }
                if (buildingStyle === 'russia') {
                  // Moskova kokoşnik / soğan uçlu kemer
                  return `M ${x},${y + h} V ${shoulder} Q ${x},${y + h * 0.14} ${mid - w * 0.12},${y + h * 0.06} Q ${mid},${y - 0.15} ${mid + w * 0.12},${y + h * 0.06} Q ${x + w},${y + h * 0.14} ${x + w},${shoulder} V ${y + h} Z`;
                }
                // Yuvarlak Fransız / Manhattan kemeri
                return `M ${x},${y + h} V ${shoulder} A ${w / 2},${Math.max(1.2, shoulder - y)} 0 0 1 ${x + w},${shoulder} V ${y + h} Z`;
              };

              return (
                <g key={c}>
                  {/* Gömülü pencere nişi */}
                  {isArchedWin ? (
                    <path
                      d={archPath(wx - 0.45, wy - 0.35, winW + 0.9, winH + 0.7)}
                      fill={slabGroove}
                      opacity={isLightBoard ? '0.68' : '0.54'}
                    />
                  ) : (
                    <rect
                      x={wx - 0.45}
                      y={wy - 0.35}
                      width={winW + 0.9}
                      height={winH + 0.7}
                      rx={rxVal + 0.25}
                      fill={slabGroove}
                      opacity={isLightBoard ? '0.68' : '0.54'}
                    />
                  )}

                  {/* Cam yüzeyi */}
                  {isArchedWin ? (
                    <path
                      d={archPath(wx, wy, winW, winH)}
                      fill={isLit ? `url(#${glowGradId})` : darkGlass}
                      opacity={isLit ? 0.99 : isLightBoard ? 0.86 : 0.78}
                    />
                  ) : (
                    <rect
                      x={wx}
                      y={wy}
                      width={winW}
                      height={winH}
                      rx={rxVal}
                      fill={isLit ? `url(#${glowGradId})` : darkGlass}
                      opacity={isLit ? 0.99 : isLightBoard ? 0.86 : 0.78}
                    />
                  )}

                  {/* Vitray / Paris Fransız pencere / Çin kafes / Londra Gotik kayıtı */}
                  {(isStained ||
                    buildingStyle === 'paris' ||
                    buildingStyle === 'china' ||
                    buildingStyle === 'london') && (
                    <>
                      <line
                        x1={wx + winW / 2}
                        y1={wy + (isArchedWin ? 1.0 : 0)}
                        x2={wx + winW / 2}
                        y2={wy + winH}
                        stroke={buildingStyle === 'china' ? '#7D1E18' : slabGroove}
                        strokeWidth={buildingStyle === 'paris' || buildingStyle === 'china' ? '0.44' : '0.5'}
                        opacity={buildingStyle === 'china' ? '0.72' : '0.56'}
                      />
                      {(isStained || buildingStyle === 'china') && (
                        <line
                          x1={wx}
                          y1={wy + winH * 0.44}
                          x2={wx + winW}
                          y2={wy + winH * 0.44}
                          stroke={buildingStyle === 'china' ? '#7D1E18' : slabGroove}
                          strokeWidth="0.45"
                          opacity={buildingStyle === 'china' ? '0.68' : '0.5'}
                        />
                      )}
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

                  {/* Paris Haussmann: zarif ferforje Juliet balkonu */}
                  {buildingStyle === 'paris' && !isLobby && (
                    <g opacity="0.88">
                      <line
                        x1={wx - 0.8}
                        y1={wy + winH - 1.5}
                        x2={wx + winW + 0.8}
                        y2={wy + winH - 1.5}
                        stroke="#1E2026"
                        strokeWidth="0.58"
                      />
                      <line
                        x1={wx - 0.8}
                        y1={wy + winH + 0.15}
                        x2={wx + winW + 0.8}
                        y2={wy + winH + 0.15}
                        stroke="#1E2026"
                        strokeWidth="0.52"
                      />
                      {[0.2, 0.5, 0.8].map((t) => (
                        <line
                          key={t}
                          x1={wx + winW * t}
                          y1={wy + winH - 1.5}
                          x2={wx + winW * t}
                          y2={wy + winH + 0.15}
                          stroke="#1E2026"
                          strokeWidth="0.38"
                        />
                      ))}
                    </g>
                  )}

                  {/* New York Art-Deco: pencereler arası dikey pirinç pilastr çizgisi */}
                  {buildingStyle === 'newyork' && c < cols - 1 && (
                    <line
                      x1={wx + winW + bayGap / 2}
                      y1={yTop + 0.6}
                      x2={wx + winW + bayGap / 2}
                      y2={yBot - 0.6}
                      stroke={blendHex(tone.highlight, '#F5D487', 0.45)}
                      strokeWidth="0.72"
                      opacity="0.58"
                    />
                  )}

                  {/* Dubai Burj: pencereler arası parlak alüminyum-cam dikey kanatçıklar */}
                  {buildingStyle === 'dubai' && c < cols - 1 && (
                    <line
                      x1={wx + winW + bayGap / 2}
                      y1={yTop + 0.2}
                      x2={wx + winW + bayGap / 2}
                      y2={yBot - 0.2}
                      stroke={blendHex('#C9F0FF', '#FFFFFF', 0.42)}
                      strokeWidth="0.82"
                      opacity="0.62"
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
                stroke={buildingStyle === 'china' ? '#E3B45A' : slabLip}
                strokeWidth={buildingStyle === 'china' ? '0.9' : '0.72'}
                opacity={buildingStyle === 'china' ? '0.88' : '0.72'}
              />
              {/* Çin Pagoda: her katta minik kırmızı lake saçak şeridi */}
              {buildingStyle === 'china' && (
                <line
                  x1={rowFx - 1.1}
                  y1={yBot - 0.2}
                  x2={rowFx + rowFw + 1.1}
                  y2={yBot - 0.2}
                  stroke="#B8352A"
                  strokeWidth="1.35"
                  strokeLinecap="round"
                  opacity="0.92"
                />
              )}
              {/* Rusya: ince altın kokoşnik kat çizgisi */}
              {buildingStyle === 'russia' && (
                <line
                  x1={rowFx + 1}
                  y1={yBot - 0.9}
                  x2={rowFx + rowFw - 1}
                  y2={yBot - 0.9}
                  stroke="#F0CC6F"
                  strokeWidth="0.58"
                  strokeDasharray="2.2 1.8"
                  opacity="0.68"
                />
              )}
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
            <stop offset="0%" stopColor={blendHex(tone.highlight, '#FFFFFF', 0.16)} />
            <stop offset="55%" stopColor={tone.highlight} />
            <stop offset="100%" stopColor={tone.fillMid} />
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
            <stop offset="0%" stopColor="#FF9642" stopOpacity="0.68" />
            <stop offset="55%" stopColor="#FF6B24" stopOpacity="0.28" />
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
          stroke={outerStroke}
          strokeWidth="0.98"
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
          const floorRatio = floors > 1 ? f / (floors - 1) : 0.65;
          const sideShade = floorRatio < 0.45 ? (0.45 - floorRatio) * 0.2 : 0;
          const sideLight = floorRatio > 0.45 ? (floorRatio - 0.45) * 0.16 : 0;
          return (
            <g key={f}>
              {sideShade > 0 && (
                <polygon
                  points={`${frX},${yTop} ${brX},${yTop - depthY} ${brX},${yBot - depthY} ${frX},${yBot}`}
                  fill="#0D0804"
                  opacity={sideShade.toFixed(3)}
                />
              )}
              {sideLight > 0 && (
                <polygon
                  points={`${frX},${yTop} ${brX},${yTop - depthY} ${brX},${yBot - depthY} ${frX},${yBot}`}
                  fill="#FFF7E2"
                  opacity={sideLight.toFixed(3)}
                />
              )}
              {/* Alternatif kat ritmi sağ yan cephede de kesintisiz devam eder */}
              {f % 2 === 1 && (
                <polygon
                  points={`${frX},${yTop} ${brX},${yTop - depthY} ${brX},${yBot - depthY} ${frX},${yBot}`}
                  fill="#000000"
                  opacity="0.065"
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
          stroke={outerStroke}
          strokeWidth="1.0"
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
                y={baseY - Math.min(mainBodyH, tierH * 1.95)}
                width={fwBase}
                height={Math.min(mainBodyH, tierH * 1.95)}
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
          stroke={outerStroke}
          strokeWidth="0.95"
          strokeLinejoin="round"
        />

        {/* 1 katlı pavilyon: zarif dışa taşan çatı saçağı ve ince parapet ışığı */}
        {floors === 1 && (
          <g>
            <line
              x1={fx - 2.2}
              y1={bodyTopY + 0.5}
              x2={frX + 2.2}
              y2={bodyTopY + 0.5}
              stroke={slabGroove}
              strokeWidth="1.25"
              strokeLinecap="round"
            />
            <line
              x1={fx - 1.6}
              y1={bodyTopY - 0.5}
              x2={frX + 1.6}
              y2={bodyTopY - 0.5}
              stroke={slabLip}
              strokeWidth="0.65"
              strokeLinecap="round"
              opacity="0.72"
            />
          </g>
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
              stroke={outerStroke}
              strokeWidth="0.95"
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
              stroke={outerStroke}
              strokeWidth="0.95"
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
              stroke={outerStroke}
              strokeWidth="0.95"
              strokeLinejoin="round"
            />
          </g>
        )}

        {/* 6) Mimari Stil Taç / Çatı Sistemi */}
        {buildingStyle === 'newyork' ? (
          (() => {
            // New York Art-Deco: Chrysler kademeli güneş kemeri + Empire State sivri kulesi
            const archBaseY = bodyTopY - (hasSetback ? topDepthY : depthY) * 0.14;
            const cx = topFx + topFw * 0.5;
            const rOuter = topFw * (isMaxTower ? 0.44 : 0.36);
            const rMid = rOuter * 0.68;
            // Üst kenardan (y=0) asla taşmayacak & ok ucu ters dönmeyecek şekilde görkemli Chrysler yüksekliği
            const minArchPeakY = isMaxTower ? 7.4 : 4.0;
            const archH = Math.min(rOuter * 0.72, Math.max(3.2, archBaseY - minArchPeakY));
            const midH = archH * 0.66;
            const archPeakY = archBaseY - archH;
            const spireBaseY = Math.min(archBaseY - 1.4, archPeakY + 0.7);
            const spireTipY = 1.4;
            const crownColor = blendHex(tone.highlight, '#F5D68A', 0.48);
            const crownDark = blendHex(tone.edge, tone.stroke, 0.38);
            return (
              <g>
                {floors >= 2 && (
                  <>
                    <path
                      d={`M ${cx - rOuter},${archBaseY} A ${rOuter},${archH} 0 0 1 ${cx + rOuter},${archBaseY} Z`}
                      fill={crownColor}
                      stroke={tone.stroke}
                      strokeWidth="0.65"
                    />
                    <path
                      d={`M ${cx - rMid},${archBaseY - 0.4} A ${rMid},${midH} 0 0 1 ${cx + rMid},${archBaseY - 0.4} Z`}
                      fill={crownDark}
                      stroke={litGlass}
                      strokeWidth="0.5"
                      opacity="0.88"
                    />
                    {/* Chrysler kemer pencere ışıkları */}
                    {[-0.5, 0, 0.5].map((off) => (
                      <line
                        key={off}
                        x1={cx + rOuter * off * 0.85}
                        y1={archBaseY - 0.3}
                        x2={cx + rOuter * off * 0.48}
                        y2={archBaseY - archH * 0.72}
                        stroke="#FFF4CC"
                        strokeWidth="0.58"
                        opacity="0.82"
                      />
                    ))}
                  </>
                )}
                {isMaxTower && (
                  <>
                    <polygon
                      points={`${cx - 2.3},${spireBaseY} ${cx + 2.3},${spireBaseY} ${cx},${spireTipY}`}
                      fill={crownColor}
                      stroke={tone.stroke}
                      strokeWidth="0.55"
                      strokeLinejoin="round"
                    />
                    <circle cx={cx} cy={spireTipY + 0.1} r="1.2" fill="#FFEFA0" opacity="0.48" />
                    <circle cx={cx} cy={spireTipY + 0.1} r="0.62" fill="#FFF7C8" />
                  </>
                )}
              </g>
            );
          })()
        ) : buildingStyle === 'paris' ? (
          (() => {
            // Paris Haussmann: Eğimli çinko Mansard çatı + ışıklı tavan arası pencereleri + Eyfel esintili tepe kulesi
            const eaveY = bodyTopY + 0.25;
            const capH = Math.min(7.2, Math.max(4.4, tierH * 0.48));
            const capTopY = Math.max(9.0, eaveY - capH);
            const backCapTopY = Math.max(4.2, capTopY - topDepthY * 0.72);
            const inset = 3.2;
            const zincFront = isLightBoard ? '#4B5B6E' : '#3C4D63';
            const zincSide = isLightBoard ? '#313E4D' : '#263242';
            const roofX1 = topFx + inset;
            const roofX2 = topFrX - inset;
            const spireX = topFx + topFw * 0.5 + topDepthX * 0.2;
            return (
              <g>
                {/* Mansard yan çinko eğim */}
                <polygon
                  points={`${topFrX},${eaveY} ${topBrX},${eaveY - topDepthY} ${topBrX - inset * 0.8},${backCapTopY} ${roofX2},${capTopY}`}
                  fill={zincSide}
                  stroke="#1C242E"
                  strokeWidth="0.55"
                  strokeLinejoin="round"
                />
                {/* Mansard ön çinko eğim */}
                <polygon
                  points={`${topFx - 0.6},${eaveY} ${topFrX + 0.6},${eaveY} ${roofX2},${capTopY} ${roofX1},${capTopY}`}
                  fill={zincFront}
                  stroke="#1C242E"
                  strokeWidth="0.6"
                  strokeLinejoin="round"
                />
                {/* Çinko çatı üst çizgisi ve dikişleri */}
                <line
                  x1={roofX1}
                  y1={capTopY}
                  x2={roofX2}
                  y2={capTopY}
                  stroke="#B8CBE0"
                  strokeWidth="0.6"
                  opacity="0.78"
                />
                {/* Çatı katı küçük ışıklı dormer pencereler */}
                {[0.28, 0.5, 0.72].slice(0, topFw < 40 ? 2 : 3).map((t) => (
                  <rect
                    key={t}
                    x={topFx + topFw * t - 1.5}
                    y={capTopY + capH * 0.34}
                    width="3"
                    height={Math.max(1.5, capH * 0.44)}
                    rx="0.8"
                    fill={litGlass}
                    stroke="#1C242E"
                    strokeWidth="0.4"
                    opacity="0.9"
                  />
                ))}
                {/* Zirve kulede zarif Eyfel-esintili kafes tepe */}
                {isMaxTower && (
                  <>
                    <path
                      d={`M ${spireX - 4.0},${capTopY} Q ${spireX - 0.8},${(capTopY + 1.4) / 2} ${spireX},1.4 Q ${spireX + 0.8},${(capTopY + 1.4) / 2} ${spireX + 4.0},${capTopY}`}
                      fill="none"
                      stroke="#EBD18A"
                      strokeWidth="0.9"
                      strokeLinecap="round"
                    />
                    <line
                      x1={spireX - 2.1}
                      y1={(capTopY + 1.6) / 2 + 0.6}
                      x2={spireX + 2.1}
                      y2={(capTopY + 1.6) / 2 + 0.6}
                      stroke="#EBD18A"
                      strokeWidth="0.55"
                    />
                    <circle cx={spireX} cy={1.4} r="0.85" fill="#FFF4B8" />
                  </>
                )}
              </g>
            );
          })()
        ) : buildingStyle === 'istanbul' ? (
          (() => {
            // İstanbul Kubbeli: Zarif dilimli kubbe ve altın alem
            const baseRoofY = bodyTopY + 0.2;
            const cx = topFx + topFw * 0.5 + (hasSetback ? topDepthX : depthX) * 0.1;
            const domeRx = topFw * (isMaxTower ? 0.39 : 0.32);
            const drumH = isMaxTower ? 2.6 : 1.9;
            const domeBaseY = baseRoofY - drumH;
            // Genişletilmiş bayTopY=19 başlığıyla görkemli Osmanlı kubbesi + altın alem
            const maxRyBySpace = Math.max(4.4, (domeBaseY - (isMaxTower ? 5.6 : 3.2)) / 0.8);
            const domeRy = Math.min(isMaxTower ? 13.5 : 8.5, maxRyBySpace);
            const domePeakY = domeBaseY - domeRy * 0.78;
            const domeFill = isMaxTower
              ? blendHex('#22808D', tone.highlight, 0.26)
              : blendHex(tone.fillMid, tone.highlight, 0.38);
            const alemTopY = Math.max(1.4, domePeakY - 3.6);
            return (
              <g>
                {floors >= 2 && (
                  <>
                    {/* Kubbe kasnağı */}
                    <rect
                      x={cx - domeRx * 0.94}
                      y={domeBaseY}
                      width={domeRx * 1.88}
                      height={drumH + 0.45}
                      rx="0.4"
                      fill={blendHex(tone.highlight, '#FFFFFF', 0.24)}
                      stroke={tone.stroke}
                      strokeWidth="0.52"
                    />
                    {/* Kubbe gövdesi */}
                    <path
                      d={`M ${cx - domeRx},${domeBaseY} C ${cx - domeRx},${domeBaseY - domeRy * 1.05} ${cx + domeRx},${domeBaseY - domeRy * 1.05} ${cx + domeRx},${domeBaseY} Z`}
                      fill={domeFill}
                      stroke={tone.stroke}
                      strokeWidth="0.62"
                    />
                    {/* Kubbe dilim kaburgaları */}
                    {[-0.45, 0, 0.45].map((off) => (
                      <path
                        key={off}
                        d={`M ${cx + domeRx * off},${domeBaseY} Q ${cx + domeRx * off * 0.45},${domeBaseY - domeRy * 0.65} ${cx},${domePeakY}`}
                        fill="none"
                        stroke="#FFF4CC"
                        strokeWidth="0.48"
                        opacity="0.5"
                      />
                    ))}
                    {/* Sol-üst kubbe ışık parlaması */}
                    <ellipse
                      cx={cx - domeRx * 0.34}
                      cy={domeBaseY - domeRy * 0.42}
                      rx={domeRx * 0.18}
                      ry={domeRy * 0.16}
                      fill="#FFFFFF"
                      opacity="0.34"
                    />
                    {/* Altın alem (finial) */}
                    {isMaxTower && (
                      <>
                        <line
                          x1={cx}
                          y1={domePeakY + 0.15}
                          x2={cx}
                          y2={alemTopY}
                          stroke="#F2CF6B"
                          strokeWidth="0.88"
                          strokeLinecap="round"
                        />
                        <circle cx={cx} cy={alemTopY + 0.9} r="0.88" fill="#F2CF6B" />
                        <circle cx={cx} cy={alemTopY} r="0.55" fill="#FFF7C8" />
                      </>
                    )}
                  </>
                )}
              </g>
            );
          })()
        ) : buildingStyle === 'china' ? (
          (() => {
            // Çin Pagoda: Geniş yukarı kıvrık kırmızı lake çatılar + altın kiremit sırtı + baoding alemi
            const eaveY = bodyTopY + 0.5;
            const overhang = floors === 1 ? 7.0 : 8.6;
            const roofH = isMaxTower ? 7.8 : Math.min(8.4, Math.max(5.0, tierH * 0.55));
            const ridgeY = Math.max(8.8, eaveY - roofH);
            const roofLeft = Math.max(1.4, topFx - overhang);
            const roofRight = Math.min(98.6, topFrX + overhang + (hasSetback ? topDepthX * 0.2 : depthX * 0.24));
            const cx = (roofLeft + roofRight) / 2;
            const upperHalfW = topFw * 0.36;
            const upperEaveY = Math.max(6.8, ridgeY - 1.2);
            const upperTopY = Math.max(3.6, upperEaveY - 4.0);
            return (
              <g>
                {/* Ana geniş yukarı kıvrık kırmızı lake pagoda çatısı */}
                <path
                  d={`M ${roofLeft},${eaveY - 2.9} Q ${topFx + topFw * 0.14},${eaveY + 0.2} ${cx - topFw * 0.24},${ridgeY} L ${cx + topFw * 0.24},${ridgeY} Q ${topFrX - topFw * 0.04},${eaveY + 0.2} ${roofRight},${eaveY - 3.1} L ${roofRight - 2.0},${eaveY + 0.5} Q ${cx},${eaveY + 1.15} ${roofLeft + 2.0},${eaveY + 0.5} Z`}
                  fill="#C43528"
                  stroke="#4C100B"
                  strokeWidth="0.7"
                  strokeLinejoin="round"
                />
                {/* Altın kiremit nervürleri */}
                {[-0.6, -0.3, 0, 0.3, 0.6].map((off) => (
                  <line
                    key={off}
                    x1={cx + (topFw * 0.2) * off}
                    y1={ridgeY + 0.25}
                    x2={cx + ((roofRight - roofLeft) * 0.42) * off}
                    y2={eaveY - 0.1}
                    stroke="#F4C960"
                    strokeWidth="0.48"
                    opacity="0.58"
                  />
                ))}
                {/* Altın kıvrık saçak ve ejderha kuyruğu uçları */}
                <path
                  d={`M ${roofLeft},${eaveY - 2.9} Q ${topFx + 1},${eaveY - 0.2} ${cx - topFw * 0.24},${ridgeY} L ${cx + topFw * 0.24},${ridgeY} Q ${topFrX + 1},${eaveY - 0.2} ${roofRight},${eaveY - 3.1}`}
                  fill="none"
                  stroke="#F7D473"
                  strokeWidth="0.92"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                />
                <circle cx={roofLeft} cy={eaveY - 3.0} r="1.05" fill="#F7D473" stroke="#5A160E" strokeWidth="0.35" />
                <circle cx={roofRight} cy={eaveY - 3.2} r="1.05" fill="#F7D473" stroke="#5A160E" strokeWidth="0.35" />
                {/* Üst minyatür kırmızı pagoda katı + ikinci kıvrık çatı + altın baoding alemi */}
                {isMaxTower && (
                  <>
                    <rect
                      x={cx - upperHalfW * 0.56}
                      y={upperEaveY - 0.4}
                      width={upperHalfW * 1.12}
                      height={Math.max(1.2, ridgeY - upperEaveY + 1.0)}
                      fill="#9E241C"
                      stroke="#4C100B"
                      strokeWidth="0.45"
                    />
                    <path
                      d={`M ${cx - upperHalfW - 3.6},${upperEaveY - 1.6} Q ${cx - upperHalfW * 0.3},${upperEaveY + 0.5} ${cx},${upperTopY} Q ${cx + upperHalfW * 0.3},${upperEaveY + 0.5} ${cx + upperHalfW + 3.6},${upperEaveY - 1.6} Z`}
                      fill="#B82F23"
                      stroke="#4C100B"
                      strokeWidth="0.58"
                      strokeLinejoin="round"
                    />
                    <path
                      d={`M ${cx - upperHalfW - 3.6},${upperEaveY - 1.6} Q ${cx},${upperTopY - 0.15} ${cx + upperHalfW + 3.6},${upperEaveY - 1.6}`}
                      fill="none"
                      stroke="#F7D473"
                      strokeWidth="0.65"
                      strokeLinecap="round"
                    />
                    <line
                      x1={cx}
                      y1={upperTopY + 0.15}
                      x2={cx}
                      y2={1.2}
                      stroke="#F7D473"
                      strokeWidth="1.05"
                      strokeLinecap="round"
                    />
                    <circle cx={cx} cy={2.1} r="1.1" fill="#F7D473" stroke="#5A160E" strokeWidth="0.32" />
                    <circle cx={cx} cy={1.2} r="0.65" fill="#FFF8D2" />
                  </>
                )}
              </g>
            );
          })()
        ) : buildingStyle === 'russia' ? (
          (() => {
            // Rusya (Aziz Vasil): Beyaz taş kasnak üstünde dolgun, spiral şeritli soğan kubbe + altın alem
            const baseRoofY = bodyTopY + 0.25;
            const cx = topFx + topFw * 0.5 + (hasSetback ? topDepthX : depthX) * 0.08;
            const drumH = isMaxTower ? 3.1 : 2.3;
            const neckY = baseRoofY - drumH;
            const bulbRx = topFw * (isMaxTower ? 0.42 : 0.35);
            const bulbH = isMaxTower
              ? Math.min(12.2, Math.max(8.2, neckY - 3.5))
              : Math.min(10.6, Math.max(6.2, neckY - 2.6));
            const tipY = Math.max(2.6, neckY - bulbH);
            const domeMain = isMaxTower
              ? '#D43832'
              : floors % 2 === 0
              ? '#247E96'
              : '#318F7A';
            const stripeA = isMaxTower ? '#F8D46B' : '#F4CF6C';
            const stripeB = isMaxTower ? '#36B0A4' : '#E2594C';
            const spireTop = Math.max(1.2, tipY - 1.6);
            return (
              <g>
                {floors >= 2 && (
                  <>
                    {/* Beyaz taş kokoşnik kasnağı + kemerli minik nişler */}
                    <rect
                      x={cx - bulbRx * 0.68}
                      y={neckY}
                      width={bulbRx * 1.36}
                      height={drumH + 0.5}
                      rx="0.4"
                      fill="#FAF4E8"
                      stroke="#4E3829"
                      strokeWidth="0.6"
                    />
                    {[-0.36, 0, 0.36].map((off) => (
                      <line
                        key={off}
                        x1={cx + bulbRx * off}
                        y1={neckY + 0.45}
                        x2={cx + bulbRx * off}
                        y2={baseRoofY - 0.15}
                        stroke="#4E3829"
                        strokeWidth="0.45"
                        opacity="0.55"
                      />
                    ))}
                    {/* Heybetli soğan kubbe silueti */}
                    <path
                      d={`M ${cx - bulbRx * 0.62},${neckY + 0.1} C ${cx - bulbRx * 1.48},${neckY - bulbH * 0.22} ${cx - bulbRx * 1.05},${neckY - bulbH * 0.78} ${cx},${tipY} C ${cx + bulbRx * 1.05},${neckY - bulbH * 0.78} ${cx + bulbRx * 1.48},${neckY - bulbH * 0.22} ${cx + bulbRx * 0.62},${neckY + 0.1} Z`}
                      fill={domeMain}
                      stroke="#341612"
                      strokeWidth="0.72"
                      strokeLinejoin="round"
                    />
                    {/* Belirgin Aziz Vasil spiral altın & kontrast şeritleri */}
                    <path
                      d={`M ${cx - bulbRx * 0.54},${neckY} C ${cx - bulbRx * 0.42},${neckY - bulbH * 0.52} ${cx - bulbRx * 0.04},${neckY - bulbH * 0.76} ${cx},${tipY}`}
                      fill="none"
                      stroke={stripeA}
                      strokeWidth="1.35"
                      strokeLinecap="round"
                      opacity="0.96"
                    />
                    <path
                      d={`M ${cx - bulbRx * 0.02},${neckY} C ${cx + bulbRx * 0.34},${neckY - bulbH * 0.42} ${cx + bulbRx * 0.28},${neckY - bulbH * 0.78} ${cx},${tipY}`}
                      fill="none"
                      stroke={stripeB}
                      strokeWidth="1.3"
                      strokeLinecap="round"
                      opacity="0.94"
                    />
                    <path
                      d={`M ${cx + bulbRx * 0.42},${neckY} C ${cx + bulbRx * 0.86},${neckY - bulbH * 0.34} ${cx + bulbRx * 0.48},${neckY - bulbH * 0.76} ${cx},${tipY}`}
                      fill="none"
                      stroke={stripeA}
                      strokeWidth="1.05"
                      strokeLinecap="round"
                      opacity="0.88"
                    />
                    <ellipse
                      cx={cx - bulbRx * 0.38}
                      cy={neckY - bulbH * 0.38}
                      rx={bulbRx * 0.18}
                      ry={bulbH * 0.15}
                      fill="#FFFFFF"
                      opacity="0.36"
                    />
                    {/* Altın yıldız / haç alem */}
                    {isMaxTower && (
                      <>
                        <line
                          x1={cx}
                          y1={tipY + 0.15}
                          x2={cx}
                          y2={spireTop}
                          stroke="#F8D46B"
                          strokeWidth="1.0"
                          strokeLinecap="round"
                        />
                        <circle cx={cx} cy={spireTop + 0.15} r="1.3" fill="#FFF0A8" opacity="0.58" />
                        <circle cx={cx} cy={spireTop + 0.15} r="0.72" fill="#F8D46B" />
                      </>
                    )}
                  </>
                )}
              </g>
            );
          })()
        ) : buildingStyle === 'dubai' ? (
          (() => {
            // Dubai Burj Khalifa: Üç kademeli sivrilen gümüş-turkuaz cam kule + göğe uzanan ince anten
            const baseY0 = bodyTopY + 0.25;
            const cx = topFx + topFw * 0.5 + (hasSetback ? topDepthX : depthX) * 0.08;
            const glassFront = '#9EE2F5';
            const glassSide = '#347EA0';
            const t1W = topFw * 0.42;
            const t2W = topFw * 0.26;
            const t3W = topFw * 0.13;
            const t1Top = Math.max(10.2, baseY0 - (isMaxTower ? 6.6 : 4.8));
            const t2Top = Math.max(5.6, t1Top - (isMaxTower ? 4.8 : 3.4));
            const needleTop = isMaxTower ? 1.4 : Math.max(3.0, t2Top - 2.8);
            return (
              <g>
                {floors >= 2 && (
                  <>
                    {/* Kademe 1 */}
                    <rect
                      x={cx - t1W}
                      y={t1Top}
                      width={t1W}
                      height={baseY0 - t1Top}
                      fill={glassFront}
                      stroke="#1B485E"
                      strokeWidth="0.58"
                    />
                    <rect
                      x={cx}
                      y={t1Top}
                      width={t1W}
                      height={baseY0 - t1Top}
                      fill={glassSide}
                      stroke="#1B485E"
                      strokeWidth="0.58"
                    />
                    {/* Kademe 2 */}
                    <rect
                      x={cx - t2W}
                      y={t2Top}
                      width={t2W}
                      height={t1Top - t2Top}
                      fill="#C6F2FD"
                      stroke="#1B485E"
                      strokeWidth="0.52"
                    />
                    <rect
                      x={cx}
                      y={t2Top}
                      width={t2W}
                      height={t1Top - t2Top}
                      fill="#4393B8"
                      stroke="#1B485E"
                      strokeWidth="0.52"
                    />
                    {/* İnce sivrilen gümüş-titanyum tepe ve anten */}
                    <polygon
                      points={`${cx - t3W},${t2Top} ${cx + t3W},${t2Top} ${cx},${needleTop}`}
                      fill="#EDFAFF"
                      stroke="#255A73"
                      strokeWidth="0.48"
                    />
                    <line
                      x1={cx}
                      y1={baseY0}
                      x2={cx}
                      y2={needleTop}
                      stroke="#FFFFFF"
                      strokeWidth="0.72"
                      opacity="0.88"
                    />
                    {isMaxTower && (
                      <>
                        <circle cx={cx} cy={needleTop + 0.15} r="1.4" fill="#B5F2FF" opacity="0.6" />
                        <circle cx={cx} cy={needleTop + 0.15} r="0.66" fill="#FFFFFF" />
                      </>
                    )}
                  </>
                )}
              </g>
            );
          })()
        ) : buildingStyle === 'london' ? (
          (() => {
            // Londra Big Ben: Altın çerçeveli ışıklı saat kadranı + dik Gotik arduvaz-yeşil çan çatısı ve altın kulecikler
            const eaveY = bodyTopY + 0.3;
            const cx = topFx + topFw * 0.5 + (hasSetback ? topDepthX : depthX) * 0.06;
            const halfW = topFw * 0.46;
            const roofH = isMaxTower
              ? Math.min(14.5, Math.max(10.2, eaveY - 3.6))
              : Math.min(11.6, Math.max(7.4, eaveY - 2.8));
            const roofTipY = Math.max(3.2, eaveY - roofH);
            const dialCx = topFx + topFw * 0.5;
            const dialY = bodyTopY + tierH * 0.5;
            const dialR = Math.min(6.0, Math.max(3.7, tierH * 0.44), topFw * 0.23);
            return (
              <g>
                {/* Üst katın merkezinde altın kare çerçeveli, ışıklı dev Big Ben saat kadranı */}
                {floors >= 2 && (
                  <g>
                    <rect
                      x={dialCx - dialR - 1.5}
                      y={dialY - dialR - 1.5}
                      width={(dialR + 1.5) * 2}
                      height={(dialR + 1.5) * 2}
                      rx="1.0"
                      fill="#C69334"
                      stroke="#3E2A0B"
                      strokeWidth="0.62"
                    />
                    <circle
                      cx={dialCx}
                      cy={dialY}
                      r={dialR + 0.4}
                      fill="#F0C867"
                      stroke="#4E340E"
                      strokeWidth="0.52"
                    />
                    <circle
                      cx={dialCx}
                      cy={dialY}
                      r={dialR}
                      fill="#FFF8DC"
                      stroke="#6B4D1D"
                      strokeWidth="0.45"
                    />
                    {/* 12-3-6-9 saat işaretleri */}
                    {[
                      [0, -0.78],
                      [0.78, 0],
                      [0, 0.78],
                      [-0.78, 0],
                    ].map(([dx, dy], idx) => (
                      <circle
                        key={idx}
                        cx={dialCx + dialR * dx}
                        cy={dialY + dialR * dy}
                        r="0.48"
                        fill="#3B2B14"
                      />
                    ))}
                    {/* Belirgin akrep & yelkovan (10:10) */}
                    <line
                      x1={dialCx}
                      y1={dialY}
                      x2={dialCx - dialR * 0.46}
                      y2={dialY - dialR * 0.34}
                      stroke="#14181E"
                      strokeWidth="0.88"
                      strokeLinecap="round"
                    />
                    <line
                      x1={dialCx}
                      y1={dialY}
                      x2={dialCx + dialR * 0.6}
                      y2={dialY - dialR * 0.46}
                      stroke="#14181E"
                      strokeWidth="0.68"
                      strokeLinecap="round"
                    />
                    <circle cx={dialCx} cy={dialY} r="0.62" fill="#14181E" />
                  </g>
                )}
                {/* Dik Gotik piramit çan çatısı + yatay bakır kuşaklar + köşe altın kulecikleri */}
                {floors >= 2 && (
                  <>
                    {/* Altın saçak bandı */}
                    <rect
                      x={cx - halfW - 1.2}
                      y={eaveY - 0.9}
                      width={(halfW + 1.2) * 2}
                      height={1.35}
                      rx="0.3"
                      fill="#E5BE62"
                      stroke="#463010"
                      strokeWidth="0.48"
                    />
                    <polygon
                      points={`${cx - halfW},${eaveY - 0.5} ${cx},${roofTipY} ${cx + halfW},${eaveY - 0.5}`}
                      fill="#355860"
                      stroke="#142226"
                      strokeWidth="0.68"
                      strokeLinejoin="round"
                    />
                    <polygon
                      points={`${cx},${roofTipY} ${cx + halfW},${eaveY - 0.5} ${cx + halfW * 0.14},${eaveY - 0.5}`}
                      fill="#20373D"
                      opacity="0.78"
                    />
                    {/* Yatay altın Gotik çatı şeridi */}
                    <line
                      x1={cx - halfW * 0.56}
                      y1={(eaveY + roofTipY) * 0.52}
                      x2={cx + halfW * 0.56}
                      y2={(eaveY + roofTipY) * 0.52}
                      stroke="#E9C770"
                      strokeWidth="0.58"
                      opacity="0.82"
                    />
                    {/* Köşe Gotik altın sivri kulecikler */}
                    <polygon
                      points={`${cx - halfW - 1.8},${eaveY} ${cx - halfW + 1.3},${eaveY} ${cx - halfW - 0.25},${Math.max(3.6, eaveY - 5.2)}`}
                      fill="#EFC764"
                      stroke="#4B330F"
                      strokeWidth="0.46"
                    />
                    <polygon
                      points={`${cx + halfW - 1.3},${eaveY} ${cx + halfW + 1.8},${eaveY} ${cx + halfW + 0.25},${Math.max(3.6, eaveY - 5.2)}`}
                      fill="#EFC764"
                      stroke="#4B330F"
                      strokeWidth="0.46"
                    />
                    {isMaxTower && (
                      <>
                        <line
                          x1={cx}
                          y1={roofTipY + 0.15}
                          x2={cx}
                          y2={1.2}
                          stroke="#F6D473"
                          strokeWidth="1.0"
                          strokeLinecap="round"
                        />
                        <circle cx={cx} cy={1.3} r="0.92" fill="#FFF7C8" />
                      </>
                    )}
                  </>
                )}
              </g>
            );
          })()
        ) : isMaxTower ? (
          (() => {
            const cInset = topFw * 0.22;
            const cFx = topFx + cInset;
            const cFw = topFw - cInset * 2;
            const cFrX = cFx + cFw;
            const cDx = topDepthX * 0.56;
            const cDy = Math.min(2.0, topDepthY * 0.54);
            const cBotY = bodyTopY - topDepthY * 0.32;
            const cTopY = Math.max(6.2, cBotY - 3.0);
            const cBackY = Math.max(4.2, cTopY - cDy);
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
                <circle cx={spireX} cy={1.7} r="1.45" fill="#FFEFA0" opacity="0.34" />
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
          })()
        ) : (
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
