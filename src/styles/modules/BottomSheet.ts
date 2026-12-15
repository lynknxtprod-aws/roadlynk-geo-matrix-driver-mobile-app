import { StyleSheet } from 'react-native';

import { ms } from '../../constants/responsive';
import { COLORS, SPACING } from '../../constants/theme';

export const styles = StyleSheet.create({
  root: {
    flex: 1,
    justifyContent: 'flex-end',
    backgroundColor: COLORS.backdrop,
  },
  backdrop: {
    ...StyleSheet.absoluteFill,
  },
  // Bottom padding (safe area) is added in the component.
  sheet: {
    flexShrink: 1,
    width: '100%',
    maxWidth: 560,
    alignSelf: 'center',
    paddingTop: SPACING.md,
    paddingHorizontal: SPACING.xl,
    borderTopLeftRadius: 28,
    borderTopRightRadius: 28,
    overflow: 'hidden',
    backgroundColor: COLORS.card,
  },
  grabber: {
    width: ms(40),
    height: ms(4),
    marginBottom: SPACING.lg,
    borderRadius: ms(2),
    alignSelf: 'center',
    backgroundColor: COLORS.border,
  },
});
