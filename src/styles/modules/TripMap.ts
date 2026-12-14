import { StyleSheet } from 'react-native';

import { BORDER_RADIUS, COLORS, FONT_SIZE, ICON_BUTTON, SPACING, shadowCard, BUTTON_RADIUS } from '../../constants/theme';
import { rh } from '../../constants/responsive';

export const styles = StyleSheet.create({
  container: {
    overflow: 'hidden',
    backgroundColor: COLORS.muted,
  },
  card: {
    height: rh(340),
    borderRadius: BORDER_RADIUS.xl,
    borderWidth: 1,
    borderColor: COLORS.border,
  },
  fullPage: {
    flex: 1,
  },
  map: {
    flex: 1,
  },
  pin: {
    width: 16,
    height: 16,
    borderRadius: 8,
    borderWidth: 3,
    borderColor: COLORS.white,
    // Margin leaves room for the shadow inside the marker bitmap.
    margin: 4,
    elevation: 3,
  },
  bagMarker: {
    alignItems: 'center',
  },
  bagIcon: {
    width: 34,
    height: 34,
    borderRadius: 17,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: COLORS.accent,
    borderWidth: 2,
    borderColor: COLORS.white,
  },
  // Long enough to lift the icon clear of the truck marker (20 dp radius).
  bagStem: {
    width: 3,
    height: 22,
    backgroundColor: COLORS.accent,
  },
  truckHalo: {
    width: 40,
    height: 40,
    borderRadius: 20,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: 'rgba(37, 99, 235, 0.25)',
  },
  truck: {
    width: 28,
    height: 28,
    borderRadius: 14,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: COLORS.info,
    borderWidth: 3,
    borderColor: COLORS.white,
  },
  overlay: {
    ...StyleSheet.absoluteFill,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: COLORS.muted,
  },
  message: {
    fontSize: FONT_SIZE.sm,
    color: COLORS.textMuted,
    textAlign: 'center',
    paddingHorizontal: SPACING.lg,
  },
  // Map controls: the recenter button at the bottom right. Zoom is by gesture (pinch / double-tap).
  controls: {
    position: 'absolute',
    right: SPACING.md,
    bottom: SPACING.lg,
    gap: SPACING.md,
    alignItems: 'center',
  },
  roundButton: {
    width: ICON_BUTTON,
    height: ICON_BUTTON,
    borderRadius: BUTTON_RADIUS,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: COLORS.card,
    ...shadowCard,
  },
  locateButton: {
    position: 'absolute',
    top: SPACING.md,
    right: SPACING.md,
  },
  recenterActive: {
    backgroundColor: COLORS.info,
  },
  controlPressed: {
    opacity: 0.6,
  },
  controlDisabled: {
    opacity: 0.4,
  },
  banner: {
    position: 'absolute',
    top: SPACING.sm,
    left: SPACING.sm,
    right: SPACING.sm,
    paddingVertical: SPACING.xs,
    paddingHorizontal: SPACING.md,
    borderRadius: BORDER_RADIUS.md,
    backgroundColor: 'rgba(17, 19, 22, 0.75)',
  },
  bannerText: {
    fontSize: FONT_SIZE.xs,
    color: COLORS.white,
    textAlign: 'center',
  },
  fullPageBanner: {
    position: 'absolute',
    bottom: SPACING.md,
    left: SPACING.sm,
    right: ICON_BUTTON + SPACING.md * 2, // leave room for the map controls
    paddingVertical: SPACING.xs,
    paddingHorizontal: SPACING.md,
    borderRadius: BORDER_RADIUS.md,
    backgroundColor: 'rgba(17, 19, 22, 0.75)',
  },
});
