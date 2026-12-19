export type StudioThemeId =
  | 'birch'
  | 'walnut'
  | 'olive'
  | 'pomegranate'
  | 'cedar'
  | 'carrara'
  | 'night'
  | 'obsidian'
  | 'velvet'
  | 'sapphire'
  | 'slate';

export type MaterialPaletteId =
  | 'natural'
  | 'classic'
  | 'marble'
  | 'iznik'
  | 'sunset'
  | 'magma'
  | 'stained'
  | 'metallic'
  | 'pastel'
  | 'marshmallow';

export type SoundProfileId = 'wood' | 'marble' | 'wind' | 'crystal' | 'bamboo' | 'brass';

export type WeightTier = 'light' | 'medium' | 'dark';

export interface StudioThemeTokens {
  id: StudioThemeId;
  label: string;
  isDark: boolean;
  studioBg: string;
  studioRadial: string;
  studioTextPrimary: string;
  studioTextMuted: string;
  panelBg: string;
  panelSurface: string;
  panelWell: string;
  panelBorder: string;
  chassisFrom: string;
  chassisVia: string;
  chassisTo: string;
  chassisBorder: string;
  cavityBg: string;
  cavityBorder: string;
  socketBg: string;
  socketHoverBg: string;
  socketBorder: string;
  inactiveSocketBg: string;
  inactiveSocketBorder: string;
  sliderFrom: string;
  sliderVia: string;
  sliderTo: string;
  rulerTextActive: string;
  rulerTextInside: string;
  rulerTextOutside: string;
  grainStroke: string;
  swatchHex: string;
  swatchAccent: string;
  semantic: {
    primary: string;
    primaryHover: string;
    primaryTint: string;
    primaryText: string;
    hintBg: string;
    hintBorder: string;
    hintText: string;
    warnBg: string;
    warnBorder: string;
    warnText: string;
    warnIcon: string;
    successBg: string;
    successBorder: string;
    successText: string;
    successIcon: string;
  };
  acoustic: {
    pitch: number;
    decay: number;
    knock: number;
  };
}

const LIGHT_SEMANTIC = {
  primary: '#D94E28',
  primaryHover: '#C2421F',
  primaryTint: '#FFF4F0',
  primaryText: '#FFFFFF',
  hintBg: '#FFF8E6',
  hintBorder: 'rgba(200, 162, 82, 0.45)',
  hintText: '#7C5911',
  warnBg: '#FFF7E6',
  warnBorder: 'rgba(217, 130, 24, 0.35)',
  warnText: '#9A5B0B',
  warnIcon: '#D98218',
  successBg: '#EAF5EE',
  successBorder: 'rgba(56, 133, 96, 0.35)',
  successText: '#23583E',
  successIcon: '#388560',
};

const DARK_SEMANTIC = {
  primary: '#E66541',
  primaryHover: '#D45633',
  primaryTint: '#3A221B',
  primaryText: '#FFFFFF',
  hintBg: '#352A17',
  hintBorder: 'rgba(229, 189, 96, 0.35)',
  hintText: '#F4D584',
  warnBg: '#332410',
  warnBorder: 'rgba(240, 186, 89, 0.35)',
  warnText: '#F0BA59',
  warnIcon: '#F0BA59',
  successBg: '#1B2B22',
  successBorder: 'rgba(102, 199, 148, 0.32)',
  successText: '#7EE0AD',
  successIcon: '#66C794',
};

export const STUDIO_THEME_ORDER: StudioThemeId[] = [
  'birch',
  'walnut',
  'olive',
  'pomegranate',
  'cedar',
  'carrara',
  'night',
  'obsidian',
  'velvet',
  'sapphire',
  'slate',
];

export const STUDIO_THEMES: Record<StudioThemeId, StudioThemeTokens> = {
  birch: {
    id: 'birch',
    label: 'İskandinav Huş',
    isDark: false,
    studioBg: '#FBF7EE',
    studioRadial:
      'radial-gradient(ellipse 84% 64% at 50% -10%, rgba(255,232,175,0.42), transparent 68%), radial-gradient(ellipse 58% 48% at 88% 92%, rgba(212,162,88,0.16), transparent 64%)',
    studioTextPrimary: '#1E1A14',
    studioTextMuted: '#6E604D',
    panelBg: '#FFFDF9',
    panelSurface: '#FFFFFF',
    panelWell: '#F3EAD8',
    panelBorder: 'rgba(66,48,22,0.12)',
    chassisFrom: '#EBD6AE',
    chassisVia: '#D7B989',
    chassisTo: '#BC9A65',
    chassisBorder: '#F5E7CC',
    cavityBg: '#E7DEC8',
    cavityBorder: '#C7B692',
    socketBg: '#FAF6EC',
    socketHoverBg: '#F2E7CE',
    socketBorder: '#D8C9AB',
    inactiveSocketBg: '#EFE7D4',
    inactiveSocketBorder: '#D2C2A2',
    sliderFrom: '#E8C27C',
    sliderVia: '#B88438',
    sliderTo: '#80571C',
    rulerTextActive: '#6B4410',
    rulerTextInside: '#6B563A',
    rulerTextOutside: '#8A7354',
    grainStroke: 'rgba(110,74,32,0.08)',
    swatchHex: '#E5CFA8',
    swatchAccent: '#C28A42',
    semantic: LIGHT_SEMANTIC,
    acoustic: { pitch: 1.13, decay: 0.94, knock: 1.1 },
  },
  walnut: {
    id: 'walnut',
    label: 'Ceviz',
    isDark: false,
    studioBg: '#F4EFE6',
    studioRadial:
      'radial-gradient(ellipse 84% 64% at 50% -8%, rgba(242,208,132,0.30), transparent 66%), radial-gradient(ellipse 58% 48% at 14% 96%, rgba(158,122,84,0.12), transparent 65%)',
    studioTextPrimary: '#1E1915',
    studioTextMuted: '#6A5F54',
    panelBg: '#FCFAF6',
    panelSurface: '#FFFFFF',
    panelWell: '#F1EAE0',
    panelBorder: 'rgba(48,34,20,0.11)',
    chassisFrom: '#C2A17B',
    chassisVia: '#A4825D',
    chassisTo: '#856442',
    chassisBorder: '#D6BC9B',
    cavityBg: '#E6DDD0',
    cavityBorder: '#C0B09B',
    socketBg: '#F7F3EC',
    socketHoverBg: '#EFE4D0',
    socketBorder: '#D4C6B2',
    inactiveSocketBg: '#ECE3D6',
    inactiveSocketBorder: '#CBBBA4',
    sliderFrom: '#E7C877',
    sliderVia: '#B88D36',
    sliderTo: '#84601B',
    rulerTextActive: '#6F4A12',
    rulerTextInside: '#685644',
    rulerTextOutside: '#8A7765',
    grainStroke: 'rgba(66,40,18,0.09)',
    swatchHex: '#A88660',
    swatchAccent: '#E0BA62',
    semantic: LIGHT_SEMANTIC,
    acoustic: { pitch: 0.94, decay: 1.1, knock: 0.92 },
  },
  olive: {
    id: 'olive',
    label: 'Zeytin & Adaçayı',
    isDark: false,
    studioBg: '#EBF0E6',
    studioRadial:
      'radial-gradient(ellipse 82% 60% at 48% -10%, rgba(132,174,116,0.32), transparent 66%), radial-gradient(ellipse 56% 46% at 86% 94%, rgba(84,126,96,0.16), transparent 65%)',
    studioTextPrimary: '#162118',
    studioTextMuted: '#4B5E4E',
    panelBg: '#F6F9F3',
    panelSurface: '#FFFFFF',
    panelWell: '#E4EBE0',
    panelBorder: 'rgba(34,62,40,0.13)',
    chassisFrom: '#8DA07B',
    chassisVia: '#6D825D',
    chassisTo: '#506243',
    chassisBorder: '#AEC09C',
    cavityBg: '#D8E2D2',
    cavityBorder: '#A9B99F',
    socketBg: '#F2F6EE',
    socketHoverBg: '#E1EBDA',
    socketBorder: '#BDD0B3',
    inactiveSocketBg: '#E1E8DC',
    inactiveSocketBorder: '#B4C3AB',
    sliderFrom: '#86B86C',
    sliderVia: '#53823D',
    sliderTo: '#355926',
    rulerTextActive: '#2E5220',
    rulerTextInside: '#445940',
    rulerTextOutside: '#6A8064',
    grainStroke: 'rgba(32,52,24,0.08)',
    swatchHex: '#6E835E',
    swatchAccent: '#76A85E',
    semantic: LIGHT_SEMANTIC,
    acoustic: { pitch: 1.07, decay: 0.96, knock: 1.08 },
  },
  pomegranate: {
    id: 'pomegranate',
    label: 'Nar & Terracotta',
    isDark: false,
    studioBg: '#FBECE9',
    studioRadial:
      'radial-gradient(ellipse 82% 62% at 50% -10%, rgba(235,112,118,0.28), transparent 66%), radial-gradient(ellipse 58% 46% at 12% 94%, rgba(196,76,96,0.14), transparent 66%)',
    studioTextPrimary: '#291216',
    studioTextMuted: '#784D56',
    panelBg: '#FFF7F6',
    panelSurface: '#FFFFFF',
    panelWell: '#F7E1E0',
    panelBorder: 'rgba(110,28,44,0.13)',
    chassisFrom: '#CC6E74',
    chassisVia: '#AD4F58',
    chassisTo: '#883640',
    chassisBorder: '#E5969B',
    cavityBg: '#F3DCDA',
    cavityBorder: '#D4A8A8',
    socketBg: '#FDF3F2',
    socketHoverBg: '#F7DFDE',
    socketBorder: '#DFB6B6',
    inactiveSocketBg: '#F5E1E0',
    inactiveSocketBorder: '#D6ACAC',
    sliderFrom: '#F07C8D',
    sliderVia: '#C9445C',
    sliderTo: '#8C2538',
    rulerTextActive: '#821D31',
    rulerTextInside: '#7C434C',
    rulerTextOutside: '#A36A73',
    grainStroke: 'rgba(84,18,30,0.08)',
    swatchHex: '#AD4F58',
    swatchAccent: '#E05D72',
    semantic: LIGHT_SEMANTIC,
    acoustic: { pitch: 1.0, decay: 1.16, knock: 1.0 },
  },
  carrara: {
    id: 'carrara',
    label: 'Carrara & Buz',
    isDark: false,
    studioBg: '#EEF3F7',
    studioRadial:
      'radial-gradient(ellipse 84% 62% at 50% -10%, rgba(255,255,255,0.90), transparent 65%), radial-gradient(ellipse 56% 46% at 86% 92%, rgba(74,132,186,0.18), transparent 66%)',
    studioTextPrimary: '#131C26',
    studioTextMuted: '#4F6075',
    panelBg: '#F8FBFE',
    panelSurface: '#FFFFFF',
    panelWell: '#E4ECF3',
    panelBorder: 'rgba(24,52,82,0.12)',
    chassisFrom: '#CBD6E2',
    chassisVia: '#AEBCCB',
    chassisTo: '#8C9CAE',
    chassisBorder: '#E3ECF5',
    cavityBg: '#DCE4EC',
    cavityBorder: '#B2C0CE',
    socketBg: '#F3F7FA',
    socketHoverBg: '#E1EAF2',
    socketBorder: '#C0CDD9',
    inactiveSocketBg: '#E3EAF0',
    inactiveSocketBorder: '#B8C5D1',
    sliderFrom: '#6DA8E0',
    sliderVia: '#3874AE',
    sliderTo: '#1F4D7A',
    rulerTextActive: '#1E4C78',
    rulerTextInside: '#44586E',
    rulerTextOutside: '#6D8196',
    grainStroke: 'rgba(32,54,78,0.06)',
    swatchHex: '#BCCBD9',
    swatchAccent: '#3874AE',
    semantic: LIGHT_SEMANTIC,
    acoustic: { pitch: 1.11, decay: 1.04, knock: 1.05 },
  },
  cedar: {
    id: 'cedar',
    label: 'Amber Sedir',
    isDark: false,
    studioBg: '#FAF1E7',
    studioRadial:
      'radial-gradient(ellipse 82% 62% at 50% -10%, rgba(247,196,126,0.36), transparent 66%), radial-gradient(ellipse 56% 46% at 85% 94%, rgba(206,124,72,0.15), transparent 66%)',
    studioTextPrimary: '#241812',
    studioTextMuted: '#7B5A49',
    panelBg: '#FEF9F4',
    panelSurface: '#FFFFFF',
    panelWell: '#F4E8DD',
    panelBorder: 'rgba(104,50,23,0.12)',
    chassisFrom: '#D69464',
    chassisVia: '#B87648',
    chassisTo: '#94582F',
    chassisBorder: '#E7AF84',
    cavityBg: '#F0DFCE',
    cavityBorder: '#D4B69C',
    socketBg: '#FBF2E8',
    socketHoverBg: '#F5E4D0',
    socketBorder: '#DABEA4',
    inactiveSocketBg: '#F3E6D8',
    inactiveSocketBorder: '#D2B59B',
    sliderFrom: '#F7CC8B',
    sliderVia: '#CE8945',
    sliderTo: '#945821',
    rulerTextActive: '#7B4212',
    rulerTextInside: '#7A5438',
    rulerTextOutside: '#9C7354',
    grainStroke: 'rgba(92,42,14,0.08)',
    swatchHex: '#CC8654',
    swatchAccent: '#F3B469',
    semantic: LIGHT_SEMANTIC,
    acoustic: { pitch: 1.09, decay: 1.02, knock: 1.05 },
  },
  night: {
    id: 'night',
    label: 'Gece',
    isDark: true,
    studioBg: '#151210',
    studioRadial:
      'radial-gradient(ellipse 75% 55% at 50% -6%, rgba(229,189,96,0.13), transparent 68%), radial-gradient(ellipse 55% 48% at 88% 96%, rgba(120,82,42,0.14), transparent 64%)',
    studioTextPrimary: '#F4EFE6',
    studioTextMuted: '#AFA599',
    panelBg: '#211C18',
    panelSurface: '#2A231E',
    panelWell: '#181411',
    panelBorder: 'rgba(244,239,230,0.12)',
    chassisFrom: '#312A24',
    chassisVia: '#221C18',
    chassisTo: '#15110E',
    chassisBorder: '#4E4137',
    cavityBg: '#0E0B09',
    cavityBorder: '#050302',
    socketBg: '#191410',
    socketHoverBg: '#241D17',
    socketBorder: '#2D241D',
    inactiveSocketBg: '#0B0807',
    inactiveSocketBorder: '#1E1712',
    sliderFrom: '#EAD085',
    sliderVia: '#B8903A',
    sliderTo: '#84621D',
    rulerTextActive: '#F3D27A',
    rulerTextInside: '#D4C3A8',
    rulerTextOutside: '#736556',
    grainStroke: 'rgba(235,200,150,0.06)',
    swatchHex: '#1F1B18',
    swatchAccent: '#E5BD60',
    semantic: DARK_SEMANTIC,
    acoustic: { pitch: 0.9, decay: 1.18, knock: 0.96 },
  },
  velvet: {
    id: 'velvet',
    label: 'Kadife',
    isDark: true,
    studioBg: '#0D211B',
    studioRadial:
      'radial-gradient(ellipse 76% 56% at 50% -6%, rgba(232,194,102,0.13), transparent 68%), radial-gradient(ellipse 58% 50% at 15% 95%, rgba(42,108,84,0.24), transparent 64%)',
    studioTextPrimary: '#F3EFE4',
    studioTextMuted: '#A7BEB3',
    panelBg: '#132B23',
    panelSurface: '#18372D',
    panelWell: '#0E201A',
    panelBorder: 'rgba(232,194,102,0.16)',
    chassisFrom: '#204538',
    chassisVia: '#153127',
    chassisTo: '#0D2019',
    chassisBorder: '#3B6D5B',
    cavityBg: '#081510',
    cavityBorder: '#040B08',
    socketBg: '#0F241C',
    socketHoverBg: '#173429',
    socketBorder: '#234B3C',
    inactiveSocketBg: '#07120E',
    inactiveSocketBorder: '#153025',
    sliderFrom: '#F0D589',
    sliderVia: '#C2973E',
    sliderTo: '#8B671E',
    rulerTextActive: '#F4D47E',
    rulerTextInside: '#C4D7CC',
    rulerTextOutside: '#5C7C6F',
    grainStroke: 'rgba(210,240,224,0.055)',
    swatchHex: '#133128',
    swatchAccent: '#E8C266',
    semantic: DARK_SEMANTIC,
    acoustic: { pitch: 0.96, decay: 1.2, knock: 0.92 },
  },
  slate: {
    id: 'slate',
    label: 'Arduvaz',
    isDark: true,
    studioBg: '#161B20',
    studioRadial:
      'radial-gradient(ellipse 76% 56% at 50% -6%, rgba(216,155,98,0.12), transparent 68%), radial-gradient(ellipse 58% 48% at 86% 96%, rgba(82,108,136,0.18), transparent 65%)',
    studioTextPrimary: '#EEF1F4',
    studioTextMuted: '#99A4B0',
    panelBg: '#1F262D',
    panelSurface: '#273038',
    panelWell: '#171D23',
    panelBorder: 'rgba(238,241,244,0.11)',
    chassisFrom: '#343E49',
    chassisVia: '#262E37',
    chassisTo: '#1A2027',
    chassisBorder: '#4E5B69',
    cavityBg: '#0F1317',
    cavityBorder: '#07090B',
    socketBg: '#1A2128',
    socketHoverBg: '#232C36',
    socketBorder: '#2E3945',
    inactiveSocketBg: '#0C1014',
    inactiveSocketBorder: '#1E252D',
    sliderFrom: '#EAB987',
    sliderVia: '#B87A45',
    sliderTo: '#844F24',
    rulerTextActive: '#F0B67D',
    rulerTextInside: '#C4CCD4',
    rulerTextOutside: '#63707D',
    grainStroke: 'rgba(195,212,230,0.055)',
    swatchHex: '#283038',
    swatchAccent: '#D89B62',
    semantic: DARK_SEMANTIC,
    acoustic: { pitch: 0.88, decay: 1.14, knock: 1.02 },
  },
  obsidian: {
    id: 'obsidian',
    label: 'Obsidyen & Kor',
    isDark: true,
    studioBg: '#09090D',
    studioRadial:
      'radial-gradient(ellipse 74% 52% at 50% -4%, rgba(255,91,31,0.14), transparent 66%), radial-gradient(ellipse 54% 44% at 86% 95%, rgba(168,48,20,0.16), transparent 65%)',
    studioTextPrimary: '#F5F1EE',
    studioTextMuted: '#A89E9B',
    panelBg: '#131318',
    panelSurface: '#1B1A20',
    panelWell: '#0D0D11',
    panelBorder: 'rgba(255,112,64,0.18)',
    chassisFrom: '#361A18',
    chassisVia: '#221010',
    chassisTo: '#120808',
    chassisBorder: '#6E2A1E',
    cavityBg: '#0A0506',
    cavityBorder: '#030101',
    socketBg: '#180B0C',
    socketHoverBg: '#261314',
    socketBorder: '#401D1A',
    inactiveSocketBg: '#070304',
    inactiveSocketBorder: '#241010',
    sliderFrom: '#FF9E5E',
    sliderVia: '#E64E1B',
    sliderTo: '#8F2407',
    rulerTextActive: '#FF8547',
    rulerTextInside: '#D4B6A9',
    rulerTextOutside: '#63524E',
    grainStroke: 'rgba(255,110,56,0.075)',
    swatchHex: '#1F0F10',
    swatchAccent: '#FF5B1F',
    semantic: DARK_SEMANTIC,
    acoustic: { pitch: 0.85, decay: 1.22, knock: 1.04 },
  },
  sapphire: {
    id: 'sapphire',
    label: 'Safir Katedral',
    isDark: true,
    studioBg: '#0E1526',
    studioRadial:
      'radial-gradient(ellipse 76% 56% at 50% -6%, rgba(125,179,242,0.15), transparent 68%), radial-gradient(ellipse 56% 48% at 14% 96%, rgba(201,164,76,0.12), transparent 64%)',
    studioTextPrimary: '#EEF2FA',
    studioTextMuted: '#9DB0CF',
    panelBg: '#152036',
    panelSurface: '#1C2B47',
    panelWell: '#10182B',
    panelBorder: 'rgba(138,178,240,0.16)',
    chassisFrom: '#223663',
    chassisVia: '#162547',
    chassisTo: '#0D1730',
    chassisBorder: '#43609B',
    cavityBg: '#080E1E',
    cavityBorder: '#040710',
    socketBg: '#101B36',
    socketHoverBg: '#18274A',
    socketBorder: '#243866',
    inactiveSocketBg: '#070C18',
    inactiveSocketBorder: '#152240',
    sliderFrom: '#F4DFA0',
    sliderVia: '#C9A44C',
    sliderTo: '#8C6D24',
    rulerTextActive: '#F4DFA0',
    rulerTextInside: '#BDCCE8',
    rulerTextOutside: '#5C7096',
    grainStroke: 'rgba(176,208,255,0.06)',
    swatchHex: '#182A52',
    swatchAccent: '#7DB3F2',
    semantic: DARK_SEMANTIC,
    acoustic: { pitch: 1.04, decay: 1.15, knock: 0.98 },
  },
};

export interface BuildingMaterialTone {
  fill: string;
  fillMid: string;
  highlight: string;
  edge: string;
  stroke: string;
  ink: string;
  windowLit: string;
  windowDark: string;
  weight: WeightTier;
}

export interface MaterialPaletteDef {
  id: MaterialPaletteId;
  label: string;
  swatchA: string;
  swatchB: string;
  pattern: MaterialPaletteId | 'wood';
  harmonyTheme: StudioThemeId;
  harmonySound: SoundProfileId;
  tones: [
    BuildingMaterialTone,
    BuildingMaterialTone,
    BuildingMaterialTone,
    BuildingMaterialTone,
    BuildingMaterialTone,
    BuildingMaterialTone,
  ];
}

function tone(
  fill: string,
  fillMid: string,
  highlight: string,
  edge: string,
  stroke: string,
  ink: string,
  weight: WeightTier,
  windowLit = 'rgba(255,248,225,0.72)',
  windowDark = 'rgba(24,18,12,0.34)'
): BuildingMaterialTone {
  return { fill, fillMid, highlight, edge, stroke, ink, weight, windowLit, windowDark };
}

export const MATERIAL_PALETTE_ORDER: MaterialPaletteId[] = [
  'natural',
  'classic',
  'marble',
  'iznik',
  'sunset',
  'magma',
  'stained',
  'metallic',
  'pastel',
  'marshmallow',
];

export const MATERIAL_PALETTES: Record<MaterialPaletteId, MaterialPaletteDef> = {
  natural: {
    id: 'natural',
    label: 'Masif Ahşap',
    swatchA: '#EAA944',
    swatchB: '#3A6B88',
    pattern: 'wood',
    harmonyTheme: 'walnut',
    harmonySound: 'wood',
    tones: [
      tone('#F7F1E6', '#EADFC9', '#FFFFFF', '#CCBC9F', '#9E8969', '#2C2115', 'light', '#FFFFFF', 'rgba(92,70,44,0.22)'),
      tone('#EBD18A', '#D7B562', '#F8E7B4', '#B08C3C', '#826421', '#2C2115', 'light', '#FFFBF0', 'rgba(84,60,26,0.24)'),
      tone('#EAA13F', '#CF8422', '#F7C272', '#9D5E10', '#6E4009', '#2B1B08', 'medium', '#FFF7E0', 'rgba(66,38,8,0.28)'),
      tone('#D66844', '#B64C2A', '#EA8F6E', '#853118', '#5B1E0D', '#FFF7F1', 'medium', '#FFE8C7', 'rgba(54,18,8,0.34)'),
      tone('#B63E34', '#942C24', '#D66D64', '#651B16', '#420F0B', '#FFF5F4', 'dark', '#FFE4C2', 'rgba(42,10,8,0.38)'),
      tone('#3D6B88', '#2A5068', '#6B99B6', '#1C394C', '#122533', '#F5FAFD', 'dark', '#E8F6FF', 'rgba(12,30,44,0.44)'),
    ],
  },
  classic: {
    id: 'classic',
    label: 'Klasik Renkli',
    swatchA: '#2D7FA3',
    swatchB: '#CA3D34',
    pattern: 'wood',
    harmonyTheme: 'night',
    harmonySound: 'brass',
    tones: [
      tone('#E6E9ED', '#CFD5DC', '#F8FAFC', '#9AA4B0', '#606975', '#1C2229', 'light', '#FFFFFF', 'rgba(40,50,64,0.24)'),
      tone('#78B0A0', '#5A9484', '#9FD1C2', '#3D6B5E', '#26473E', '#10241F', 'light', '#F4FFF9', 'rgba(18,46,38,0.28)'),
      tone('#E2B548', '#C99829', '#F5D276', '#916B14', '#63480A', '#291D05', 'medium', '#FFF8E0', 'rgba(66,46,8,0.32)'),
      tone('#3B8CB5', '#286E94', '#6AB2D4', '#1A4B69', '#103147', '#F4FBFF', 'medium', '#E4F5FF', 'rgba(10,32,48,0.38)'),
      tone('#CA473B', '#A83228', '#E3746A', '#731E17', '#4D110D', '#FFF5F3', 'dark', '#FFE4D6', 'rgba(44,8,6,0.42)'),
      tone('#485678', '#333F5C', '#7182AA', '#20293E', '#121826', '#F4F7FC', 'dark', '#F3D999', 'rgba(12,16,28,0.48)'),
    ],
  },
  marble: {
    id: 'marble',
    label: 'Doğal Mermer',
    swatchA: '#EFECE6',
    swatchB: '#1E5C54',
    pattern: 'marble',
    harmonyTheme: 'carrara',
    harmonySound: 'marble',
    tones: [
      tone('#F4F1EB', '#E4E0D8', '#FFFFFF', '#C6C0B4', '#8F897D', '#232426', 'light', '#FFFFFF', 'rgba(64,66,70,0.18)'),
      tone('#DCD7CE', '#C8C2B7', '#EFECE6', '#A19A8E', '#6B655B', '#212224', 'light', '#FFFDF8', 'rgba(56,56,60,0.22)'),
      tone('#B6C1BA', '#9BA9A0', '#D4DDD7', '#6E7D73', '#49544D', '#18201B', 'medium', '#F5FAF7', 'rgba(34,44,38,0.26)'),
      tone('#8BA09B', '#6D857F', '#B0C2BD', '#495D58', '#2F3F3B', '#F5FAF9', 'medium', '#EEF7F4', 'rgba(22,38,34,0.34)'),
      tone('#2B6E64', '#1E544C', '#52998E', '#123832', '#0A221E', '#F0FAF8', 'dark', '#E8D9AD', 'rgba(6,24,20,0.42)'),
      tone('#3B4148', '#282D33', '#666E78', '#181C20', '#0E1013', '#F2F5F7', 'dark', '#EED89E', 'rgba(10,12,15,0.50)'),
    ],
  },
  iznik: {
    id: 'iznik',
    label: 'İznik Çini',
    swatchA: '#1D5CB8',
    swatchB: '#188C8C',
    pattern: 'iznik',
    harmonyTheme: 'sapphire',
    harmonySound: 'crystal',
    tones: [
      tone('#F4F6F9', '#E2E8F0', '#FFFFFF', '#BCC8D8', '#7C90AB', '#16253D', 'light', '#FFFFFF', 'rgba(24,52,92,0.20)'),
      tone('#7EC4CE', '#5CAAB6', '#ADE0E7', '#387B85', '#21545C', '#0F2A2E', 'light', '#F2FDFF', 'rgba(16,58,66,0.26)'),
      tone('#2A9B9B', '#1C7D7D', '#58C0C0', '#115454', '#0A3737', '#F2FFFF', 'medium', '#E4FCFC', 'rgba(6,44,44,0.36)'),
      tone('#2569C7', '#1850A3', '#5694E3', '#103670', '#0A224A', '#F4F8FF', 'medium', '#F3E3B3', 'rgba(8,26,56,0.42)'),
      tone('#B53A3A', '#922929', '#D66969', '#641818', '#420F0F', '#FFF4F4', 'dark', '#FFE8C7', 'rgba(38,8,8,0.44)'),
      tone('#1B3766', '#122548', '#3F629B', '#0B172E', '#060D1B', '#F0F5FF', 'dark', '#F2DCA0', 'rgba(6,12,26,0.52)'),
    ],
  },
  sunset: {
    id: 'sunset',
    label: 'Gün Batımı',
    swatchA: '#F76E2A',
    swatchB: '#A854C9',
    pattern: 'sunset',
    harmonyTheme: 'cedar',
    harmonySound: 'wind',
    tones: [
      tone('#FCE8CE', '#F4D1A5', '#FFF5E8', '#D1A068', '#966A39', '#38230F', 'light', '#FFFFFF', 'rgba(110,68,26,0.22)'),
      tone('#F7B568', '#E89742', '#FFD199', '#B86A1F', '#7F440E', '#2E1805', 'light', '#FFF6E8', 'rgba(90,46,8,0.28)'),
      tone('#F07842', '#D95926', '#FA9E74', '#9E3812', '#6B240A', '#FFF7F2', 'medium', '#FFECC9', 'rgba(64,20,6,0.34)'),
      tone('#D9566B', '#B93C51', '#ED8092', '#822233', '#571520', '#FFF4F6', 'medium', '#FFE8C2', 'rgba(54,12,20,0.40)'),
      tone('#9C4DA8', '#7D358A', '#C177CC', '#541E5E', '#36113D', '#FAF2FC', 'dark', '#FFE4B8', 'rgba(34,10,40,0.44)'),
      tone('#4F3466', '#38224A', '#7A5A96', '#221330', '#140A1D', '#F6F0FA', 'dark', '#FFD599', 'rgba(16,8,24,0.50)'),
    ],
  },
  magma: {
    id: 'magma',
    label: 'Magma Taşı',
    swatchA: '#343138',
    swatchB: '#FF6B1A',
    pattern: 'magma',
    harmonyTheme: 'obsidian',
    harmonySound: 'brass',
    tones: [
      tone('#C7B9B1', '#B09E95', '#E3D7D0', '#7E6E65', '#544740', '#1E1815', 'light', '#FFF5ED', 'rgba(48,36,30,0.26)'),
      tone('#9C7E71', '#826458', '#BF9F91', '#594238', '#3B2B24', '#FAF3EF', 'light', '#FFDDB5', 'rgba(34,20,16,0.36)'),
      tone('#E37C39', '#C45E21', '#F7A36B', '#8A3B0E', '#5E2708', '#261004', 'medium', '#FFF2D6', 'rgba(58,22,6,0.34)'),
      tone('#C94726', '#A63116', '#E57456', '#701D0B', '#4A1206', '#FFF4F0', 'medium', '#FFD7A3', 'rgba(42,10,4,0.44)'),
      tone('#5E2B2A', '#441C1B', '#8B4D4B', '#2B100F', '#1B0909', '#FFF1ED', 'dark', '#FF9F5E', 'rgba(20,6,6,0.52)'),
      tone('#343138', '#242128', '#5E5866', '#161419', '#0B090D', '#F5F1EE', 'dark', '#FF8547', 'rgba(10,8,12,0.58)'),
    ],
  },
  stained: {
    id: 'stained',
    label: 'Vitray Cam',
    swatchA: '#1CA86B',
    swatchB: '#7E32C4',
    pattern: 'stained',
    harmonyTheme: 'velvet',
    harmonySound: 'crystal',
    tones: [
      tone('#F0E36A', '#D6C642', '#FCF3A2', '#9C8E1C', '#665D0E', '#262304', 'light', '#FFFDF2', 'rgba(68,62,10,0.24)'),
      tone('#7CD45A', '#5BB53C', '#AAEB90', '#388220', '#205410', '#132B0B', 'light', '#F4FFF0', 'rgba(26,64,14,0.28)'),
      tone('#1CA88C', '#12856E', '#52CCB4', '#0A5949', '#05382E', '#F2FFF9', 'medium', '#E4FFF9', 'rgba(6,44,36,0.38)'),
      tone('#2676D4', '#1858A8', '#5E9FE8', '#0E3A73', '#08244A', '#F4F8FF', 'medium', '#FFEBB0', 'rgba(10,26,56,0.42)'),
      tone('#BF2E68', '#991E50', '#E06094', '#661034', '#400820', '#FFF4F8', 'dark', '#FFE8B8', 'rgba(38,6,20,0.46)'),
      tone('#5E2D94', '#431C6E', '#8A5AB8', '#2A1047', '#18082B', '#F6F2FC', 'dark', '#F5D98C', 'rgba(14,6,28,0.52)'),
    ],
  },
  metallic: {
    id: 'metallic',
    label: 'Metalik',
    swatchA: '#E6B84C',
    swatchB: '#3F8C7E',
    pattern: 'metallic',
    harmonyTheme: 'slate',
    harmonySound: 'brass',
    tones: [
      tone('#DCE0E5', '#C2C8D0', '#F4F6F9', '#8E96A1', '#5D646E', '#1E2329', 'light', '#FFFFFF', 'rgba(36,42,48,0.26)'),
      tone('#E3C578', '#CAA753', '#F5E0A6', '#94762C', '#614C1A', '#261E0A', 'light', '#FFFBF0', 'rgba(66,52,18,0.28)'),
      tone('#CC8E56', '#AD6F39', '#E5B07F', '#784820', '#4D2D12', '#261407', 'medium', '#FFF2DF', 'rgba(56,30,10,0.34)'),
      tone('#4F9689', '#38786C', '#7ABBAE', '#214E46', '#13312C', '#F2FAF8', 'medium', '#F3E3B3', 'rgba(12,34,30,0.40)'),
      tone('#64768C', '#4B5B6E', '#8CA0B8', '#303B4A', '#1E2530', '#F4F7FA', 'dark', '#EED9A4', 'rgba(14,20,28,0.46)'),
      tone('#4A433D', '#332E29', '#756B62', '#1F1B18', '#120F0D', '#F5F0EB', 'dark', '#F0D589', 'rgba(12,10,8,0.54)'),
    ],
  },
  pastel: {
    id: 'pastel',
    label: 'Botanik Pastel',
    swatchA: '#7FA886',
    swatchB: '#C77A6C',
    pattern: 'pastel',
    harmonyTheme: 'olive',
    harmonySound: 'bamboo',
    tones: [
      tone('#F0EFE6', '#DFDDD0', '#FFFFFF', '#BEBBAE', '#8A8678', '#292820', 'light', '#FFFFFF', 'rgba(68,66,52,0.18)'),
      tone('#D4DFA6', '#BAC884', '#E8F0C4', '#8B9958', '#626D3A', '#242913', 'light', '#FBFFF0', 'rgba(56,64,26,0.22)'),
      tone('#8AB596', '#6C9979', '#B2D4BC', '#476E53', '#2E4C37', '#132419', 'medium', '#F5FFF8', 'rgba(20,46,28,0.26)'),
      tone('#7B9EB0', '#5E8294', '#A6C3D2', '#3D5C6B', '#273D47', '#F2F8FB', 'medium', '#EEF7FB', 'rgba(18,38,48,0.32)'),
      tone('#C98272', '#AD6657', '#E3A79A', '#7A3E32', '#52261E', '#FFF6F4', 'dark', '#FFEAE4', 'rgba(46,20,16,0.34)'),
      tone('#7A6278', '#5E495C', '#9E859C', '#3F2E3D', '#291D28', '#FAF5FA', 'dark', '#F5E8F5', 'rgba(28,18,28,0.40)'),
    ],
  },
  marshmallow: {
    id: 'marshmallow',
    label: 'Şeker & Pop',
    swatchA: '#FF6B9E',
    swatchB: '#48D4C2',
    pattern: 'marshmallow',
    harmonyTheme: 'pomegranate',
    harmonySound: 'wind',
    tones: [
      tone('#FFF5F8', '#FCE0EA', '#FFFFFF', '#DBA4B8', '#A6687F', '#3B1826', 'light', '#FFFFFF', 'rgba(104,44,68,0.18)'),
      tone('#FFE169', '#F5CA38', '#FFF0A8', '#BD9412', '#826408', '#302302', 'light', '#FFFDF2', 'rgba(84,64,8,0.24)'),
      tone('#5ED9C5', '#3ABFA9', '#94EFE0', '#1E8A78', '#12594D', '#0B2E28', 'medium', '#F2FFFC', 'rgba(12,62,54,0.28)'),
      tone('#69B4F7', '#4595DE', '#9FD0FC', '#2364A1', '#14406B', '#F4FAFF', 'medium', '#F2F9FF', 'rgba(14,42,72,0.30)'),
      tone('#F5649C', '#D9437D', '#FF99C0', '#9E2252', '#6B1234', '#FFF5F9', 'dark', '#FFF0F6', 'rgba(64,12,34,0.36)'),
      tone('#9066E8', '#7246CE', '#BBA0F5', '#492596', '#2D1461', '#FAF7FF', 'dark', '#F4EEFF', 'rgba(28,14,62,0.42)'),
    ],
  },
};

/** Sabit tohumlu deterministik PRNG (doku/damar üretiminde titreme olmaz) */
export function mulberry32(seed: number): () => number {
  let a = seed >>> 0;
  return () => {
    a |= 0;
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

export function applyThemeToDocument(themeId: StudioThemeId): void {
  const theme = STUDIO_THEMES[themeId] ?? STUDIO_THEMES.walnut;
  if (typeof document === 'undefined') return;
  document.documentElement.dataset.woodTheme = theme.id;
  document.documentElement.style.backgroundColor = theme.studioBg;
  document.documentElement.style.backgroundImage = theme.studioRadial;
  const meta = document.querySelector('meta[name="theme-color"]');
  if (meta) meta.setAttribute('content', theme.studioBg);
}
