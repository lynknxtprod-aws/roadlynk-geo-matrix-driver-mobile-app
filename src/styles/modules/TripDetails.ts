import { StyleSheet } from 'react-native';

import { BORDER_RADIUS, COLORS, FONTS, FONT_SIZE, SPACING } from '../../constants/theme';
import { ms } from '../../constants/responsive';

export const styles = StyleSheet.create({
  card: {
    gap: SPACING.md,
  },
  cardHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  cardTitle: {
    fontSize: FONT_SIZE.md,
    fontFamily: FONTS.semiBold,
  },
  badge: {
    fontSize: FONT_SIZE.xs,
    fontFamily: FONTS.semiBold,
    color: COLORS.accent,
    backgroundColor: COLORS.accentSoft,
    paddingHorizontal: SPACING.sm,
    paddingVertical: 2,
    borderRadius: BORDER_RADIUS.full,
    overflow: 'hidden',
  },
  stopRow: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: SPACING.md,
  },
  stopDot: {
    width: ms(12),
    height: ms(12),
    borderRadius: ms(6),
    marginTop: ms(4),
  },
  stopConnector: {
    width: 2,
    height: SPACING.md,
    marginLeft: ms(5),
    marginVertical: -SPACING.sm,
    backgroundColor: COLORS.border,
  },
  stopText: {
    flex: 1,
  },
  stopLabel: {
    fontSize: FONT_SIZE.xs,
    color: COLORS.textMuted,
  },
  stopName: {
    fontSize: FONT_SIZE.sm,
    fontFamily: FONTS.medium,
  },
  statsRow: {
    flexDirection: 'row',
    borderTopWidth: 1,
    borderTopColor: COLORS.borderSoft,
    paddingTop: SPACING.md,
  },
  stat: {
    flex: 1,
  },
  statValue: {
    fontSize: FONT_SIZE.md,
    fontFamily: FONTS.semiBold,
  },
  statLabel: {
    fontSize: FONT_SIZE.xs,
    color: COLORS.textMuted,
  },
  statusRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: SPACING.sm,
  },
  status: {
    fontSize: FONT_SIZE.xs,
    fontFamily: FONTS.semiBold,
    color: COLORS.success,
    backgroundColor: COLORS.successSoft,
    paddingHorizontal: SPACING.sm,
    paddingVertical: 2,
    borderRadius: BORDER_RADIUS.full,
    overflow: 'hidden',
  },
  statusWarn: {
    color: COLORS.warning,
    backgroundColor: 'rgba(217, 119, 6, 0.10)',
  },
  coords: {
    fontSize: FONT_SIZE.md,
    fontFamily: FONTS.medium,
  },
  muted: {
    fontSize: FONT_SIZE.xs,
    color: COLORS.textMuted,
  },
});
