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
    cavityBg: '#E4D8BE',
    cavityBorder: '#BFA980',
    socketBg: '#F1E8D5',
    socketHoverBg: '#E7D8BA',
    socketBorder: '#CBB894',
    inactiveSocketBg: '#E9DEC8',
    inactiveSocketBorder: '#C6B38E',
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
    cavityBg: '#E1D5C5',
    cavityBorder: '#B8A58D',
    socketBg: '#EFE7DA',
    socketHoverBg: '#E3D4BE',
    socketBorder: '#C7B59D',
    inactiveSocketBg: '#E5DBCC',
    inactiveSocketBorder: '#C0AE96',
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
    cavityBg: '#D4DFCD',
    cavityBorder: '#A0B396',
    socketBg: '#E9F0E3',
    socketHoverBg: '#D9E6CF',
    socketBorder: '#B1C5A5',
    inactiveSocketBg: '#DCE5D6',
    inactiveSocketBorder: '#A9BA9F',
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
    cavityBg: '#EED4D1',
    cavityBorder: '#CA9B9B',
    socketBg: '#F7E7E5',
    socketHoverBg: '#EED2CF',
    socketBorder: '#D6A7A7',
    inactiveSocketBg: '#EED9D8',
    inactiveSocketBorder: '#CCA0A0',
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
    cavityBg: '#D6E0EA',
    cavityBorder: '#A8B8C9',
    socketBg: '#E8EFF6',
    socketHoverBg: '#D6E3EF',
    socketBorder: '#B2C3D4',
    inactiveSocketBg: '#DCE5EE',
    inactiveSocketBorder: '#ACBACC',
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
    cavityBg: '#EBD7C3',
    cavityBorder: '#C8A689',
    socketBg: '#F4E5D5',
    socketHoverBg: '#EAD2BA',
    socketBorder: '#CFAF91',
    inactiveSocketBg: '#ECDBC9',
    inactiveSocketBorder: '#C7A689',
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
    swatchA: '#ECCB56',
    swatchB: '#3D488C',
    pattern: 'wood',
    harmonyTheme: 'walnut',
    harmonySound: 'wood',
    tones: [
      tone('#ECCB56', '#C9AD4A', '#F3DD8F', '#9A8338', '#6B5A28', '#251F0E', 'light', '#FFF9DC', 'rgba(107,90,40,0.36)'),
      tone('#3F9CB3', '#388598', '#84BFCB', '#2F6672', '#22474F', '#101919', 'light', '#FFF0BD', 'rgba(34,71,79,0.36)'),
      tone('#CF5834', '#B14C2D', '#E09379', '#883C23', '#5E2A19', '#FAFBFD', 'medium', '#FFF0BD', 'rgba(94,42,25,0.36)'),
      tone('#4F9452', '#467F46', '#8EBA8D', '#396136', '#294326', '#12180D', 'medium', '#FFF0BD', 'rgba(41,67,38,0.36)'),
      tone('#C44A7E', '#A8406B', '#D98AA9', '#813351', '#5A2438', '#FAFBFD', 'dark', '#FFF0BD', 'rgba(90,36,56,0.36)'),
      tone('#3D488C', '#363F77', '#8389B2', '#2D325A', '#21233E', '#FAFBFD', 'dark', '#FFF0BD', 'rgba(33,35,62,0.36)'),
    ],
  },
  classic: {
    id: 'classic',
    label: 'Klasik Renkli',
    swatchA: '#2CAED1',
    swatchB: '#D9433B',
    pattern: 'wood',
    harmonyTheme: 'night',
    harmonySound: 'brass',
    tones: [
      tone('#ECC038', '#C9A430', '#F3D67C', '#9A7C26', '#6B561B', '#251D0A', 'light', '#FFF9DC', 'rgba(107,86,27,0.36)'),
      tone('#2CAED1', '#2894B1', '#78CADE', '#237185', '#1A4E5B', '#0E1B1D', 'light', '#FFF0BD', 'rgba(26,78,91,0.36)'),
      tone('#D9433B', '#B93B33', '#E7867E', '#8E2F28', '#63211C', '#FAFBFD', 'medium', '#FFF0BD', 'rgba(99,33,28,0.36)'),
      tone('#48A64E', '#408E43', '#8AC58A', '#346C33', '#264B24', '#111A0D', 'medium', '#FFF0BD', 'rgba(38,75,36,0.36)'),
      tone('#CC4590', '#AF3C7A', '#DE87B4', '#86305C', '#5D2240', '#FAFBFD', 'dark', '#FFF0BD', 'rgba(93,34,64,0.36)'),
      tone('#4A48A6', '#413F8D', '#8B89C2', '#35326A', '#272349', '#FAFBFD', 'dark', '#FFF0BD', 'rgba(39,35,73,0.36)'),
    ],
  },
  marble: {
    id: 'marble',
    label: 'Doğal Mermer',
    swatchA: '#E6CC7A',
    swatchB: '#52945B',
    pattern: 'marble',
    harmonyTheme: 'carrara',
    harmonySound: 'marble',
    tones: [
      tone('#E6CC7A', '#C4AE68', '#EFDEA6', '#96844F', '#685B37', '#241F12', 'light', '#FFF9DC', 'rgba(104,91,55,0.36)'),
      tone('#48A3BA', '#408B9E', '#8AC3CF', '#346A76', '#264A52', '#111A1A', 'light', '#FFF0BD', 'rgba(38,74,82,0.36)'),
      tone('#C95A42', '#AC4E39', '#DC9582', '#843D2C', '#5C2B1F', '#FAFBFD', 'medium', '#FFF0BD', 'rgba(92,43,31,0.36)'),
      tone('#52945B', '#487F4E', '#90BA92', '#3A613B', '#2A432A', '#13180E', 'medium', '#FFF0BD', 'rgba(42,67,42,0.36)'),
      tone('#BF4E82', '#A4446E', '#D68DAB', '#7E3654', '#58263A', '#FAFBFD', 'dark', '#FFF0BD', 'rgba(88,38,58,0.36)'),
      tone('#3F4E94', '#38447E', '#848DB7', '#2F365F', '#222642', '#FAFBFD', 'dark', '#FFF0BD', 'rgba(34,38,66,0.36)'),
    ],
  },
  iznik: {
    id: 'iznik',
    label: 'İznik Çini',
    swatchA: '#2BB8CF',
    swatchB: '#D4423C',
    pattern: 'iznik',
    harmonyTheme: 'sapphire',
    harmonySound: 'crystal',
    tones: [
      tone('#E6BC55', '#C4A049', '#EFD38F', '#967A38', '#685427', '#241D0E', 'light', '#FFF9DC', 'rgba(104,84,39,0.36)'),
      tone('#2BB8CF', '#279DAF', '#77D1DD', '#227783', '#1A535A', '#0E1C1C', 'light', '#FFF0BD', 'rgba(26,83,90,0.36)'),
      tone('#D4423C', '#B53A34', '#E3857F', '#8B2E28', '#61211D', '#FAFBFD', 'medium', '#FFF0BD', 'rgba(97,33,29,0.36)'),
      tone('#409C5F', '#398551', '#85BF95', '#2F663E', '#22472B', '#10190F', 'medium', '#FFF0BD', 'rgba(34,71,43,0.36)'),
      tone('#C44586', '#A83C72', '#D987AE', '#813056', '#5A223C', '#FAFBFD', 'dark', '#FFF0BD', 'rgba(90,34,60,0.36)'),
      tone('#4B48A3', '#423F8A', '#8C89C1', '#363268', '#272348', '#FAFBFD', 'dark', '#FFF0BD', 'rgba(39,35,72,0.36)'),
    ],
  },
  sunset: {
    id: 'sunset',
    label: 'Gün Batımı',
    swatchA: '#E04D38',
    swatchB: '#D64588',
    pattern: 'sunset',
    harmonyTheme: 'cedar',
    harmonySound: 'wind',
    tones: [
      tone('#F2C254', '#CEA548', '#F7D78E', '#9E7E37', '#6D5727', '#261D0E', 'light', '#FFF9DC', 'rgba(109,87,39,0.36)'),
      tone('#42A8BD', '#3B8FA0', '#86C7D1', '#316D78', '#234C53', '#111A1A', 'light', '#FFF0BD', 'rgba(35,76,83,0.36)'),
      tone('#E04D38', '#BF4330', '#EB8C7C', '#923526', '#66261B', '#FAFBFD', 'medium', '#FFF0BD', 'rgba(102,38,27,0.36)'),
      tone('#589659', '#4D804C', '#94BB91', '#3E623A', '#2D4429', '#13180E', 'medium', '#FFF0BD', 'rgba(45,68,41,0.36)'),
      tone('#D64588', '#B73C74', '#E587AF', '#8C3057', '#61223D', '#FAFBFD', 'dark', '#FFF0BD', 'rgba(97,34,61,0.36)'),
      tone('#534099', '#493882', '#9184BA', '#3B2D62', '#2A2044', '#FAFBFD', 'dark', '#FFF0BD', 'rgba(42,32,68,0.36)'),
    ],
  },
  magma: {
    id: 'magma',
    label: 'Magma Taşı',
    swatchA: '#DB442E',
    swatchB: '#38A2B8',
    pattern: 'magma',
    harmonyTheme: 'obsidian',
    harmonySound: 'brass',
    tones: [
      tone('#EBB452', '#C99946', '#F2CE8D', '#997536', '#6A5126', '#251C0D', 'light', '#FFF9DC', 'rgba(106,81,38,0.36)'),
      tone('#38A2B8', '#328A9C', '#80C3CE', '#2A6A75', '#1F4951', '#101A1A', 'light', '#FFF0BD', 'rgba(31,73,81,0.36)'),
      tone('#DB442E', '#BB3B28', '#E88776', '#8F2F20', '#642217', '#FAFBFD', 'medium', '#FFF0BD', 'rgba(100,34,23,0.36)'),
      tone('#539458', '#497F4B', '#91BA91', '#3B613A', '#2A4328', '#13180E', 'medium', '#FFF0BD', 'rgba(42,67,40,0.36)'),
      tone('#D13B78', '#B33466', '#E281A5', '#892A4D', '#5F1E36', '#FAFBFD', 'dark', '#FFF0BD', 'rgba(95,30,54,0.36)'),
      tone('#524494', '#483B7E', '#9087B7', '#3A2F5F', '#2A2242', '#FAFBFD', 'dark', '#FFF0BD', 'rgba(42,34,66,0.36)'),
    ],
  },
  stained: {
    id: 'stained',
    label: 'Vitray Cam',
    swatchA: '#29B8D6',
    swatchB: '#D6459D',
    pattern: 'stained',
    harmonyTheme: 'velvet',
    harmonySound: 'crystal',
    tones: [
      tone('#EECA36', '#CBAC2F', '#F4DC7B', '#9B8325', '#6C5A1A', '#251E0A', 'light', '#FFF9DC', 'rgba(108,90,26,0.36)'),
      tone('#29B8D6', '#269DB5', '#76D1E1', '#217788', '#19535D', '#0E1C1D', 'light', '#FFF0BD', 'rgba(25,83,93,0.36)'),
      tone('#DE443E', '#BE3B35', '#EA8780', '#912F29', '#65221E', '#FAFBFD', 'medium', '#FFF0BD', 'rgba(101,34,30,0.36)'),
      tone('#46A854', '#3E8F48', '#89C78E', '#336D37', '#254C27', '#111A0E', 'medium', '#FFF0BD', 'rgba(37,76,39,0.36)'),
      tone('#D6459D', '#B73C85', '#E587BD', '#8C3064', '#612245', '#FAFBFD', 'dark', '#FFF0BD', 'rgba(97,34,69,0.36)'),
      tone('#4F42AD', '#463A93', '#8E85C7', '#392E6E', '#29214C', '#FAFBFD', 'dark', '#FFF0BD', 'rgba(41,33,76,0.36)'),
    ],
  },
  metallic: {
    id: 'metallic',
    label: 'Metalik',
    swatchA: '#E0AB36',
    swatchB: '#35A18D',
    pattern: 'metallic',
    harmonyTheme: 'slate',
    harmonySound: 'brass',
    tones: [
      tone('#9FAAB8', '#89919C', '#C2C8CE', '#6A6F75', '#4A4D51', '#1C1B1A', 'light', '#FFF0BD', 'rgba(74,77,81,0.36)'),
      tone('#35A18D', '#308978', '#7EC2B2', '#28695A', '#1E493F', '#0F1914', 'light', '#FFF0BD', 'rgba(30,73,63,0.36)'),
      tone('#CF5D3A', '#B15032', '#E0977D', '#883F27', '#5E2C1C', '#FAFBFD', 'medium', '#FFF0BD', 'rgba(94,44,28,0.36)'),
      tone('#4482CC', '#3C6FAD', '#87AEDB', '#325682', '#243C59', '#FAFBFD', 'medium', '#FFF0BD', 'rgba(36,60,89,0.36)'),
      tone('#E0AB36', '#BF922F', '#EBC97B', '#926F25', '#664D1A', '#241B0A', 'dark', '#FFF9DC', 'rgba(102,77,26,0.36)'),
      tone('#6D3E69', '#5F3659', '#A2839B', '#4B2C44', '#351F30', '#FAFBFD', 'dark', '#FFF0BD', 'rgba(53,31,48,0.36)'),
    ],
  },
  pastel: {
    id: 'pastel',
    label: 'Botanik Pastel',
    swatchA: '#5C9C5E',
    swatchB: '#C75884',
    pattern: 'pastel',
    harmonyTheme: 'olive',
    harmonySound: 'bamboo',
    tones: [
      tone('#E6CD73', '#C4AE62', '#EFDEA2', '#96844A', '#685B34', '#241F11', 'light', '#FFF9DC', 'rgba(104,91,52,0.36)'),
      tone('#4EA6BA', '#458E9E', '#8EC5CF', '#386C76', '#284B52', '#121A1A', 'light', '#FFF0BD', 'rgba(40,75,82,0.36)'),
      tone('#CF644C', '#B15641', '#E09B89', '#884332', '#5E2F23', '#FAFBFD', 'medium', '#FFF0BD', 'rgba(94,47,35,0.36)'),
      tone('#5C9C5E', '#508550', '#97BF94', '#41663D', '#2E472B', '#14190F', 'medium', '#FFF0BD', 'rgba(46,71,43,0.36)'),
      tone('#C75884', '#AA4C70', '#DB93AD', '#833C55', '#5B2A3B', '#FAFBFD', 'dark', '#FFF0BD', 'rgba(91,42,59,0.36)'),
      tone('#475296', '#3F477F', '#8990B8', '#343860', '#252842', '#FAFBFD', 'dark', '#FFF0BD', 'rgba(37,40,66,0.36)'),
    ],
  },
  marshmallow: {
    id: 'marshmallow',
    label: 'Şeker & Pop',
    swatchA: '#E34298',
    swatchB: '#2EC4D6',
    pattern: 'marshmallow',
    harmonyTheme: 'pomegranate',
    harmonySound: 'wind',
    tones: [
      tone('#F2CA3A', '#CEAC32', '#F7DC7D', '#9E8327', '#6D5A1C', '#261E0A', 'light', '#FFF9DC', 'rgba(109,90,28,0.36)'),
      tone('#2EC4D6', '#2AA7B5', '#79D9E1', '#247F88', '#1B585D', '#0E1E1D', 'light', '#FFF0BD', 'rgba(27,88,93,0.36)'),
      tone('#EB524B', '#C94740', '#F29088', '#993832', '#6A2823', '#FAFBFD', 'medium', '#FFF0BD', 'rgba(106,40,35,0.36)'),
      tone('#4AB35E', '#419950', '#8BCE94', '#35743D', '#27502B', '#121C0F', 'medium', '#FFF0BD', 'rgba(39,80,43,0.36)'),
      tone('#E34298', '#C23A81', '#ED85B9', '#942E61', '#672143', '#FAFBFD', 'dark', '#FFF0BD', 'rgba(103,33,67,0.36)'),
      tone('#5446B8', '#4A3D9C', '#9288CE', '#3C3175', '#2B2351', '#FAFBFD', 'dark', '#FFF0BD', 'rgba(43,35,81,0.36)'),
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
