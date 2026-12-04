import { StyleSheet } from "react-native";

import {
  BORDER_RADIUS,
  COLORS,
  FONTS,
  FONT_SIZE,
  shadowCard,
  SPACING,
} from "../../constants/theme";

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
    minHeight: 280,
    alignItems: "center",
    justifyContent: "center",
    gap: SPACING.md,
  },
  emptyIcon: {
    width: 44,
    height: 44,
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
    right: SPACING.md,
    gap: SPACING.sm,
  },
  mapToolbar: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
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
  refreshButton: {
    width: 44,
    height: 44,
    borderRadius: BORDER_RADIUS.full,
    borderWidth: 1,
    borderColor: COLORS.border,
    backgroundColor: COLORS.card,
    alignItems: "center",
    justifyContent: "center",
    ...shadowCard,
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
    width: 44,
    height: 44,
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
    lineHeight: 16,
    color: COLORS.textMuted,
  },
  routeSummary: {
    paddingHorizontal: SPACING.xl,
    paddingVertical: SPACING.lg,
    borderTopWidth: StyleSheet.hairlineWidth,
    borderColor: COLORS.border,
    backgroundColor: COLORS.card,
  },
  routeSummaryPressed: {
    backgroundColor: COLORS.secondary,
  },
  routeStops: {
    flexDirection: "row",
    alignItems: "center",
    gap: SPACING.sm,
  },
  routeStop: {
    flex: 1,
    minWidth: 0,
    gap: SPACING.sm,
  },
  destinationStop: {
    alignItems: "flex-end",
  },
  routeStopHeading: {
    flexDirection: "row",
    alignItems: "center",
    gap: SPACING.xs,
  },
  stopIcon: {
    width: 28,
    height: 28,
    borderRadius: BORDER_RADIUS.full,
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
  routeDistance: {
    alignItems: "center",
    justifyContent: "center",
    minWidth: 88,
    paddingVertical: SPACING.sm,
    paddingHorizontal: SPACING.xs,
    borderRadius: BORDER_RADIUS.lg,
    backgroundColor: COLORS.primary,
  },
  routeDistanceValue: {
    flexDirection: "row",
    alignItems: "baseline",
    gap: 2,
  },
  routeDistanceNumber: {
    fontSize: FONT_SIZE.lg,
    fontFamily: FONTS.bold,
    color: COLORS.textOnPrimary,
  },
  routeDistanceUnit: {
    fontSize: FONT_SIZE.xs,
    fontFamily: FONTS.semiBold,
    color: COLORS.textOnPrimary,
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
