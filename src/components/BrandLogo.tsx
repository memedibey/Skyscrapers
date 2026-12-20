import React from 'react';
import type { MaterialPaletteDef, StudioThemeTokens } from '../core/themes';

interface BrandLogoProps {
  theme: StudioThemeTokens;
  palette: MaterialPaletteDef;
  className?: string;
}

/**
 * Gökdelenler ortak marka ve oyun simgesi.
 * Ana sayfa, oyun içi başlık ve sekme ikonu aynı mimari silueti paylaşır.
 */
export const BrandLogo: React.FC<BrandLogoProps> = ({
  theme,
  palette,
  className = 'w-9 h-9',
}) => (
  <svg
    viewBox="0 0 64 64"
    className={`shrink-0 ${className}`}
    aria-hidden="true"
  >
    <rect
      x="2"
      y="2"
      width="60"
      height="60"
      rx="15"
      fill={theme.chassisVia}
      stroke={theme.chassisBorder}
      strokeWidth="2"
    />
    <rect x="12" y="34" width="9" height="18" rx="1.5" fill={palette.swatchB} />
    <rect x="23" y="20" width="10" height="32" rx="1.5" fill={theme.sliderFrom} />
    <rect x="35" y="12" width="11" height="40" rx="1.5" fill={palette.swatchA} />
    <rect
      x="48"
      y="27"
      width="8"
      height="25"
      rx="1.5"
      fill={theme.rulerTextInside}
      opacity="0.9"
    />
    <line
      x1="10"
      y1="53"
      x2="56"
      y2="53"
      stroke={theme.chassisBorder}
      strokeWidth="2"
      strokeLinecap="round"
    />
  </svg>
);
