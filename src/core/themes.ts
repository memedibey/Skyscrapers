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

export type BuildingStyleId =
  | 'classic'
  | 'newyork'
  | 'paris'
  | 'istanbul'
  | 'china'
  | 'russia'
  | 'dubai'
  | 'london';

export const BUILDING_STYLE_ORDER: BuildingStyleId[] = [
  'classic',
  'newyork',
  'paris',
  'istanbul',
  'china',
  'russia',
  'dubai',
  'london',
];

export interface BuildingStyleDef {
  id: BuildingStyleId;
  label: string;
  city: string;
  detail: string;
}

export const BUILDING_STYLES: Record<BuildingStyleId, BuildingStyleDef> = {
  classic: {
    id: 'classic',
    label: 'Modern Kule',
    city: 'Çağdaş',
    detail: '3/4 cam prizma ve kademeli teras',
  },
  newyork: {
    id: 'newyork',
    label: 'New York',
    city: 'Art-Deco',
    detail: 'Chrysler kemerleri, dikey pilastrlar ve sivri tepe',
  },
  paris: {
    id: 'paris',
    label: 'Paris',
    city: 'Haussmann',
    detail: 'Çinko Mansard çatı, ferforje balkon ve kemerli pencereler',
  },
  istanbul: {
    id: 'istanbul',
    label: 'İstanbul',
    city: 'Kubbeli',
    detail: 'Sivri kemer revaklar, oymalı saçak ve alem kubbesi',
  },
  china: {
    id: 'china',
    label: 'Çin Pagoda',
    city: 'Pekin',
    detail: 'Kıvrık kırmızı saçaklar, kafes pencere ve altın tepe',
  },
  russia: {
    id: 'russia',
    label: 'Rusya',
    city: 'Moskova',
    detail: 'Spiral soğan kubbe, kemerli friz ve yıldızlı alem',
  },
  dubai: {
    id: 'dubai',
    label: 'Dubai Burj',
    city: 'BAE',
    detail: 'Kademeli cam kuleler ve göğe uzanan ince anten',
  },
  london: {
    id: 'london',
    label: 'Londra',
    city: 'Big Ben',
    detail: 'Gotik sivri pencereler, ışıklı saat ve çan çatısı',
  },
};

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
  primary: '#F0724D',
  primaryHover: '#DE5E3A',
  primaryTint: '#472B23',
  primaryText: '#FFFFFF',
  hintBg: '#46371F',
  hintBorder: 'rgba(242, 206, 112, 0.45)',
  hintText: '#FAE198',
  warnBg: '#453118',
  warnBorder: 'rgba(248, 198, 102, 0.45)',
  warnText: '#FAD078',
  warnIcon: '#F8C462',
  successBg: '#233D2E',
  successBorder: 'rgba(116, 214, 162, 0.42)',
  successText: '#96ECC0',
  successIcon: '#76D6A4',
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
    studioBg: '#27201B',
    studioRadial:
      'radial-gradient(ellipse 78% 58% at 50% -6%, rgba(242,202,110,0.22), transparent 68%), radial-gradient(ellipse 58% 50% at 88% 96%, rgba(168,118,62,0.20), transparent 64%)',
    studioTextPrimary: '#FAF5ED',
    studioTextMuted: '#C9BEB0',
    panelBg: '#332A23',
    panelSurface: '#3E332B',
    panelWell: '#231C17',
    panelBorder: 'rgba(250,242,228,0.18)',
    chassisFrom: '#4D3E32',
    chassisVia: '#3B2F25',
    chassisTo: '#2B221A',
    chassisBorder: '#6B5747',
    cavityBg: '#251C16',
    cavityBorder: '#17110D',
    socketBg: '#332820',
    socketHoverBg: '#423429',
    socketBorder: '#5C4A3B',
    inactiveSocketBg: '#201813',
    inactiveSocketBorder: '#382C22',
    sliderFrom: '#F4DC94',
    sliderVia: '#CAA045',
    sliderTo: '#946E24',
    rulerTextActive: '#FAE08C',
    rulerTextInside: '#E4D4BA',
    rulerTextOutside: '#998977',
    grainStroke: 'rgba(245,214,168,0.085)',
    swatchHex: '#3A3027',
    swatchAccent: '#F0CA6C',
    semantic: DARK_SEMANTIC,
    acoustic: { pitch: 0.9, decay: 1.18, knock: 0.96 },
  },
  velvet: {
    id: 'velvet',
    label: 'Kadife',
    isDark: true,
    studioBg: '#18362C',
    studioRadial:
      'radial-gradient(ellipse 78% 58% at 50% -6%, rgba(240,206,118,0.20), transparent 68%), radial-gradient(ellipse 60% 52% at 15% 95%, rgba(64,154,120,0.28), transparent 64%)',
    studioTextPrimary: '#F7F3E8',
    studioTextMuted: '#BDDBD0',
    panelBg: '#204538',
    panelSurface: '#285646',
    panelWell: '#152F26',
    panelBorder: 'rgba(240,206,118,0.24)',
    chassisFrom: '#316350',
    chassisVia: '#244C3D',
    chassisTo: '#1A382D',
    chassisBorder: '#4D8B74',
    cavityBg: '#122920',
    cavityBorder: '#0A1A14',
    socketBg: '#1B3B2F',
    socketHoverBg: '#244F3F',
    socketBorder: '#366D59',
    inactiveSocketBg: '#10241C',
    inactiveSocketBorder: '#264D3E',
    sliderFrom: '#F7DF96',
    sliderVia: '#CFA448',
    sliderTo: '#997324',
    rulerTextActive: '#FAE08E',
    rulerTextInside: '#D7EAE0',
    rulerTextOutside: '#7CA392',
    grainStroke: 'rgba(220,248,232,0.08)',
    swatchHex: '#224F40',
    swatchAccent: '#F0CC72',
    semantic: DARK_SEMANTIC,
    acoustic: { pitch: 0.96, decay: 1.2, knock: 0.92 },
  },
  slate: {
    id: 'slate',
    label: 'Arduvaz',
    isDark: true,
    studioBg: '#242D36',
    studioRadial:
      'radial-gradient(ellipse 78% 58% at 50% -6%, rgba(235,176,116,0.20), transparent 68%), radial-gradient(ellipse 60% 50% at 86% 96%, rgba(108,142,178,0.24), transparent 65%)',
    studioTextPrimary: '#F4F6F9',
    studioTextMuted: '#B7C2CE',
    panelBg: '#2E3944',
    panelSurface: '#384553',
    panelWell: '#202830',
    panelBorder: 'rgba(244,246,249,0.18)',
    chassisFrom: '#495869',
    chassisVia: '#384452',
    chassisTo: '#29323D',
    chassisBorder: '#677A8F',
    cavityBg: '#1B232B',
    cavityBorder: '#10151A',
    socketBg: '#26313C',
    socketHoverBg: '#32404E',
    socketBorder: '#47596B',
    inactiveSocketBg: '#181F26',
    inactiveSocketBorder: '#313E4A',
    sliderFrom: '#F5C99A',
    sliderVia: '#C98A52',
    sliderTo: '#945D2E',
    rulerTextActive: '#FAC48C',
    rulerTextInside: '#D7E0E8',
    rulerTextOutside: '#8595A6',
    grainStroke: 'rgba(210,226,242,0.08)',
    swatchHex: '#3B4754',
    swatchAccent: '#E6AA70',
    semantic: DARK_SEMANTIC,
    acoustic: { pitch: 0.88, decay: 1.14, knock: 1.02 },
  },
  obsidian: {
    id: 'obsidian',
    label: 'Obsidyen & Kor',
    isDark: true,
    studioBg: '#241A1E',
    studioRadial:
      'radial-gradient(ellipse 76% 56% at 50% -4%, rgba(255,124,62,0.26), transparent 66%), radial-gradient(ellipse 58% 48% at 86% 95%, rgba(214,82,40,0.24), transparent 65%)',
    studioTextPrimary: '#FAF5F2',
    studioTextMuted: '#D1C4BF',
    panelBg: '#32252A',
    panelSurface: '#3E2E34',
    panelWell: '#21181B',
    panelBorder: 'rgba(255,144,92,0.28)',
    chassisFrom: '#5E2E2B',
    chassisVia: '#472120',
    chassisTo: '#311617',
    chassisBorder: '#944435',
    cavityBg: '#241315',
    cavityBorder: '#14090B',
    socketBg: '#331B1E',
    socketHoverBg: '#442428',
    socketBorder: '#693632',
    inactiveSocketBg: '#1E0F11',
    inactiveSocketBorder: '#3D1E1C',
    sliderFrom: '#FFB27A',
    sliderVia: '#F0642E',
    sliderTo: '#AD3410',
    rulerTextActive: '#FF9B63',
    rulerTextInside: '#E8CAC0',
    rulerTextOutside: '#947B75',
    grainStroke: 'rgba(255,134,82,0.10)',
    swatchHex: '#3B1E1F',
    swatchAccent: '#FF753B',
    semantic: DARK_SEMANTIC,
    acoustic: { pitch: 0.85, decay: 1.22, knock: 1.04 },
  },
  sapphire: {
    id: 'sapphire',
    label: 'Safir Katedral',
    isDark: true,
    studioBg: '#182542',
    studioRadial:
      'radial-gradient(ellipse 78% 58% at 50% -6%, rgba(145,196,255,0.24), transparent 68%), radial-gradient(ellipse 58% 50% at 14% 96%, rgba(224,186,92,0.18), transparent 64%)',
    studioTextPrimary: '#F4F7FC',
    studioTextMuted: '#BACAE3',
    panelBg: '#213257',
    panelSurface: '#293F6D',
    panelWell: '#15213B',
    panelBorder: 'rgba(156,196,255,0.24)',
    chassisFrom: '#314D87',
    chassisVia: '#243A6A',
    chassisTo: '#19294D',
    chassisBorder: '#5778BA',
    cavityBg: '#121E3A',
    cavityBorder: '#0B1224',
    socketBg: '#1C2F57',
    socketHoverBg: '#263F73',
    socketBorder: '#3B5A99',
    inactiveSocketBg: '#101B34',
    inactiveSocketBorder: '#283E6B',
    sliderFrom: '#FAE7AC',
    sliderVia: '#D6B156',
    sliderTo: '#9C7B2E',
    rulerTextActive: '#FAE7AC',
    rulerTextInside: '#D4E1F7',
    rulerTextOutside: '#7F96BF',
    grainStroke: 'rgba(190,218,255,0.085)',
    swatchHex: '#284178',
    swatchAccent: '#8FC2FA',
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
    swatchB: '#4C82A4',
    pattern: 'wood',
    harmonyTheme: 'walnut',
    harmonySound: 'wood',
    tones: [
      tone('#F7F1E6', '#EADFC9', '#FFFFFF', '#CCBC9F', '#9E8969', '#2C2115', 'light', '#FFFFFF', 'rgba(92,70,44,0.22)'),
      tone('#EBD18A', '#D7B562', '#F8E7B4', '#B08C3C', '#826421', '#2C2115', 'light', '#FFFBF0', 'rgba(84,60,26,0.24)'),
      tone('#EAA13F', '#CF8422', '#F7C272', '#9D5E10', '#6E4009', '#2B1B08', 'medium', '#FFF7E0', 'rgba(66,38,8,0.28)'),
      tone('#D86E4A', '#B8502E', '#EE9574', '#8A351C', '#5E200E', '#FFF7F1', 'medium', '#FFE8C7', 'rgba(54,18,8,0.34)'),
      tone('#C4493E', '#A0352C', '#E2776E', '#70201A', '#4A120D', '#FFF5F4', 'dark', '#FFE4C2', 'rgba(42,10,8,0.38)'),
      tone('#4F84A6', '#3A6682', '#82B2D1', '#274B63', '#193345', '#F5FAFD', 'dark', '#E8F6FF', 'rgba(12,30,44,0.40)'),
    ],
  },
  classic: {
    id: 'classic',
    label: 'Klasik Renkli',
    swatchA: '#4CA3D1',
    swatchB: '#DE574B',
    pattern: 'wood',
    harmonyTheme: 'night',
    harmonySound: 'brass',
    tones: [
      tone('#EFF2F5', '#D9DFE6', '#FFFFFF', '#A9B3BF', '#6B7685', '#1C2229', 'light', '#FFFFFF', 'rgba(40,50,64,0.22)'),
      tone('#88C7B5', '#68AA98', '#B2E4D5', '#467D6F', '#2E574D', '#10241F', 'light', '#F4FFF9', 'rgba(18,46,38,0.24)'),
      tone('#F0C454', '#D6A633', '#FCE08B', '#9E761A', '#6E500E', '#291D05', 'medium', '#FFF8E0', 'rgba(66,46,8,0.28)'),
      tone('#4CA3D1', '#3483B0', '#7FC4E8', '#225D80', '#164059', '#F4FBFF', 'medium', '#E4F5FF', 'rgba(10,32,48,0.34)'),
      tone('#DE574B', '#BD3E33', '#F5857B', '#87251D', '#5C1611', '#FFF5F3', 'dark', '#FFE4D6', 'rgba(44,8,6,0.38)'),
      tone('#667BB5', '#4D6199', '#94A7DE', '#33436E', '#202B4A', '#F4F7FC', 'dark', '#F8E3A6', 'rgba(14,20,36,0.42)'),
    ],
  },
  marble: {
    id: 'marble',
    label: 'Doğal Mermer',
    swatchA: '#EFECE6',
    swatchB: '#2E7D72',
    pattern: 'marble',
    harmonyTheme: 'carrara',
    harmonySound: 'marble',
    tones: [
      tone('#F5F2EC', '#E6E2DA', '#FFFFFF', '#C6C0B4', '#8F897D', '#232426', 'light', '#FFFFFF', 'rgba(64,66,70,0.18)'),
      tone('#E0DBD2', '#CCC6BB', '#F2EFE9', '#A69F93', '#706A60', '#212224', 'light', '#FFFDF8', 'rgba(56,56,60,0.22)'),
      tone('#BCC8C1', '#A2B0A7', '#DBE4DF', '#76867B', '#505C54', '#18201B', 'medium', '#F5FAF7', 'rgba(34,44,38,0.24)'),
      tone('#93ABA6', '#76918B', '#B9CCC7', '#516762', '#354743', '#F5FAF9', 'medium', '#EEF7F4', 'rgba(22,38,34,0.32)'),
      tone('#368579', '#27695F', '#61B0A4', '#194942', '#10302B', '#F0FAF8', 'dark', '#ECE0B6', 'rgba(6,24,20,0.38)'),
      tone('#545D66', '#3F464E', '#838E99', '#2A3036', '#1B2024', '#F2F5F7', 'dark', '#F2DFAA', 'rgba(12,15,18,0.44)'),
    ],
  },
  iznik: {
    id: 'iznik',
    label: 'İznik Çini',
    swatchA: '#2D72D6',
    swatchB: '#28A6A6',
    pattern: 'iznik',
    harmonyTheme: 'sapphire',
    harmonySound: 'crystal',
    tones: [
      tone('#F4F6F9', '#E2E8F0', '#FFFFFF', '#BCC8D8', '#7C90AB', '#16253D', 'light', '#FFFFFF', 'rgba(24,52,92,0.20)'),
      tone('#85CDD6', '#63B4BF', '#B5E8EE', '#3F8690', '#265E66', '#0F2A2E', 'light', '#F2FDFF', 'rgba(16,58,66,0.24)'),
      tone('#32ADAD', '#228F8F', '#64D1D1', '#166363', '#0D4444', '#F2FFFF', 'medium', '#E4FCFC', 'rgba(6,44,44,0.32)'),
      tone('#3478D6', '#245FB5', '#6AA5F0', '#184485', '#102D5C', '#F4F8FF', 'medium', '#F5E7BA', 'rgba(8,26,56,0.38)'),
      tone('#C74848', '#A33434', '#E67A7A', '#731E1E', '#4D1212', '#FFF4F4', 'dark', '#FFE8C7', 'rgba(38,8,8,0.40)'),
      tone('#2C5394', '#1F3E73', '#5882C7', '#142A50', '#0D1C36', '#F0F5FF', 'dark', '#F7E3AC', 'rgba(8,16,34,0.44)'),
    ],
  },
  sunset: {
    id: 'sunset',
    label: 'Gün Batımı',
    swatchA: '#F77836',
    swatchB: '#B362D4',
    pattern: 'sunset',
    harmonyTheme: 'cedar',
    harmonySound: 'wind',
    tones: [
      tone('#FCE8CE', '#F4D1A5', '#FFF5E8', '#D1A068', '#966A39', '#38230F', 'light', '#FFFFFF', 'rgba(110,68,26,0.22)'),
      tone('#F7B568', '#E89742', '#FFD199', '#B86A1F', '#7F440E', '#2E1805', 'light', '#FFF6E8', 'rgba(90,46,8,0.26)'),
      tone('#F27E49', '#DB5E2A', '#FCA67E', '#A33D16', '#70270C', '#FFF7F2', 'medium', '#FFECC9', 'rgba(64,20,6,0.32)'),
      tone('#E05F75', '#C2445A', '#F28A9B', '#8C283B', '#5E1826', '#FFF4F6', 'medium', '#FFE8C2', 'rgba(54,12,20,0.36)'),
      tone('#AC5CB8', '#8D4399', '#CE87D9', '#61276B', '#401847', '#FAF2FC', 'dark', '#FFE4B8', 'rgba(34,10,40,0.40)'),
      tone('#6D4B8C', '#52346E', '#9B76BD', '#36204A', '#221230', '#F6F0FA', 'dark', '#FFD99E', 'rgba(18,10,28,0.44)'),
    ],
  },
  magma: {
    id: 'magma',
    label: 'Magma Taşı',
    swatchA: '#7B5BA6',
    swatchB: '#FF8A3D',
    pattern: 'magma',
    harmonyTheme: 'obsidian',
    harmonySound: 'brass',
    tones: [
      tone('#FAF0E8', '#E6D6CB', '#FFFFFF', '#B5A196', '#7A685E', '#211915', 'light', '#FFF9F2', 'rgba(56,42,34,0.22)'),
      tone('#E8B07B', '#CF915B', '#FFD5AD', '#9B6538', '#6B4221', '#261408', 'light', '#FFF4DE', 'rgba(56,30,14,0.26)'),
      tone('#FF9940', '#E3771E', '#FFC185', '#AB500A', '#753304', '#261004', 'medium', '#FFF4DA', 'rgba(64,26,6,0.28)'),
      tone('#F25435', '#D13B1E', '#FF8E75', '#99240E', '#661606', '#FFF6F2', 'medium', '#FFE3B3', 'rgba(46,12,4,0.34)'),
      tone('#CF3B4E', '#AD293B', '#FF7384', '#781624', '#4F0B15', '#FFF2F4', 'dark', '#FFD080', 'rgba(32,8,12,0.38)'),
      tone('#7B5BA6', '#62438C', '#AE8CE0', '#412963', '#2B1945', '#F7F2FF', 'dark', '#FFD17A', 'rgba(18,12,30,0.42)'),
    ],
  },
  stained: {
    id: 'stained',
    label: 'Vitray Cam',
    swatchA: '#30C4A6',
    swatchB: '#8E58D1',
    pattern: 'stained',
    harmonyTheme: 'velvet',
    harmonySound: 'crystal',
    tones: [
      tone('#F7EA78', '#E2CF4E', '#FFF8B8', '#B3A024', '#7A6C14', '#262304', 'light', '#FFFDF5', 'rgba(68,62,10,0.20)'),
      tone('#8CE068', '#6AC448', '#BAF5A2', '#449428', '#2B6616', '#132B0B', 'light', '#F6FFF2', 'rgba(26,64,14,0.24)'),
      tone('#30C4A6', '#20A086', '#70E8CE', '#12735F', '#0A4D3F', '#F2FFF9', 'medium', '#EBFFFA', 'rgba(8,50,40,0.30)'),
      tone('#4896EC', '#2E76C7', '#85C0FF', '#1D5294', '#123666', '#F4F8FF', 'medium', '#FFF0BA', 'rgba(12,32,64,0.34)'),
      tone('#DC4E88', '#B8346A', '#F785B4', '#851D48', '#57102E', '#FFF4F8', 'dark', '#FFEDC4', 'rgba(42,10,24,0.38)'),
      tone('#8B56CC', '#6D3CA8', '#B98AEF', '#4B247D', '#321557', '#F6F2FC', 'dark', '#FAE39E', 'rgba(20,10,36,0.42)'),
    ],
  },
  metallic: {
    id: 'metallic',
    label: 'Metalik',
    swatchA: '#E6B84C',
    swatchB: '#4FA394',
    pattern: 'metallic',
    harmonyTheme: 'slate',
    harmonySound: 'brass',
    tones: [
      tone('#E3E7EC', '#C9CFD6', '#F8FAFC', '#969EA8', '#646C78', '#1E2329', 'light', '#FFFFFF', 'rgba(36,42,48,0.24)'),
      tone('#E8CC82', '#CFAF5D', '#FAE7B2', '#9C7D32', '#69531E', '#261E0A', 'light', '#FFFBF0', 'rgba(66,52,18,0.26)'),
      tone('#D49660', '#B57842', '#EDBA8A', '#804F25', '#543316', '#261407', 'medium', '#FFF2DF', 'rgba(56,30,10,0.32)'),
      tone('#5AA698', '#42877A', '#88CCC0', '#295C53', '#193D37', '#F2FAF8', 'medium', '#F5E7BA', 'rgba(12,34,30,0.36)'),
      tone('#788CA3', '#5E7085', '#A3B6CC', '#3F4D5E', '#293240', '#F4F7FA', 'dark', '#F2DFAB', 'rgba(16,22,30,0.42)'),
      tone('#665E57', '#4D4640', '#968B82', '#332E29', '#1F1B18', '#F5F0EB', 'dark', '#F7DD94', 'rgba(14,12,10,0.46)'),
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
