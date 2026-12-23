import React, { useState } from 'react';
import {
  ArrowLeft,
  ArrowRight,
  CheckCircle2,
  Eye,
  EyeOff,
  X,
} from 'lucide-react';
import type { BuildingStyleId, MaterialPaletteId, StudioThemeTokens } from '../core/themes';
import { countVisible, getVisibleMask } from '../game/rules';
import type { Clues } from '../game/types';
import { SkyscraperSvg } from './SkyscraperSvg';

interface TutorialModalProps {
  theme: StudioThemeTokens;
  paletteId: MaterialPaletteId;
  buildingStyle?: BuildingStyleId;
  isPlayingContext?: boolean;
  onClose: () => void;
  onStartPlaying: () => void;
}

const TOTAL_STEPS = 6;

const DEMO_ROW_PRESETS: number[][] = [
  [2, 1, 4, 3],
  [1, 2, 3, 4],
  [4, 2, 1, 3],
  [3, 1, 2, 4],
];

export const TUTORIAL_GUIDED_CLUES: Clues = {
  top: [4, 2, 2, 1],
  bottom: [1, 2, 3, 3],
  left: [4, 2, 2, 1],
  right: [1, 2, 3, 3],
};

export const TUTORIAL_GUIDED_STEPS = [
  {
    caption:
      'Adım 1: Sol kenardaki 4 ipucunu bul. 4 ipucu olan satır soldan sağa 1–2–3–4 dizilmelidir.',
    grid: [
      [1, 2, 3, 4],
      [0, 0, 0, 0],
      [0, 0, 0, 0],
      [0, 0, 0, 0],
    ],
  },
  {
    caption:
      'Adım 2: Sol kenarda 1 ipucu varsa, o satırın ilk hücresindeki bina en yüksek (4) olmalıdır.',
    grid: [
      [1, 2, 3, 4],
      [0, 0, 0, 0],
      [0, 0, 0, 0],
      [4, 0, 0, 0],
    ],
  },
  {
    caption:
      'Adım 3: Tekrarsızlık kuralıyla kalan yükseklikleri ve kenar ipuçlarını eşleştirerek tüm şehri tamamla.',
    grid: [
      [1, 2, 3, 4],
      [2, 1, 4, 3],
      [3, 4, 2, 1],
      [4, 3, 1, 2],
    ],
  },
];

export const TutorialModal: React.FC<TutorialModalProps> = ({
  theme,
  paletteId,
  buildingStyle = 'classic',
  isPlayingContext = false,
  onClose,
  onStartPlaying,
}) => {
  const isLightBoard = !theme.isDark;
  const [step, setStep] = useState(0);
  const [demoDir, setDemoDir] = useState<'left' | 'right'>('left');
  const [demoPresetIdx, setDemoPresetIdx] = useState(0);
  const [quizAnswer, setQuizAnswer] = useState<number | null>(null);
  const [guidedIdx, setGuidedIdx] = useState(0);

  const demoRow = DEMO_ROW_PRESETS[demoPresetIdx];
  const viewedRow = demoDir === 'left' ? demoRow : [...demoRow].reverse();
  const visMaskViewed = getVisibleMask(viewedRow);
  const visCount = countVisible(viewedRow);
  const visMaskOriginal = demoDir === 'left' ? visMaskViewed : [...visMaskViewed].reverse();

  const quizRow = [2, 1, 4, 3];
  const quizCorrect = 2;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4"
      style={{ backgroundColor: 'rgba(10, 8, 6, 0.65)' }}
      role="dialog"
      aria-modal="true"
      aria-label="Görsel Gökdelenler Öğreticisi"
    >
      <div
        className="w-full max-w-xl max-h-[90vh] flex flex-col rounded-2xl overflow-hidden"
        style={{
          backgroundColor: theme.panelBg,
          color: theme.studioTextPrimary,
          border: `1px solid ${theme.panelBorder}`,
          boxShadow: '0 28px 64px -18px rgba(0,0,0,0.55)',
        }}
      >
        {/* Başlık */}
        <div
          className="flex items-center justify-between px-5 py-4"
          style={{ borderBottom: `1px solid ${theme.panelBorder}` }}
        >
          <div>
            <h2 className="font-display text-lg sm:text-xl font-bold leading-tight">
              Skyscrapers Öğreticisi
            </h2>
            <p className="text-xs font-mono-num mt-0.5" style={{ color: theme.studioTextMuted }}>
              Adım {step + 1} / {TOTAL_STEPS}
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Öğreticiyi kapat"
            className="flex items-center justify-center w-9 h-9 rounded-lg"
            style={{
              backgroundColor: theme.panelWell,
              color: theme.studioTextPrimary,
            }}
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* İçerik */}
        <div className="flex-1 overflow-x-hidden overflow-y-auto studio-scroll p-5 space-y-4">
          {step === 0 && (
            <div className="space-y-4">
              <h3 className="font-display text-base sm:text-lg font-semibold">
                1. Binaların Yükseklikleri
              </h3>
              <p className="text-sm leading-relaxed" style={{ color: theme.studioTextMuted }}>
                4×4 tahtada her hücreye 1’den 4’e kadar farklı yükseklikte bir gökdelen yerleştirilir.
                Binalar yalnızca sayılarıyla değil, çatı yüksekliği ve pencere katlarıyla da kolayca
                ayırt edilir.
              </p>
              <div
                className="grid grid-cols-4 gap-3 p-4 rounded-xl"
                style={{ backgroundColor: theme.cavityBg }}
              >
                {[1, 2, 3, 4].map((h) => (
                  <div key={h} className="flex flex-col items-center gap-1.5">
                    <div className="w-16 h-16 sm:w-20 sm:h-20">
                      <SkyscraperSvg
                        height={h}
                        maxHeight={4}
                        paletteId={paletteId}
                        buildingStyle={buildingStyle}
                        seed={h * 11}
                        isLightBoard={isLightBoard}
                      />
                    </div>
                    <span className="text-xs font-mono-num font-semibold" style={{ color: theme.rulerTextActive }}>
                      {h} kat
                    </span>
                  </div>
                ))}
              </div>
            </div>
          )}

          {step === 1 && (
            <div className="space-y-4">
              <h3 className="font-display text-base sm:text-lg font-semibold">
                2. Satır ve Sütunlarda Tekrar Olmaz
              </h3>
              <p className="text-sm leading-relaxed" style={{ color: theme.studioTextMuted }}>
                Sudoku’daki gibi her satırda ve her sütunda 1–N arasındaki tüm bina yükseklikleri
                tam olarak bir kez bulunmalıdır. Ancak 3×3 alt kutular yoktur.
              </p>
              <div
                className="grid grid-cols-4 gap-2 p-3 rounded-xl max-w-[260px] mx-auto"
                style={{ backgroundColor: theme.cavityBg }}
              >
                {[
                  [1, 2, 3, 4],
                  [2, 3, 4, 1],
                  [3, 4, 1, 2],
                  [4, 1, 2, 3],
                ].map((row, r) =>
                  row.map((v, c) => (
                    <div
                      key={`${r}-${c}`}
                      className="flex items-center justify-center aspect-square rounded-lg font-mono-num text-base font-bold"
                      style={{
                        backgroundColor: theme.socketBg,
                        color: theme.rulerTextActive,
                        border: `1px solid ${theme.socketBorder}`,
                      }}
                    >
                      {v}
                    </div>
                  ))
                )}
              </div>
            </div>
          )}

          {step === 2 && (
            <div className="space-y-4">
              <h3 className="font-display text-base sm:text-lg font-semibold">
                3. Kenar İpuçlarının Anlamı
              </h3>
              <p className="text-sm leading-relaxed" style={{ color: theme.studioTextMuted }}>
                Tahtanın üst, alt, sol ve sağ kenarındaki sayılar, o yönden bakıldığında kaç tane
                binanın görülebildiğini belirtir.
              </p>
              <div className="grid sm:grid-cols-2 gap-3">
                <div
                  className="p-3.5 rounded-xl"
                  style={{ backgroundColor: theme.panelWell, border: `1px solid ${theme.panelBorder}` }}
                >
                  <div className="font-mono-num text-lg font-bold" style={{ color: theme.semantic.primary }}>
                    İpucu = 1
                  </div>
                  <p className="mt-1 text-xs leading-relaxed" style={{ color: theme.studioTextMuted }}>
                    Yalnızca en yüksek bina görünür. O yöndeki <strong>ilk hücre mutlaka N</strong>{' '}
                    (ör. 4×4’te 4) olmalıdır.
                  </p>
                </div>
                <div
                  className="p-3.5 rounded-xl"
                  style={{ backgroundColor: theme.panelWell, border: `1px solid ${theme.panelBorder}` }}
                >
                  <div className="font-mono-num text-lg font-bold" style={{ color: theme.semantic.successIcon }}>
                    İpucu = N
                  </div>
                  <p className="mt-1 text-xs leading-relaxed" style={{ color: theme.studioTextMuted }}>
                    Tüm binalar görünür. Binalar o yönden küçükten büyüğe (<strong>1–2–3–4</strong>)
                    dizilmelidir.
                  </p>
                </div>
              </div>
              <p className="text-xs leading-relaxed" style={{ color: theme.studioTextMuted }}>
                Not: Bazı kenar ipuçları (<strong>–</strong>) bilinçli olarak boş bırakılabilir; ancak
                bulmacanın her zaman tek bir geçerli çözümü vardır.
              </p>
            </div>
          )}

          {step === 3 && (
            <div className="space-y-4">
              <h3 className="font-display text-base sm:text-lg font-semibold">
                4. Büyük Binalar Küçükleri Gizler
              </h3>
              <p className="text-sm leading-relaxed" style={{ color: theme.studioTextMuted }}>
                Bakış yönünü değiştirerek aynı dizilimde hangi binaların göründüğünü ve hangilerinin
                arkada kaldığını dene.
              </p>

              <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="flex items-center gap-1 p-1 rounded-lg" style={{ backgroundColor: theme.panelWell }}>
                  <button
                    type="button"
                    onClick={() => setDemoDir('left')}
                    className="px-3 py-1 rounded-md text-xs font-semibold"
                    style={{
                      backgroundColor: demoDir === 'left' ? theme.panelSurface : 'transparent',
                      color: theme.studioTextPrimary,
                    }}
                  >
                    Soldan Bak →
                  </button>
                  <button
                    type="button"
                    onClick={() => setDemoDir('right')}
                    className="px-3 py-1 rounded-md text-xs font-semibold"
                    style={{
                      backgroundColor: demoDir === 'right' ? theme.panelSurface : 'transparent',
                      color: theme.studioTextPrimary,
                    }}
                  >
                    ← Sağdan Bak
                  </button>
                </div>
                <button
                  type="button"
                  onClick={() => setDemoPresetIdx((i) => (i + 1) % DEMO_ROW_PRESETS.length)}
                  className="px-3 py-1.5 rounded-lg text-xs font-semibold"
                  style={{
                    backgroundColor: theme.panelSurface,
                    border: `1px solid ${theme.panelBorder}`,
                  }}
                >
                  Örneği Değiştir
                </button>
              </div>

              <div
                className="grid grid-cols-4 gap-2 p-4 rounded-xl"
                style={{ backgroundColor: theme.cavityBg }}
              >
                {demoRow.map((h, idx) => {
                  const isVis = visMaskOriginal[idx];
                  return (
                    <div
                      key={`${demoPresetIdx}-${idx}`}
                      className="flex flex-col items-center gap-1 p-2 rounded-lg"
                      style={{
                        backgroundColor: theme.socketBg,
                        border: `1.5px solid ${isVis ? theme.sliderFrom : theme.socketBorder}`,
                      }}
                    >
                      <div className="w-14 h-14">
                        <SkyscraperSvg
                          height={h}
                          maxHeight={4}
                          paletteId={paletteId}
                          buildingStyle={buildingStyle}
                          seed={idx + 5}
                          dimmed={!isVis}
                          isLightBoard={isLightBoard}
                        />
                      </div>
                      <span
                        className="flex items-center gap-1 text-[11px] font-semibold"
                        style={{ color: isVis ? theme.rulerTextActive : theme.rulerTextOutside }}
                      >
                        {isVis ? <Eye className="w-3 h-3" /> : <EyeOff className="w-3 h-3" />}
                        {isVis ? 'Görünür' : 'Gizli'}
                      </span>
                    </div>
                  );
                })}
              </div>

              <div className="text-center text-sm font-mono-num font-semibold" style={{ color: theme.studioTextPrimary }}>
                {demoDir === 'left' ? 'Soldan' : 'Sağdan'} görünen bina sayısı: {visCount}
              </div>
            </div>
          )}

          {step === 4 && (
            <div className="space-y-4">
              <h3 className="font-display text-base sm:text-lg font-semibold">
                5. Hızlı Deneme: Kaç Bina Görünür?
              </h3>
              <p className="text-sm leading-relaxed" style={{ color: theme.studioTextMuted }}>
                Aşağıdaki satıra <strong>soldan sağa</strong> bakıldığında kaç bina görünür?
              </p>

              <div
                className="grid grid-cols-4 gap-2 p-4 rounded-xl"
                style={{ backgroundColor: theme.cavityBg }}
              >
                {quizRow.map((h, i) => (
                  <div key={i} className="flex flex-col items-center">
                    <div className="w-14 h-14 sm:w-16 sm:h-16">
                      <SkyscraperSvg
                        height={h}
                        maxHeight={4}
                        paletteId={paletteId}
                        buildingStyle={buildingStyle}
                        seed={i + 20}
                        isLightBoard={isLightBoard}
                      />
                    </div>
                  </div>
                ))}
              </div>

              <div className="grid grid-cols-4 gap-2">
                {[1, 2, 3, 4].map((opt) => {
                  const chosen = quizAnswer === opt;
                  const isCorrect = opt === quizCorrect;
                  return (
                    <button
                      key={opt}
                      type="button"
                      onClick={() => setQuizAnswer(opt)}
                      className="py-2.5 rounded-xl font-mono-num text-base font-bold transition-transform active:scale-95"
                      style={{
                        backgroundColor: chosen
                          ? isCorrect
                            ? theme.semantic.successBg
                            : theme.semantic.warnBg
                          : theme.panelSurface,
                        color: chosen
                          ? isCorrect
                            ? theme.semantic.successText
                            : theme.semantic.warnText
                          : theme.studioTextPrimary,
                        border: `1.5px solid ${
                          chosen
                            ? isCorrect
                              ? theme.semantic.successBorder
                              : theme.semantic.warnBorder
                            : theme.panelBorder
                        }`,
                      }}
                    >
                      {opt}
                    </button>
                  );
                })}
              </div>

              {quizAnswer !== null && (
                <div
                  className="flex items-start gap-2 p-3 rounded-xl text-xs leading-relaxed"
                  style={{
                    backgroundColor:
                      quizAnswer === quizCorrect ? theme.semantic.successBg : theme.semantic.warnBg,
                    color:
                      quizAnswer === quizCorrect ? theme.semantic.successText : theme.semantic.warnText,
                  }}
                >
                  <CheckCircle2 className="w-4 h-4 shrink-0 mt-0.5" />
                  <span>
                    {quizAnswer === quizCorrect
                      ? 'Doğru! 2 görünür, 1 arkasında kalır, 4 görünür, 3 ise 4’ün arkasında kalır. Toplam 2 bina görünür.'
                      : 'Tekrar bak: 2 görünür, 1 gizlenir, 4 görünür ve 3 gizlenir. Doğru cevap 2.'}
                  </span>
                </div>
              )}
            </div>
          )}

          {step === 5 && (
            <div className="space-y-4">
              <h3 className="font-display text-base sm:text-lg font-semibold">
                6. Adım Adım Çözüm Yaklaşımı
              </h3>
              <p className="text-sm leading-relaxed" style={{ color: theme.studioTextMuted }}>
                {TUTORIAL_GUIDED_STEPS[guidedIdx].caption}
              </p>

              <div
                className="p-3 rounded-xl max-w-[310px] mx-auto"
                style={{ backgroundColor: theme.cavityBg }}
              >
                <div className="grid grid-cols-[18px_repeat(4,1fr)_18px] gap-1.5 items-center mb-1">
                  <span />
                  {TUTORIAL_GUIDED_CLUES.top.map((clue, c) => (
                    <span
                      key={`tt-${c}`}
                      className="text-center font-mono-num text-[11px] font-bold"
                      style={{ color: theme.rulerTextActive }}
                    >
                      {clue}
                    </span>
                  ))}
                  <span />
                </div>
                <div className="grid grid-cols-[18px_1fr_18px] gap-1.5 items-center">
                  <div className="grid grid-rows-4 h-full items-center">
                    {TUTORIAL_GUIDED_CLUES.left.map((clue, r) => (
                      <span
                        key={`tl-${r}`}
                        className="text-center font-mono-num text-[11px] font-bold"
                        style={{ color: theme.rulerTextActive }}
                      >
                        {clue}
                      </span>
                    ))}
                  </div>
                  <div className="grid grid-cols-4 gap-1.5">
                    {TUTORIAL_GUIDED_STEPS[guidedIdx].grid.map((row, r) =>
                      row.map((val, c) => (
                        <div
                          key={`${r}-${c}`}
                          className="flex items-center justify-center aspect-square rounded-lg p-1"
                          style={{
                            backgroundColor: theme.socketBg,
                            border: `1px solid ${theme.socketBorder}`,
                          }}
                        >
                          {val > 0 ? (
                            <SkyscraperSvg
                              height={val}
                              maxHeight={4}
                              paletteId={paletteId}
                              buildingStyle={buildingStyle}
                              seed={r * 5 + c}
                              isLightBoard={isLightBoard}
                            />
                          ) : (
                            <span className="text-xs opacity-30" style={{ color: theme.rulerTextInside }}>
                              ·
                            </span>
                          )}
                        </div>
                      ))
                    )}
                  </div>
                  <div className="grid grid-rows-4 h-full items-center">
                    {TUTORIAL_GUIDED_CLUES.right.map((clue, r) => (
                      <span
                        key={`tr-${r}`}
                        className="text-center font-mono-num text-[11px] font-bold"
                        style={{ color: theme.rulerTextActive }}
                      >
                        {clue}
                      </span>
                    ))}
                  </div>
                </div>
                <div className="grid grid-cols-[18px_repeat(4,1fr)_18px] gap-1.5 items-center mt-1">
                  <span />
                  {TUTORIAL_GUIDED_CLUES.bottom.map((clue, c) => (
                    <span
                      key={`tb-${c}`}
                      className="text-center font-mono-num text-[11px] font-bold"
                      style={{ color: theme.rulerTextActive }}
                    >
                      {clue}
                    </span>
                  ))}
                  <span />
                </div>
              </div>

              <div className="flex justify-center gap-2">
                {TUTORIAL_GUIDED_STEPS.map((_, idx) => (
                  <button
                    key={idx}
                    type="button"
                    onClick={() => setGuidedIdx(idx)}
                    className="px-3 py-1 rounded-lg text-xs font-semibold"
                    style={{
                      backgroundColor:
                        guidedIdx === idx ? theme.semantic.primary : theme.panelWell,
                      color:
                        guidedIdx === idx ? theme.semantic.primaryText : theme.studioTextMuted,
                    }}
                  >
                    Adım {idx + 1}
                  </button>
                ))}
              </div>
            </div>
          )}
        </div>

        {/* Alt gezinme */}
        <div
          className="flex items-center justify-between px-5 py-3.5"
          style={{ borderTop: `1px solid ${theme.panelBorder}` }}
        >
          <button
            type="button"
            disabled={step === 0}
            onClick={() => setStep((s) => Math.max(0, s - 1))}
            className="flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-xs font-semibold disabled:opacity-40"
            style={{
              backgroundColor: theme.panelSurface,
              border: `1px solid ${theme.panelBorder}`,
            }}
          >
            <ArrowLeft className="w-3.5 h-3.5" />
            <span>Önceki</span>
          </button>

          {step < TOTAL_STEPS - 1 ? (
            <button
              type="button"
              onClick={() => setStep((s) => Math.min(TOTAL_STEPS - 1, s + 1))}
              className="flex items-center gap-1.5 px-4 py-2 rounded-xl text-xs font-semibold"
              style={{
                backgroundColor: theme.semantic.primary,
                color: theme.semantic.primaryText,
              }}
            >
              <span>Sonraki</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </button>
          ) : (
            <button
              type="button"
              onClick={isPlayingContext ? onClose : onStartPlaying}
              className="flex items-center gap-1.5 px-4 py-2 rounded-xl text-xs font-semibold"
              style={{
                backgroundColor: theme.semantic.primary,
                color: theme.semantic.primaryText,
              }}
            >
              <span>{isPlayingContext ? 'Oyuna Dön' : '4×4 ile Başla'}</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </button>
          )}
        </div>
      </div>
    </div>
  );
};
