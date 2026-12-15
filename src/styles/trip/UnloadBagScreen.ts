import { StyleSheet } from 'react-native';

import { ms, rf } from '../../constants/responsive';
import { BORDER_RADIUS, COLORS, FONTS, FONT_SIZE, SPACING } from '../../constants/theme';

export const styles = StyleSheet.create({
  header: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: SPACING.md,
    marginBottom: SPACING.lg,
  },
  headerText: {
    flex: 1,
    gap: 2,
  },
  title: {
    fontSize: rf(17),
    lineHeight: rf(24),
    fontFamily: FONTS.bold,
  },
  subtitle: {
    fontSize: rf(13),
    color: COLORS.textMuted,
  },
  closeButton: {
    width: ms(32),
    height: ms(32),
    borderRadius: ms(16),
    overflow: 'hidden',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: COLORS.muted,
  },
  // Lets the sheet shrink and scroll when the keyboard is open.
  scroll: {
    flexGrow: 0,
    flexShrink: 1,
    marginHorizontal: -SPACING.xs,
  },
  // Room for the input's focus ring, which is drawn outside its box.
  form: {
    gap: SPACING.lg,
    padding: SPACING.xs,
  },
  countInput: {
    fontSize: rf(18),
    fontFamily: FONTS.bold,
  },
  pressed: {
    opacity: 0.6,
  },
  photoSection: {
    gap: SPACING.sm,
  },
  photoLabel: {
    fontSize: FONT_SIZE.xs,
    fontFamily: FONTS.semiBold,
    color: COLORS.textMuted,
  },
  photo: {
    width: '100%',
    height: ms(150),
    borderRadius: BORDER_RADIUS.md,
    backgroundColor: COLORS.muted,
  },
  button: {
    borderRadius: BORDER_RADIUS.md,
  },
  formError: {
    fontSize: FONT_SIZE.sm,
    color: COLORS.destructive,
  },
  confirm: {
    marginTop: SPACING.lg,
    borderRadius: BORDER_RADIUS.md,
  },
});
