import { StyleSheet } from 'react-native';

import { BORDER_RADIUS, COLORS, FONT_SIZE, SPACING } from '../../constants/theme';
import { rh } from '../../constants/responsive';

export const styles = StyleSheet.create({
  container: {
    height: rh(340),
    borderRadius: BORDER_RADIUS.xl,
    overflow: 'hidden',
    borderWidth: 1,
    borderColor: COLORS.border,
    backgroundColor: COLORS.muted,
  },
  webview: {
    flex: 1,
    backgroundColor: COLORS.muted,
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
});
