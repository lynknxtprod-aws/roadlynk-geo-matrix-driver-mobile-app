import type { TextStyle } from 'react-native';

import { ms, rf } from './responsive';

/**
 * RoadLynk design tokens — same values as the web apps
 * (roadlynk-geo-matrix-client-pwa / roadlynk-user-app `globals.css`),
 * converted from oklch to hex. Use these instead of hard-coded values.
 */
export const COLORS = {
  // Surfaces
  bg: '#F8F9FB', // --background: app backdrop
  card: '#FFFFFF', // --card
  secondary: '#F5F6F7', // --secondary: hover / subtle fills
  muted: '#F4F4F6', // --muted

  // Text
  text: '#111316', // --foreground
  textSecondary: '#262626', // --secondary-foreground
  textMuted: '#6E737D', // --muted-foreground

  // Brand
  primary: '#121212', // --primary: near-black "dark" buttons
  textOnPrimary: '#FAFAFA', // --primary-foreground
  accent: '#E30215', // --accent: RoadLynk red (logo "Lynk", eyebrows, focus ring)
  accentSoft: 'rgba(227, 2, 21, 0.10)', // accent/10: icon chips, active backgrounds
  accentRing: 'rgba(227, 2, 21, 0.20)', // accent/20: focus ring
  accentZone: 'rgba(227, 2, 21, 0.14)', // map: dealer zone fill
  route: '#16A34A', // map: approved route (green-600)
  routeEdge: '#166534', // map: approved route outline (green-800)
  textOnAccent: '#FCFCFC', // --accent-foreground

  // Borders
  border: '#E2E3E6', // --border
  borderSoft: 'rgba(226, 227, 230, 0.7)', // border/70
  input: '#DCDDE0', // --input

  // Semantic
  destructive: '#E7000B', // --destructive
  destructiveSoft: 'rgba(231, 0, 11, 0.08)',
  success: '#059669', // emerald-600
  successStrong: '#047857', // emerald-700: green text and icons
  successSoft: '#ECFDF5', // emerald-50
  successRing: '#A7F3D0', // emerald-200: border around successSoft
  warning: '#D97706',
  warningStrong: '#B45309', // amber-700: amber text
  warningSoft: '#FFFBEB', // amber-50
  info: '#2563EB',

  alarm: '#FBBF24', // alarm screen: amber (warning) icon and ring on the dark backdrop
  alarmDark: '#0F172A', // alarm screen: dark navy icon and button text

  white: '#FFFFFF',
  backdrop: 'rgba(24, 24, 27, 0.45)', // dims the page behind a bottom sheet
  tabBubble: '#F1F2F4', // bubble behind the active tab icon, on the white bar
  tooltip: '#1E293B', // Home factory/dealer name tooltip: slate navy
  tooltipMuted: '#CBD5E1', // secondary text on the navy tooltip
} as const;

/** --gradient-accent: the red fill used for primary actions and the active nav item. */
export const ACCENT_GRADIENT = {
  colors: ['#ED322F', '#C2152F'] as const,
  start: { x: 0, y: 0 },
  end: { x: 1, y: 1 }, // 135deg
};

/** Alarm screen backdrop: dark navy, top to bottom. Separate from the red button gradient. */
export const ALARM_GRADIENT = {
  colors: ['#1E293B', '#0B1120'] as const,
  start: { x: 0, y: 0 },
  end: { x: 0, y: 1 },
};

/** Spacing scales with screen width (see ms in responsive.ts), so layouts keep their proportions on every phone. */
export const SPACING = {
  xs: ms(4),
  sm: ms(8),
  md: ms(12),
  lg: ms(16),
  xl: ms(20),
  '2xl': ms(24),
  '3xl': ms(32),
  '4xl': ms(40),
  '5xl': ms(48),
} as const;

/** --radius is 0.875rem (14px); the other steps follow the web Tailwind config. */
export const BORDER_RADIUS = {
  sm: 10,
  md: 12,
  lg: 14,
  xl: 18,
  '2xl': 22,
  full: 999,
} as const;

/** Corner radius for every button: fully rounded, WhatsApp style. */
export const BUTTON_RADIUS = BORDER_RADIUS.full;

/** Font sizes scale moderately with screen width. */
export const FONT_SIZE = {
  eyebrow: rf(11),
  xs: rf(12),
  sm: rf(14),
  md: rf(16),
  lg: rf(20),
  xl: rf(24),
  '2xl': rf(30),
  '3xl': rf(36),
} as const;

/** Size of round icon buttons (map controls, refresh). */
export const ICON_BUTTON = ms(46);

/**
 * Inter for English and numbers, bundled so text looks the same on every phone,
 * including brands that replace the system font. Loaded in App.tsx; names match those keys.
 * Tamil characters use Noto Sans Tamil at the matching weight (TAMIL_FONTS, applied by GlobalText).
 */
export const FONTS = {
  regular: 'Inter-Regular',
  medium: 'Inter-Medium',
  semiBold: 'Inter-SemiBold',
  bold: 'Inter-Bold',
} as const;

/** Digits of equal width, so counts line up and don't shift as they change. Already set by GlobalText and TextField. */
export const TABULAR_NUMS: TextStyle = { fontVariant: ['tabular-nums'] };

/** Noto Sans Tamil family for each Inter family, so Tamil and English text have the same weight. */
export const TAMIL_FONTS = {
  [FONTS.regular]: 'NotoSansTamil-Regular',
  [FONTS.medium]: 'NotoSansTamil-Medium',
  [FONTS.semiBold]: 'NotoSansTamil-SemiBold',
  [FONTS.bold]: 'NotoSansTamil-Bold',
} as const;

/** Tamil letters look bigger than Latin ones at the same font size, so they're drawn at this share of it. */
export const TAMIL_FONT_SCALE = 0.85;

/** Upper limit for Android's system font-size setting, so very large settings can't break layouts. */
export const MAX_FONT_SCALE = 1.3;

// Shadow colour is the web's oklch(0.2 0.02 260).
const SHADOW_COLOR = '#11161F';

/** shadow-soft: small lift for inputs and secondary buttons. */
export const shadowSoft = {
  shadowColor: SHADOW_COLOR,
  shadowOffset: { width: 0, height: 4 },
  shadowOpacity: 0.08,
  shadowRadius: 12,
  elevation: 2,
};

/** shadow-card: cards and sheets. */
export const shadowCard = {
  shadowColor: SHADOW_COLOR,
  shadowOffset: { width: 0, height: 10 },
  shadowOpacity: 0.12,
  shadowRadius: 20,
  elevation: 4,
};

/** shadow-accent: red glow under primary (gradient) buttons. */
export const shadowAccent = {
  shadowColor: COLORS.accent,
  shadowOffset: { width: 0, height: 8 },
  shadowOpacity: 0.3,
  shadowRadius: 16,
  elevation: 6,
};

/** `.eyebrow` utility: small red uppercase label above a title. */
export const EYEBROW = {
  fontFamily: FONTS.semiBold,
  fontSize: FONT_SIZE.eyebrow,
  letterSpacing: 0.5,
  textTransform: 'uppercase' as const,
  color: COLORS.accent,
};
