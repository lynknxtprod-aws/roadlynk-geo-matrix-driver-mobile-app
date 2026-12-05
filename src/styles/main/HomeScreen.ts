import { StyleSheet } from "react-native";

import {
  BORDER_RADIUS,
  COLORS,
  FONTS,
  FONT_SIZE,
  ICON_BUTTON,
  shadowCard,
  SPACING,
  BUTTON_RADIUS,
} from "../../constants/theme";
import { ms, rf } from '../../constants/responsive';

export const styles = StyleSheet.create({
  root: {
    flex: 1,
    backgroundColor: COLORS.bg,
  },
  content: {
    flexGrow: 1,
    padding: SPACING.xl,
    gap: SPACING.lg,
  },
  loading: {
    flex: 1,
    alignItems: "center",
    justifyContent: "center",
  },
  emptyState: {
    flex: 1,
    minHeight: ms(280),
    alignItems: "center",
    justifyContent: "center",
    gap: SPACING.md,
  },
  emptyIcon: {
    width: ms(44),
    height: ms(44),
    borderRadius: BORDER_RADIUS.full,
    backgroundColor: COLORS.secondary,
    alignItems: "center",
    justifyContent: "center",
  },
  emptyTitle: {
    fontSize: FONT_SIZE.md,
    fontFamily: FONTS.medium,
    textAlign: "center",
  },
  tripPage: {
    flex: 1,
    minHeight: 0,
  },
  mapArea: {
    flex: 1,
    minHeight: 0,
    backgroundColor: COLORS.muted,
  },
  mapOverlay: {
    position: "absolute",
    top: SPACING.md,
    left: SPACING.md,
    right: ICON_BUTTON + SPACING.md * 2, // keep clear of the map's locate button
    gap: SPACING.sm,
  },
  mapToolbar: {
    flexDirection: "row",
    alignItems: "center",
    alignSelf: "flex-start",
  },
  dcBadge: {
    maxWidth: "78%",
    paddingVertical: SPACING.sm,
    paddingHorizontal: SPACING.md,
    borderRadius: BORDER_RADIUS.md,
    borderWidth: 1,
    borderColor: COLORS.border,
    backgroundColor: COLORS.card,
    gap: 2,
    ...shadowCard,
  },
  dcLabel: {
    fontSize: FONT_SIZE.xs,
    color: COLORS.textMuted,
  },
  dcNumber: {
    fontSize: FONT_SIZE.md,
    fontFamily: FONTS.semiBold,
  },
  connectionStatus: {
    alignSelf: "flex-start",
    paddingVertical: SPACING.xs,
    paddingHorizontal: SPACING.sm,
    borderRadius: BORDER_RADIUS.sm,
    backgroundColor: COLORS.card,
    color: COLORS.textMuted,
    fontSize: FONT_SIZE.xs,
  },
  bagCard: {
    gap: SPACING.md,
    borderWidth: 1,
    borderColor: COLORS.accentRing,
  },
  bagHeader: {
    flexDirection: "row",
    alignItems: "center",
    gap: SPACING.md,
  },
  bagIcon: {
    width: ms(44),
    height: ms(44),
    borderRadius: BORDER_RADIUS.md,
    backgroundColor: COLORS.accentSoft,
    alignItems: "center",
    justifyContent: "center",
  },
  bagText: {
    flex: 1,
    gap: 2,
  },
  bagTitle: {
    fontSize: FONT_SIZE.md,
    fontFamily: FONTS.semiBold,
  },
  bagSubtitle: {
    fontSize: FONT_SIZE.xs,
    lineHeight: rf(16),
    color: COLORS.textMuted,
  },
  // Bottom trip summary (white sheet, sits just above the dark tab bar).
  routeSummary: {
    backgroundColor: COLORS.card,
    borderTopLeftRadius: BORDER_RADIUS["2xl"],
    borderTopRightRadius: BORDER_RADIUS["2xl"],
    marginTop: -BORDER_RADIUS["2xl"], // overlap the map so the rounded corners sit on it
    overflow: "hidden",
    ...shadowCard,
  },
  summaryBar: {
    paddingHorizontal: SPACING.xl,
    paddingTop: SPACING.sm,
    paddingBottom: SPACING.md,
    gap: SPACING.sm,
  },
  summaryBarPressed: {
    opacity: 0.7,
  },
  handle: {
    alignSelf: "center",
    width: ms(44),
    height: ms(5),
    borderRadius: ms(3),
    backgroundColor: COLORS.input,
  },
  summaryRow: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    gap: SPACING.md,
  },
  // Lorry icon + distance, on the left.
  distanceBlock: {
    flexDirection: "row",
    alignItems: "center",
    gap: SPACING.sm,
  },
  routeDistanceNumber: {
    fontSize: FONT_SIZE.xl,
    fontFamily: FONTS.bold,
    color: COLORS.text,
    marginLeft: SPACING.xs,
  },
  routeDistanceUnit: {
    fontSize: FONT_SIZE.md,
    color: COLORS.textMuted,
  },
  toggle: {
    width: ms(38),
    height: ms(38),
    borderRadius: BUTTON_RADIUS,
    backgroundColor: COLORS.secondary,
    borderWidth: 1,
    borderColor: COLORS.border,
    alignItems: "center",
    justifyContent: "center",
  },
  // Opened: factory | destination, two halves with a divider.
  stopsRow: {
    flexDirection: "row",
    alignItems: "center",
    paddingHorizontal: SPACING.xl,
    paddingVertical: SPACING.lg,
    borderTopWidth: StyleSheet.hairlineWidth,
    borderTopColor: COLORS.border,
  },
  stopSlot: {
    flex: 1,
    minWidth: 0,
    flexDirection: "row",
    alignItems: "center",
    gap: SPACING.md,
  },
  stopSlotPressed: {
    opacity: 0.6,
  },
  // Full stop name, floating just above the panel over the map.
  tooltip: {
    position: "absolute",
    maxWidth: "70%",
    paddingVertical: SPACING.sm,
    paddingHorizontal: SPACING.md,
    borderRadius: BORDER_RADIUS.md,
    backgroundColor: COLORS.tabBar,
    gap: 2,
    elevation: 6,
  },
  tooltipLeft: {
    left: SPACING.lg,
  },
  tooltipRight: {
    right: SPACING.lg,
  },
  tooltipLabel: {
    fontSize: FONT_SIZE.xs,
    color: COLORS.tabInactive,
  },
  tooltipText: {
    fontSize: FONT_SIZE.sm,
    fontFamily: FONTS.semiBold,
    lineHeight: rf(19),
    color: COLORS.white,
  },
  // Small rotated square under the bubble, pointing at the tapped half.
  tooltipArrow: {
    position: "absolute",
    bottom: -ms(5),
    width: ms(10),
    height: ms(10),
    backgroundColor: COLORS.tabBar,
    transform: [{ rotate: "45deg" }],
  },
  tooltipArrowLeft: {
    left: ms(22),
  },
  tooltipArrowRight: {
    right: ms(22),
  },
  stopDivider: {
    width: StyleSheet.hairlineWidth * 2,
    alignSelf: "stretch",
    marginHorizontal: SPACING.md,
    backgroundColor: COLORS.border,
  },
  stopText: {
    flex: 1,
    minWidth: 0,
    gap: 2,
  },
  stopIcon: {
    width: ms(42),
    height: ms(42),
    borderRadius: BORDER_RADIUS.md,
    alignItems: "center",
    justifyContent: "center",
  },
  // Opened, only when the truck has left the approved route at some point.
  deviationRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: SPACING.md,
    paddingHorizontal: SPACING.xl,
    paddingVertical: SPACING.md,
    borderTopWidth: StyleSheet.hairlineWidth,
    borderTopColor: COLORS.border,
    backgroundColor: COLORS.warningSoft,
  },
  deviationIcon: {
    width: ms(42),
    height: ms(42),
    borderRadius: BORDER_RADIUS.md,
    backgroundColor: COLORS.card,
    alignItems: "center",
    justifyContent: "center",
  },
  factoryIcon: {
    backgroundColor: COLORS.successSoft,
  },
  dealerIcon: {
    backgroundColor: COLORS.accentSoft,
  },
  routeLabel: {
    fontSize: FONT_SIZE.xs,
    color: COLORS.textMuted,
  },
  routeName: {
    fontSize: FONT_SIZE.sm,
    fontFamily: FONTS.semiBold,
    color: COLORS.text,
  },
  // Header actions (bell, refresh).
  headerButton: {
    width: ms(42),
    height: ms(42),
    borderRadius: BUTTON_RADIUS,
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: COLORS.card,
    borderWidth: 1,
    borderColor: COLORS.border,
  },
  headerButtonPressed: {
    backgroundColor: COLORS.secondary,
  },
  alertDot: {
    position: "absolute",
    top: ms(9),
    right: ms(10),
    width: ms(9),
    height: ms(9),
    borderRadius: ms(5),
    backgroundColor: COLORS.accent,
    borderWidth: 1.5,
    borderColor: COLORS.card,
  },
  errorBanner: {
    flexDirection: "row",
    alignItems: "center",
    gap: SPACING.sm,
    padding: SPACING.md,
    borderRadius: BORDER_RADIUS.md,
    backgroundColor: COLORS.destructiveSoft,
  },
  errorText: {
    flex: 1,
    fontSize: FONT_SIZE.sm,
    color: COLORS.destructive,
  },
});
