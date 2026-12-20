import React, { useState } from 'react';
import { Volume2, VolumeX, X } from 'lucide-react';
import { SOUND_PROFILE_LABELS, SOUND_PROFILE_ORDER } from '../core/audio';
import {
  BUILDING_STYLE_ORDER,
  BUILDING_STYLES,
  type BuildingStyleId,
  MATERIAL_PALETTE_ORDER,
  MATERIAL_PALETTES,
  type MaterialPaletteId,
  type SoundProfileId,
  STUDIO_THEME_ORDER,
  STUDIO_THEMES,
  type StudioThemeId,
  type StudioThemeTokens,
} from '../core/themes';
import type { PlayerPreferences } from '../game/types';

interface SettingsDrawerProps {
  theme: StudioThemeTokens;
  preferences: PlayerPreferences;
  onUpdatePrefs: (patch: Partial<PlayerPreferences>) => void;
  onSelectPaletteWithHarmony: (paletteId: MaterialPaletteId) => void;
  onPreviewSound: (profile: SoundProfileId) => void;
  onResetProgress: () => void;
  onClose: () => void;
}

export const SettingsDrawer: React.FC<SettingsDrawerProps> = ({
  theme,
  preferences,
  onUpdatePrefs,
  onSelectPaletteWithHarmony,
  onPreviewSound,
  onResetProgress,
  onClose,
}) => {
  const [confirmReset, setConfirmReset] = useState(false);

  return (
    <div
      className="fixed inset-0 z-50 flex justify-end"
      style={{ backgroundColor: 'rgba(10, 8, 6, 0.55)' }}
      role="dialog"
      aria-modal="true"
      aria-label="Tema ve Ayarlar"
    >
      <div
        className="w-full max-w-sm h-full flex flex-col overflow-hidden"
        style={{
          backgroundColor: theme.panelBg,
          color: theme.studioTextPrimary,
          borderLeft: `1px solid ${theme.panelBorder}`,
          boxShadow: '-18px 0 48px rgba(0,0,0,0.35)',
        }}
      >
        <div
          className="flex items-center justify-between px-5 py-4"
          style={{ borderBottom: `1px solid ${theme.panelBorder}` }}
        >
          <h2 className="font-display text-lg font-bold">Tema ve Atölye Ayarları</h2>
          <button
            type="button"
            onClick={onClose}
            aria-label="Ayarları kapat"
            className="flex items-center justify-center w-9 h-9 rounded-lg"
            style={{ backgroundColor: theme.panelWell }}
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="flex-1 overflow-x-hidden overflow-y-auto studio-scroll p-5 space-y-6">
          {/* Mimari Bina Stili (4 farklı dünya mimarisi) */}
          <section className="space-y-2.5">
            <div>
              <h3 className="text-sm font-semibold">
                Bina Mimarisi ({BUILDING_STYLE_ORDER.length})
              </h3>
              <p className="text-xs mt-0.5" style={{ color: theme.studioTextMuted }}>
                Tüm tahta, raf ve örnek şehir seçtiğiniz mimari stile dönüşür.
              </p>
            </div>
            <div className="grid grid-cols-2 gap-2">
              {BUILDING_STYLE_ORDER.map((sid: BuildingStyleId) => {
                const st = BUILDING_STYLES[sid];
                const active = (preferences.buildingStyle ?? 'classic') === sid;
                return (
                  <button
                    key={sid}
                    type="button"
                    onClick={() => onUpdatePrefs({ buildingStyle: sid })}
                    className="flex flex-col items-start gap-0.5 p-2.5 rounded-xl text-left transition-transform active:scale-95"
                    style={{
                      backgroundColor: active ? theme.semantic.hintBg : theme.panelSurface,
                      border: `1.5px solid ${active ? theme.semantic.hintBorder : theme.panelBorder}`,
                    }}
                  >
                    <span className="text-xs font-bold">{st.label}</span>
                    <span className="text-[11px]" style={{ color: theme.studioTextMuted }}>
                      {st.city}
                    </span>
                  </button>
                );
              })}
            </div>
          </section>

          {/* Malzeme Koleksiyonu (Uyum matrisiyle tema + ses birlikte değişir) */}
          <section className="space-y-2.5">
            <div>
              <h3 className="text-sm font-semibold">Malzeme Koleksiyonu</h3>
              <p className="text-xs mt-0.5" style={{ color: theme.studioTextMuted }}>
                Seçtiğiniz malzeme uyumlu stüdyo teması ve ses profilini otomatik ayarlar.
              </p>
            </div>
            <div className="grid grid-cols-2 gap-2">
              {MATERIAL_PALETTE_ORDER.map((pid) => {
                const pal = MATERIAL_PALETTES[pid];
                const active = preferences.materialPalette === pid;
                return (
                  <button
                    key={pid}
                    type="button"
                    onClick={() => onSelectPaletteWithHarmony(pid)}
                    className="flex items-center gap-2.5 p-2 rounded-xl text-left transition-transform active:scale-95"
                    style={{
                      backgroundColor: active ? theme.semantic.hintBg : theme.panelSurface,
                      border: `1.5px solid ${active ? theme.semantic.hintBorder : theme.panelBorder}`,
                    }}
                  >
                    <span className="flex shrink-0 -space-x-1.5" aria-hidden="true">
                      <span
                        className="w-4 h-4 rounded-full border border-black/20"
                        style={{ backgroundColor: pal.swatchA }}
                      />
                      <span
                        className="w-4 h-4 rounded-full border border-black/20"
                        style={{ backgroundColor: pal.swatchB }}
                      />
                    </span>
                    <span className="text-xs font-semibold truncate">{pal.label}</span>
                  </button>
                );
              })}
            </div>
          </section>

          {/* 11 Stüdyo Teması */}
          <section className="space-y-2.5">
            <h3 className="text-sm font-semibold">Stüdyo Teması (11)</h3>
            <div className="grid grid-cols-2 gap-2">
              {STUDIO_THEME_ORDER.map((tid: StudioThemeId) => {
                const t = STUDIO_THEMES[tid];
                const active = preferences.studioTheme === tid;
                return (
                  <button
                    key={tid}
                    type="button"
                    onClick={() => onUpdatePrefs({ studioTheme: tid })}
                    className="flex items-center gap-2.5 p-2 rounded-xl text-left"
                    style={{
                      backgroundColor: active ? theme.panelSurface : theme.panelWell,
                      border: `1.5px solid ${active ? theme.semantic.primary : theme.panelBorder}`,
                    }}
                  >
                    <span
                      className="w-5 h-5 rounded-md shrink-0 border border-black/20 flex items-center justify-center"
                      style={{ backgroundColor: t.swatchHex }}
                    >
                      <span
                        className="w-2 h-2 rounded-full"
                        style={{ backgroundColor: t.swatchAccent }}
                      />
                    </span>
                    <span className="text-xs font-semibold truncate">{t.label}</span>
                  </button>
                );
              })}
            </div>
          </section>

          {/* Ses Profili ve Seviyesi */}
          <section className="space-y-3">
            <div className="flex items-center justify-between">
              <h3 className="text-sm font-semibold">Ses Profili</h3>
              <button
                type="button"
                onClick={() => onUpdatePrefs({ soundMuted: !preferences.soundMuted })}
                className="flex items-center gap-1.5 px-2.5 py-1 rounded-lg text-xs font-semibold"
                style={{
                  backgroundColor: theme.panelWell,
                  color: preferences.soundMuted ? theme.semantic.warnText : theme.studioTextPrimary,
                }}
              >
                {preferences.soundMuted ? <VolumeX className="w-3.5 h-3.5" /> : <Volume2 className="w-3.5 h-3.5" />}
                <span>{preferences.soundMuted ? 'Sessiz' : 'Açık'}</span>
              </button>
            </div>

            <div className="grid grid-cols-3 gap-1.5">
              {SOUND_PROFILE_ORDER.map((sp) => {
                const active = preferences.soundProfile === sp;
                return (
                  <button
                    key={sp}
                    type="button"
                    onClick={() => {
                      onUpdatePrefs({ soundProfile: sp });
                      onPreviewSound(sp);
                    }}
                    className="py-2 rounded-lg text-xs font-semibold transition-colors"
                    style={{
                      backgroundColor: active ? theme.semantic.primary : theme.panelSurface,
                      color: active ? theme.semantic.primaryText : theme.studioTextPrimary,
                      border: `1px solid ${active ? theme.semantic.primary : theme.panelBorder}`,
                    }}
                  >
                    {SOUND_PROFILE_LABELS[sp]}
                  </button>
                );
              })}
            </div>

            <label className="block space-y-1">
              <div className="flex justify-between text-xs" style={{ color: theme.studioTextMuted }}>
                <span>Ses Seviyesi</span>
                <span className="font-mono-num">{Math.round(preferences.soundVolume * 100)}%</span>
              </div>
              <input
                type="range"
                min={0}
                max={100}
                value={Math.round(preferences.soundVolume * 100)}
                onChange={(e) =>
                  onUpdatePrefs({ soundVolume: Number(e.target.value) / 100, soundMuted: false })
                }
                className="w-full accent-amber-600"
              />
            </label>
          </section>

          {/* Oynanış Tercihleri */}
          <section className="space-y-2.5">
            <h3 className="text-sm font-semibold">Oynanış Seçenekleri</h3>
            <label className="flex items-center justify-between py-1.5 text-sm cursor-pointer">
              <span>Satır ve sütun bakış çizgisi</span>
              <input
                type="checkbox"
                checked={preferences.showSightlines}
                onChange={(e) => onUpdatePrefs({ showSightlines: e.target.checked })}
                className="w-4 h-4 accent-amber-600"
              />
            </label>
            <label className="flex items-center justify-between py-1.5 text-sm cursor-pointer">
              <span>Bina konunca çelişen notları temizle</span>
              <input
                type="checkbox"
                checked={preferences.autoClearNotes}
                onChange={(e) => onUpdatePrefs({ autoClearNotes: e.target.checked })}
                className="w-4 h-4 accent-amber-600"
              />
            </label>
            <label className="flex items-center justify-between py-1.5 text-sm cursor-pointer">
              <span>Binalarda kat numarası göster</span>
              <input
                type="checkbox"
                checked={preferences.showBuildingNumbers}
                onChange={(e) => onUpdatePrefs({ showBuildingNumbers: e.target.checked })}
                className="w-4 h-4 accent-amber-600"
              />
            </label>
          </section>

          {/* İlerleme sıfırlama (tercihler korunur) */}
          <section className="pt-4 space-y-2" style={{ borderTop: `1px solid ${theme.panelBorder}` }}>
            {!confirmReset ? (
              <button
                type="button"
                onClick={() => setConfirmReset(true)}
                className="w-full py-2.5 rounded-xl text-xs font-semibold"
                style={{
                  backgroundColor: theme.panelWell,
                  color: theme.semantic.warnText,
                  border: `1px solid ${theme.semantic.warnBorder}`,
                }}
              >
                İlerlemeyi Sıfırla (Tema ve Ses Korunur)
              </button>
            ) : (
              <div className="space-y-2">
                <p className="text-xs leading-relaxed" style={{ color: theme.studioTextMuted }}>
                  Tamamlanan rekorlar ve kayıtlı oyun silinir. Tema, malzeme ve ses ayarlarınız
                  korunur. Emin misiniz?
                </p>
                <div className="grid grid-cols-2 gap-2">
                  <button
                    type="button"
                    onClick={() => setConfirmReset(false)}
                    className="py-2 rounded-xl text-xs font-semibold"
                    style={{ backgroundColor: theme.panelSurface, border: `1px solid ${theme.panelBorder}` }}
                  >
                    Vazgeç
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      onResetProgress();
                      setConfirmReset(false);
                    }}
                    className="py-2 rounded-xl text-xs font-semibold"
                    style={{
                      backgroundColor: theme.semantic.primary,
                      color: theme.semantic.primaryText,
                    }}
                  >
                    Evet, Sıfırla
                  </button>
                </div>
              </div>
            )}
          </section>
        </div>
      </div>
    </div>
  );
};
