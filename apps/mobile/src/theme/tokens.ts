// Foresty Design System Tokens (DESIGN.md — ENERGY 2 / RHYTHM 2 / MOTION 2).
// shortcut: uses Plus Jakarta Sans fallback per DESIGN.md until commercial Remora Sans font files are licensed.

export const BRAND = {
  primary: '#17A00D',
  primaryVibrant: '#0DB12B',
  green900: '#0A3D1C',
  green700: '#136F2D',
  green500: '#17A00D',
  green300: '#68D33A',
  green100: '#E8F7E6',
  amber: '#F78E25',
  success: '#22C55E',
  danger: '#EF233C',
  warning: '#F78E25',
  white: '#FFFFFF',
  ink: '#0A2416',
} as const;

export interface SemanticPalette {
  mode: 'light' | 'dark';
  bgCanvas: string;
  bgSurface: string;
  bgElevated: string;
  shadow: string;
  shadowOpacity: number;
  textPrimary: string;
  textSecondary: string;
  textInactive: string;
  borderSubtle: string;
  mintTint: string;
  mapOcean: string;
  mapOceanDeep: string;
  mapLand: string;
  mapLandAccent: string;
  mapCoast: string;
  quizSurface: string;
  quizOption: string;
}

export const LIGHT_PALETTE: SemanticPalette = {
  mode: 'light',
  bgCanvas: '#FFFFFF',
  bgSurface: '#F7F9F7',
  bgElevated: '#FFFFFF',
  shadow: '#D2D7D3',
  shadowOpacity: 0.45,
  textPrimary: '#353535',
  textSecondary: '#6B7280',
  textInactive: 'rgba(118, 128, 121, 0.77)',
  borderSubtle: '#E5EAE6',
  mintTint: '#E8F7E6',
  mapOcean: '#4FA8E8',
  mapOceanDeep: '#348ED6',
  mapLand: '#C9E785',
  mapLandAccent: '#8CD156',
  mapCoast: '#E8F4B8',
  quizSurface: '#136F2D',
  quizOption: '#0A3D1C',
};

export const DARK_PALETTE: SemanticPalette = {
  mode: 'dark',
  bgCanvas: '#0D1710',
  bgSurface: '#142419',
  bgElevated: '#1B3022',
  shadow: '#050A07',
  shadowOpacity: 0.6,
  textPrimary: '#F1F5F2',
  textSecondary: '#A3B8A8',
  textInactive: 'rgba(163, 184, 168, 0.55)',
  borderSubtle: '#263E2E',
  mintTint: '#173620',
  mapOcean: '#10344A',
  mapOceanDeep: '#0A2538',
  mapLand: '#275933',
  mapLandAccent: '#367A43',
  mapCoast: '#3F864D',
  quizSurface: '#136F2D',
  quizOption: '#0A3D1C',
};

export function getPalette(mode: 'light' | 'dark'): SemanticPalette {
  return mode === 'dark' ? DARK_PALETTE : LIGHT_PALETTE;
}

export const RADII = {
  pill: 9999,
  hero: 24,
  card: 16,
  input: 10,
} as const;

export const FONTS = {
  regular: 'PlusJakartaSans_400Regular',
  medium: 'PlusJakartaSans_500Medium',
  semibold: 'PlusJakartaSans_600SemiBold',
  bold: 'PlusJakartaSans_700Bold',
} as const;

export const TYPE = {
  display: { fontSize: 40, lineHeight: 48, fontFamily: FONTS.bold, fontVariant: ['tabular-nums' as const] },
  h1: { fontSize: 26, lineHeight: 34, fontFamily: FONTS.bold },
  h2: { fontSize: 22, lineHeight: 28, fontFamily: FONTS.bold },
  h3: { fontSize: 18, lineHeight: 24, fontFamily: FONTS.semibold },
  body: { fontSize: 15, lineHeight: 22, fontFamily: FONTS.regular },
  bodyMedium: { fontSize: 15, lineHeight: 22, fontFamily: FONTS.medium },
  caption: { fontSize: 12, lineHeight: 16, fontFamily: FONTS.medium },
} as const;

export const MIN_TOUCH = 44;
