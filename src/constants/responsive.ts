import { Dimensions, ScaledSize, useWindowDimensions } from 'react-native';

// Designs are drawn for a 390 x 844 screen (iPhone 14).
const BASE_WIDTH = 390;
const BASE_HEIGHT = 844;
// Cap scaling at this width so elements don't look blown up on tablets.
const MAX_TABLET_WIDTH = 480;

// Cached at module load, refreshed when the window size changes.
let cachedWidth = Dimensions.get('window').width;
let cachedHeight = Dimensions.get('window').height;

Dimensions.addEventListener('change', ({ window }: { window: ScaledSize }) => {
  cachedWidth = window.width;
  cachedHeight = window.height;
});

export const { width: SCREEN_WIDTH, height: SCREEN_HEIGHT } = Dimensions.get('window');
export const IS_TABLET = SCREEN_WIDTH >= 600;

export const useResponsive = () => {
  const { width, height } = useWindowDimensions();
  const isTablet = width >= 600;

  return {
    width,
    height,
    scale: width / BASE_WIDTH,
    cappedScale: Math.min(width, MAX_TABLET_WIDTH) / BASE_WIDTH,
    isSmallScreen: width < 375,
    isLargeScreen: width > 414,
    isTablet,
    contentWidth: isTablet ? Math.min(width * 0.7, 600) : width,
  };
};

const widthScale = () => Math.min(cachedWidth, MAX_TABLET_WIDTH) / BASE_WIDTH;

/**
 * Moderate scale: grows/shrinks with screen width, but only by `factor` of the difference,
 * so text and spacing stay readable on small phones and don't balloon on big ones.
 */
export const ms = (size: number, factor = 0.5): number =>
  Math.round(size + (size * widthScale() - size) * factor);

/** Responsive font size (moderately scaled). */
export const rf = (size: number): number => ms(size);

/** Responsive width (horizontal padding, icon sizes, widths). */
export const rw = (size: number): number => Math.round(size * widthScale());

/** Responsive height (vertical spacing). */
export const rh = (size: number): number =>
  Math.round(size * (cachedHeight / (widthScale() * BASE_HEIGHT)));
