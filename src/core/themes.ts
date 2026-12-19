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
    studioTextPrimary: '#1E1A14',
    studioTextMuted: '#736552',
    panelBg: '#FFFDF8',
    panelSurface: '#FFFFFF',
    panelWell: '#F3EAD8',
    panelBorder: 'rgba(66,48,22,0.11)',
    chassisFrom: '#EBD6AE',
    chassisVia: '#D7B989',
    chassisTo: '#B8945F',
    chassisBorder: '#F2E2C2',
    cavityBg: '#6F5436',
    cavityBorder: '#523C24',
    socketBg: '#886845',
    socketHoverBg: '#997751',
    socketBorder: '#AA8860',
    inactiveSocketBg: '#60482D',
    inactiveSocketBorder: '#795C3C',
    sliderFrom: '#E8C27C',
    sliderVia: '#B88438',
    sliderTo: '#80571C',
    rulerTextActive: '#6F4712',
    rulerTextInside: '#5B4326',
    rulerTextOutside: '#998061',
    grainStroke: 'rgba(110,74,32,0.085)',
    swatchHex: '#E5CFA8',
    swatchAccent: '#C28A42',
    semantic: LIGHT_SEMANTIC,
    acoustic: { pitch: 1.13, decay: 0.94, knock: 1.1 },
  },
  walnut: {
    id: 'walnut',
    label: 'Ceviz',
    isDark: false,
    studioBg: '#EFEAE1',
    studioTextPrimary: '#1C1917',
    studioTextMuted: '#6D645B',
    panelBg: '#FAF8F4',
    panelSurface: '#FFFFFF',
    panelWell: '#F2EDE4',
    panelBorder: 'rgba(28,25,23,0.11)',
    chassisFrom: '#4A372B',
    chassisVia: '#33241B',
    chassisTo: '#211711',
    chassisBorder: '#664E3D',
    cavityBg: '#17110D',
    cavityBorder: '#0E0906',
    socketBg: '#231B15',
    socketHoverBg: '#30241C',
    socketBorder: '#3B2D23',
    inactiveSocketBg: '#140E0B',
    inactiveSocketBorder: '#241B15',
    sliderFrom: '#E7C877',
    sliderVia: '#B88D36',
    sliderTo: '#84601B',
    rulerTextActive: '#E9C66F',
    rulerTextInside: '#C2B19B',
    rulerTextOutside: '#6B5A4D',
    grainStroke: 'rgba(255,224,185,0.065)',
    swatchHex: '#3B2A1F',
    swatchAccent: '#D8B460',
    semantic: LIGHT_SEMANTIC,
    acoustic: { pitch: 0.94, decay: 1.1, knock: 0.92 },
  },
  olive: {
    id: 'olive',
    label: 'Zeytin',
    isDark: false,
    studioBg: '#EEF0E2',
    studioTextPrimary: '#1D1D17',
    studioTextMuted: '#5D614D',
    panelBg: '#FAF9F1',
    panelSurface: '#FFFFFF',
    panelWell: '#EFF0E3',
    panelBorder: 'rgba(42,46,26,0.12)',
    chassisFrom: '#9C7040',
    chassisVia: '#77532C',
    chassisTo: '#54381C',
    chassisBorder: '#B88A56',
    cavityBg: '#312011',
    cavityBorder: '#21150B',
    socketBg: '#412C18',
    socketHoverBg: '#50371F',
    socketBorder: '#604428',
    inactiveSocketBg: '#281A0D',
    inactiveSocketBorder: '#3B2816',
    sliderFrom: '#EBD18A',
    sliderVia: '#B38B3C',
    sliderTo: '#7D5E22',
    rulerTextActive: '#F5DC93',
    rulerTextInside: '#E4CFA8',
    rulerTextOutside: '#998261',
    grainStroke: 'rgba(38,22,8,0.17)',
    swatchHex: '#8C6338',
    swatchAccent: '#8FA252',
    semantic: LIGHT_SEMANTIC,
    acoustic: { pitch: 1.07, decay: 0.96, knock: 1.08 },
  },
  pomegranate: {
    id: 'pomegranate',
    label: 'Nar',
    isDark: false,
    studioBg: '#F6ECE8',
    studioTextPrimary: '#221716',
    studioTextMuted: '#735854',
    panelBg: '#FCF7F5',
    panelSurface: '#FFFFFF',
    panelWell: '#F3E7E3',
    panelBorder: 'rgba(64,24,21,0.12)',
    chassisFrom: '#7B3630',
    chassisVia: '#56221E',
    chassisTo: '#391411',
    chassisBorder: '#974942',
    cavityBg: '#230C0B',
    cavityBorder: '#160605',
    socketBg: '#321412',
    socketHoverBg: '#411B18',
    socketBorder: '#4F231F',
    inactiveSocketBg: '#1B0908',
    inactiveSocketBorder: '#2E1311',
    sliderFrom: '#F0D796',
    sliderVia: '#C6A04C',
    sliderTo: '#8F6F27',
    rulerTextActive: '#F2D68B',
    rulerTextInside: '#DEC1B8',
    rulerTextOutside: '#8A5E58',
    grainStroke: 'rgba(255,210,195,0.08)',
    swatchHex: '#7A312B',
    swatchAccent: '#C96E5B',
    semantic: LIGHT_SEMANTIC,
    acoustic: { pitch: 1.0, decay: 1.16, knock: 1.0 },
  },
  carrara: {
    id: 'carrara',
    label: 'Carrara',
    isDark: false,
    studioBg: '#F4F2EE',
    studioTextPrimary: '#1D1E20',
    studioTextMuted: '#686A70',
    panelBg: '#FCFBF8',
    panelSurface: '#FFFFFF',
    panelWell: '#EEEDE8',
    panelBorder: 'rgba(29,30,32,0.11)',
    chassisFrom: '#D8D4CC',
    chassisVia: '#C4BFB5',
    chassisTo: '#ADA79B',
    chassisBorder: '#E5E1D9',
    cavityBg: '#27292E',
    cavityBorder: '#17181B',
    socketBg: '#32353B',
    socketHoverBg: '#3F434B',
    socketBorder: '#4C5059',
    inactiveSocketBg: '#1F2125',
    inactiveSocketBorder: '#35383F',
    sliderFrom: '#EBD18A',
    sliderVia: '#BA913E',
    sliderTo: '#87651F',
    rulerTextActive: '#7B5814',
    rulerTextInside: '#4B4437',
    rulerTextOutside: '#8A8377',
    grainStroke: 'rgba(60,62,68,0.06)',
    swatchHex: '#E5E2DC',
    swatchAccent: '#B68F40',
    semantic: LIGHT_SEMANTIC,
    acoustic: { pitch: 1.11, decay: 1.04, knock: 1.05 },
  },
  cedar: {
    id: 'cedar',
    label: 'Amber Sedir',
    isDark: false,
    studioBg: '#F9EFE6',
    studioTextPrimary: '#241812',
    studioTextMuted: '#7B5A49',
    panelBg: '#FDF8F3',
    panelSurface: '#FFFFFF',
    panelWell: '#F4E8DD',
    panelBorder: 'rgba(104,50,23,0.12)',
    chassisFrom: '#B86A3F',
    chassisVia: '#924D29',
    chassisTo: '#6A3317',
    chassisBorder: '#D48354',
    cavityBg: '#2B150B',
    cavityBorder: '#1A0B05',
    socketBg: '#3D1E10',
    socketHoverBg: '#4D2716',
    socketBorder: '#5D311C',
    inactiveSocketBg: '#221007',
    inactiveSocketBorder: '#371B0E',
    sliderFrom: '#F7CC8B',
    sliderVia: '#CE8945',
    sliderTo: '#945821',
    rulerTextActive: '#FFD491',
    rulerTextInside: '#F0CFAF',
    rulerTextOutside: '#A57555',
    grainStroke: 'rgba(255,224,186,0.11)',
    swatchHex: '#BD693E',
    swatchAccent: '#F3B469',
    semantic: LIGHT_SEMANTIC,
    acoustic: { pitch: 1.09, decay: 1.02, knock: 1.05 },
  },
  night: {
    id: 'night',
    label: 'Gece',
    isDark: true,
    studioBg: '#151210',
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
    swatchA: '#DFA14B',
    swatchB: '#6B432D',
    pattern: 'wood',
    harmonyTheme: 'walnut',
    harmonySound: 'wood',
    tones: [
      tone('#F5EDE0', '#E8DBC6', '#FFFBF3', '#CBB89A', '#947F60', '#2C2115', 'light', '#FFFFFF', 'rgba(92,70,44,0.22)'),
      tone('#EBD6A8', '#D8BD85', '#F8E9C8', '#B4955C', '#7D6333', '#2C2115', 'light', '#FFFBF0', 'rgba(84,60,26,0.26)'),
      tone('#DFA14B', '#C6842E', '#F2BE72', '#965E18', '#663D0B', '#2B1B08', 'medium', '#FFF5DC', 'rgba(66,38,8,0.32)'),
      tone('#C55D3D', '#A74427', '#E07F60', '#7A2D17', '#511A0B', '#FFF7F1', 'medium', '#FFE8C7', 'rgba(54,18,8,0.40)'),
      tone('#923026', '#732018', '#CA6A5F', '#4D120D', '#2E0905', '#FFF5F4', 'dark', '#FFE4C2', 'rgba(32,6,4,0.46)'),
      tone('#51443E', '#3C312C', '#96847A', '#281F1C', '#15100D', '#F5EFEA', 'dark', '#F4D89A', 'rgba(18,12,10,0.52)'),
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
    harmonySound: 'bamboo',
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
    swatchA: '#1E6AD4',
    swatchB: '#E89D1E',
    pattern: 'stained',
    harmonyTheme: 'sapphire',
    harmonySound: 'crystal',
    tones: [
      tone('#F0D578', '#D9B94E', '#FCE8A2', '#A18226', '#695314', '#261E06', 'light', '#FFFDF2', 'rgba(68,52,10,0.26)'),
      tone('#E09B38', '#C27E20', '#F2BA68', '#8C5610', '#5E3908', '#241504', 'light', '#FFF5DC', 'rgba(64,38,8,0.32)'),
      tone('#3DA08C', '#28806E', '#6AC4B2', '#175448', '#0D362E', '#F2FFF9', 'medium', '#FFF2CC', 'rgba(10,40,34,0.38)'),
      tone('#2C73D2', '#1E58AB', '#649CE6', '#123A78', '#0B244D', '#F4F8FF', 'medium', '#FFEBB0', 'rgba(10,26,56,0.42)'),
      tone('#A63C6B', '#842A52', '#CC6894', '#5A1936', '#3A0E22', '#FFF4F8', 'dark', '#FFE8B8', 'rgba(34,8,20,0.46)'),
      tone('#3E3473', '#2A2252', '#685CA3', '#191336', '#0E0A21', '#F4F2FC', 'dark', '#F5D98C', 'rgba(10,8,24,0.52)'),
    ],
  },
  metallic: {
    id: 'metallic',
    label: 'Metalik',
    swatchA: '#E6B84C',
    swatchB: '#3F8C7E',
    pattern: 'metallic',
    harmonyTheme: 'velvet',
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
    label: 'Pastel',
    swatchA: '#DF8696',
    swatchB: '#7FB392',
    pattern: 'pastel',
    harmonyTheme: 'birch',
    harmonySound: 'bamboo',
    tones: [
      tone('#F4EFE6', '#E5DCCD', '#FFFFFF', '#C7BBAE', '#918578', '#2C2620', 'light', '#FFFFFF', 'rgba(72,62,52,0.18)'),
      tone('#EAD7B0', '#D9C08F', '#F7E9CC', '#B09665', '#7D6942', '#2C2314', 'light', '#FFFDF5', 'rgba(74,58,30,0.22)'),
      tone('#B2CEB6', '#92B597', '#CFE3D2', '#64856A', '#425C46', '#1A291D', 'medium', '#F8FFF9', 'rgba(34,52,38,0.24)'),
      tone('#A5BFD6', '#84A3BF', '#C4D7E8', '#56738E', '#374D61', '#15222E', 'medium', '#F5FAFF', 'rgba(26,42,56,0.28)'),
      tone('#DFA0AD', '#C98290', '#F0C0CA', '#965462', '#693641', '#2E1319', 'dark', '#FFF5F7', 'rgba(60,26,34,0.28)'),
      tone('#9D94B8', '#80769E', '#BFB7D6', '#564D73', '#39324F', '#F7F5FC', 'dark', '#F4EEF9', 'rgba(30,24,46,0.38)'),
    ],
  },
  marshmallow: {
    id: 'marshmallow',
    label: 'Marshmallow',
    swatchA: '#FF9CC2',
    swatchB: '#90E6D4',
    pattern: 'marshmallow',
    harmonyTheme: 'birch',
    harmonySound: 'bamboo',
    tones: [
      tone('#FFF4F0', '#F7DFD6', '#FFFFFF', '#D9B6AA', '#A17C70', '#36231D', 'light', '#FFFFFF', 'rgba(92,58,48,0.18)'),
      tone('#FCE29F', '#F0CD73', '#FFF0C7', '#C49F44', '#8A6D25', '#30240A', 'light', '#FFFDF5', 'rgba(84,64,16,0.22)'),
      tone('#A5E3D4', '#80CEBC', '#CCF2E9', '#4E9E8C', '#316E60', '#123029', 'medium', '#F5FFFC', 'rgba(20,58,50,0.24)'),
      tone('#A8CDF2', '#82B1E0', '#CCE2F8', '#507CA8', '#335578', '#132436', 'medium', '#F5FAFF', 'rgba(20,40,62,0.26)'),
      tone('#FFA8C8', '#EB84AA', '#FFC7DC', '#B35275', '#7D324D', '#36121F', 'dark', '#FFF5F9', 'rgba(72,24,42,0.28)'),
      tone('#B59AE3', '#9677CC', '#D2BFF2', '#684B9C', '#452E6E', '#FAF7FF', 'dark', '#F5EEFF', 'rgba(36,22,60,0.36)'),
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
  const meta = document.querySelector('meta[name="theme-color"]');
  if (meta) meta.setAttribute('content', theme.studioBg);
}
