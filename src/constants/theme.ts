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
  textOnAccent: '#FCFCFC', // --accent-foreground

  // Borders
  border: '#E2E3E6', // --border
  borderSoft: 'rgba(226, 227, 230, 0.7)', // border/70
  input: '#DCDDE0', // --input

  // Semantic
  destructive: '#E7000B', // --destructive
  destructiveSoft: 'rgba(231, 0, 11, 0.08)',
  success: '#059669', // emerald-600
  successSoft: '#ECFDF5', // emerald-50
  warning: '#D97706',
  info: '#2563EB',

  white: '#FFFFFF',
} as const;

/** --gradient-accent: the red fill used for primary actions and the active nav item. */
export const ACCENT_GRADIENT = {
  colors: ['#ED322F', '#C2152F'] as const,
  start: { x: 0, y: 0 },
  end: { x: 1, y: 1 }, // 135deg
};

export const SPACING = {
  xs: 4,
  sm: 8,
  md: 12,
  lg: 16,
  xl: 20,
  '2xl': 24,
  '3xl': 32,
  '4xl': 40,
  '5xl': 48,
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

export const FONT_SIZE = {
  eyebrow: 11,
  xs: 12,
  sm: 14,
  md: 16,
  lg: 20,
  xl: 24,
  '2xl': 30,
} as const;

/** IBM Plex Sans for UI text, Poppins for the logo wordmark (same as the web apps). */
export const FONTS = {
  regular: 'IBMPlexSans_400Regular',
  medium: 'IBMPlexSans_500Medium',
  semiBold: 'IBMPlexSans_600SemiBold',
  bold: 'IBMPlexSans_700Bold',
  logo: 'Poppins_700Bold',
  logoSemiBold: 'Poppins_600SemiBold',
} as const;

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
  letterSpacing: 2,
  textTransform: 'uppercase' as const,
  color: COLORS.accent,
};
