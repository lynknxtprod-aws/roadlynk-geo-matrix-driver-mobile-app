import React, { useCallback, useEffect, useState } from "react";
import {
  ActivityIndicator,
  Pressable,
  RefreshControl,
  ScrollView,
  StyleProp,
  StyleSheet,
  View,
  ViewStyle,
} from "react-native";
import { Ionicons, MaterialCommunityIcons } from "@expo/vector-icons";
import { GestureDetector, usePanGesture } from "react-native-gesture-handler";
import {
  NavigationProp,
  useFocusEffect,
  useNavigation,
} from "@react-navigation/native";

import { BORDER_RADIUS, COLORS, SPACING } from "../../../constants/theme";
import { useAuth } from "../../../context/AuthContext";
import { useLanguage } from "../../../context/LanguageContext";
import { useCurrentTrip } from "../../../hooks/useCurrentTrip";
import { localizeKnownText } from "../../../i18n/translations";
import type { RootStackParamList } from "../../../navigation/MainNavigator";
import { styles } from "../../../styles/main/HomeScreen";
import { GlobalText } from "../../GlobalText";
import { ScreenHeader } from "../../modules/ScreenHeader";
import { TripMap } from "../../modules/TripMap";
import { Button } from "../../primitives/Button";
import { Card } from "../../primitives/Card";

/** "5 Dec, 3:42 pm" in the app language; null for a missing or invalid time. */
const formatDateTime = (iso: string | null | undefined, language: string) => {
  if (!iso) return null;
  const date = new Date(iso);
  if (Number.isNaN(date.getTime())) return null;
  return date.toLocaleString(language === "ta" ? "ta-IN" : "en-IN", {
    day: "numeric",
    month: "short",
    hour: "numeric",
    minute: "2-digit",
  });
};

/** A vertical swipe on the trip panel past this distance (dp) or speed (dp/s) opens / closes it. */
const SWIPE_DISTANCE = 24;
const SWIPE_VELOCITY = 500;

/** How long the full-name tooltip stays up. */
const TOOLTIP_MS = 4000;

interface StopSlotProps {
  icon: React.ComponentProps<typeof Ionicons>["name"];
  iconColor: string;
  iconStyle: StyleProp<ViewStyle>;
  label: string;
  name: string;
  onPress: () => void;
}

/** One half of the opened panel: icon tile, label and the name on one line. Tap shows the full name. */
const StopSlot = ({ icon, iconColor, iconStyle, label, name, onPress }: StopSlotProps) => (
  <Pressable
    accessibilityRole="button"
    accessibilityLabel={`${label}: ${name}`}
    onPress={onPress}
    style={({ pressed }) => [styles.stopSlot, pressed && styles.stopSlotPressed]}
  >
    <View style={[styles.stopIcon, iconStyle]}>
      <Ionicons name={icon} size={20} color={iconColor} />
    </View>
    <View style={styles.stopText}>
      <GlobalText style={styles.routeLabel}>{label}</GlobalText>
      <GlobalText style={styles.routeName} numberOfLines={1}>
        {name}
      </GlobalText>
    </View>
  </Pressable>
);

/** How far the rounded trip summary overlaps the bottom of the map. */
const SUMMARY_OVERLAP = BORDER_RADIUS["2xl"];

/** Home tab: the driver's current trip with live War Room updates. */
export const HomeScreen = () => {
  const navigation = useNavigation<NavigationProp<RootStackParamList>>();
  const { session } = useAuth();
  const { language, t } = useLanguage();
  const {
    trip,
    isLoading,
    isRefreshing,
    refresh,
    error,
    connectionStatus,
  } = useCurrentTrip(session?.driver.companyId);
  const displayedError = error ? localizeKnownText(error, language) : null;
  // Bottom trip summary starts collapsed: only the distance shows.
  const [detailsOpen, setDetailsOpen] = useState(false);
  // Full factory/dealer name in a tooltip above the panel (the row shows one line with "…").
  const [tooltip, setTooltip] = useState<"factory" | "dealer" | null>(null);
  const [summaryHeight, setSummaryHeight] = useState(0);
  const toggleTooltip = (which: "factory" | "dealer") =>
    setTooltip((current) => (current === which ? null : which));

  const openDetails = (open: boolean) => {
    setTooltip(null);
    setDetailsOpen(open);
  };

  // Swipe up on the trip panel opens factory | destination, swipe down closes it (no tap toggle).
  const panelSwipe = usePanGesture({
    runOnJS: true,
    activeOffsetY: [-10, 10],
    failOffsetX: [-24, 24],
    onDeactivate: (e) => {
      if (e.canceled) return;
      if (e.translationY < -SWIPE_DISTANCE || e.velocityY < -SWIPE_VELOCITY) {
        openDetails(true);
      } else if (e.translationY > SWIPE_DISTANCE || e.velocityY > SWIPE_VELOCITY) {
        openDetails(false);
      }
    },
  });

  // Leaving the tab (e.g. to Profile) closes the tooltip.
  useFocusEffect(useCallback(() => () => setTooltip(null), []));
  // Tooltip hides by itself after a few seconds (and when the panel closes, see onPress).
  useEffect(() => {
    if (!tooltip) return;
    const timer = setTimeout(() => setTooltip(null), TOOLTIP_MS);
    return () => clearTimeout(timer);
  }, [tooltip]);

  const openBagCount = () => {
    if (!trip) return;
    navigation.navigate("BagCount", {
      tripId: trip.trip.id,
      truckNumber: trip.trip.truckNumber,
    });
  };

  const tripDistance =
    trip?.trip.distanceTravelledKm.toLocaleString(
      language === "ta" ? "ta-IN" : "en-IN",
    ) ?? null;

  // When the truck last left the approved route (from the War Room socket); hidden while null.
  const lastDeviation = formatDateTime(trip?.trip.lastDeviationAt, language);

  return (
    <View style={styles.root}>
      <ScreenHeader
        title={t("tabs.home")}
        onLogoPress={() => void refresh()}
        logoAccessibilityLabel={t("home.refresh")}
        logoDisabled={isRefreshing}
        right={
          <Pressable
            accessibilityRole="button"
            accessibilityLabel={t("home.refresh")}
            accessibilityState={{ disabled: isRefreshing, busy: isRefreshing }}
            disabled={isRefreshing}
            onPress={() => void refresh()}
            hitSlop={4}
            style={({ pressed }) => [
              styles.headerButton,
              pressed && styles.headerButtonPressed,
            ]}
          >
            {isRefreshing ? (
              <ActivityIndicator size="small" color={COLORS.text} />
            ) : (
              <Ionicons name="refresh-outline" size={22} color={COLORS.text} />
            )}
          </Pressable>
        }
      />
      {isLoading ? (
        <View style={styles.loading}>
          <ActivityIndicator color={COLORS.accent} />
        </View>
      ) : trip ? (
        <View style={styles.tripPage}>
          <View style={styles.mapArea}>
            <TripMap data={trip} fullPage bottomInset={SUMMARY_OVERLAP} />
            <View pointerEvents="box-none" style={styles.mapOverlay}>
              <View style={styles.mapToolbar}>
                <View style={styles.dcBadge}>
                  <GlobalText style={styles.dcLabel}>
                    {t("trip.dcNumber")}
                  </GlobalText>
                  <GlobalText style={styles.dcNumber} numberOfLines={1}>
                    {trip.trip.dcNumber || t("trip.notAvailable")}
                  </GlobalText>
                </View>
              </View>

              {connectionStatus !== "connected" && !displayedError && (
                <GlobalText style={styles.connectionStatus}>
                  {connectionStatus === "reconnecting"
                    ? t("home.connectionReconnecting")
                    : t("home.connectionConnecting")}
                </GlobalText>
              )}

              {!!displayedError && (
                <View style={styles.errorBanner}>
                  <Ionicons
                    name="cloud-offline-outline"
                    size={16}
                    color={COLORS.destructive}
                  />
                  <GlobalText style={styles.errorText}>
                    {displayedError}
                  </GlobalText>
                </View>
              )}

              {trip.trip.bagCountPending && (
                <Card style={styles.bagCard}>
                  <View style={styles.bagHeader}>
                    <View style={styles.bagIcon}>
                      <Ionicons
                        name="cube-outline"
                        size={22}
                        color={COLORS.accent}
                      />
                    </View>
                    <View style={styles.bagText}>
                      <GlobalText style={styles.bagTitle}>
                        {t("home.bagRequired")}
                      </GlobalText>
                      <GlobalText style={styles.bagSubtitle}>
                        {t("home.bagSubtitle")}
                      </GlobalText>
                    </View>
                  </View>
                  <Button title={t("home.enterBagCount")} onPress={openBagCount} />
                </Card>
              )}
            </View>
          </View>

          {/* Trip summary: distance always shown; the toggle opens factory | destination below it. */}
          <GestureDetector gesture={panelSwipe}>
            <View
              style={styles.routeSummary}
              onLayout={(e) => setSummaryHeight(e.nativeEvent.layout.height)}
            >
              <View
                accessible
                accessibilityRole="adjustable"
                accessibilityLabel={t(
                  detailsOpen ? "trip.hideDetails" : "trip.showDetails",
                )}
                accessibilityHint={t("trip.swipeHint")}
                accessibilityState={{ expanded: detailsOpen }}
                accessibilityActions={[
                  { name: "increment" },
                  { name: "decrement" },
                  { name: "activate" },
                ]}
                onAccessibilityAction={(e) => {
                  const action = e.nativeEvent.actionName;
                  openDetails(
                    action === "increment" ||
                      (action === "activate" && !detailsOpen),
                  );
                }}
                style={styles.summaryBar}
              >
                <View style={styles.handle} />
                <View style={styles.summaryRow}>
                  <View
                    style={styles.distanceBlock}
                    accessibilityLabel={`${t("trip.travelled")} ${tripDistance ?? "—"} km`}
                  >
                    <MaterialCommunityIcons
                      name="truck-outline"
                      size={28}
                      color={COLORS.text}
                    />
                    <GlobalText style={styles.routeDistanceNumber}>
                      {tripDistance ?? "—"}
                    </GlobalText>
                    {tripDistance !== null && (
                      <GlobalText style={styles.routeDistanceUnit}>km</GlobalText>
                    )}
                  </View>
                </View>
              </View>

              {detailsOpen && (
                <View style={styles.stopsRow}>
                  <StopSlot
                    icon="business-outline"
                    iconColor={COLORS.success}
                    iconStyle={styles.factoryIcon}
                    label={t("trip.factory")}
                    name={trip.factory.name || t("trip.factory")}
                    onPress={() => toggleTooltip("factory")}
                  />
                  <View style={styles.stopDivider} />
                  <StopSlot
                    icon="location-outline"
                    iconColor={COLORS.accent}
                    iconStyle={styles.dealerIcon}
                    label={t("trip.destination")}
                    name={trip.dealer?.name || t("trip.destination")}
                    onPress={() => toggleTooltip("dealer")}
                  />
                </View>
              )}

              {detailsOpen && lastDeviation && (
                <View style={styles.deviationRow}>
                  <View style={styles.deviationIcon}>
                    <Ionicons
                      name="warning-outline"
                      size={20}
                      color={COLORS.warning}
                    />
                  </View>
                  <View style={styles.stopText}>
                    <GlobalText style={styles.routeLabel}>
                      {t("trip.lastDeviation")}
                    </GlobalText>
                    <GlobalText style={styles.routeName} numberOfLines={1}>
                      {lastDeviation}
                    </GlobalText>
                  </View>
                </View>
              )}
            </View>
          </GestureDetector>

          {/* Any tap outside the bubble (map or panel) closes it. */}
          {detailsOpen && tooltip && (
            <Pressable
              accessible={false}
              onPress={() => setTooltip(null)}
              style={StyleSheet.absoluteFill}
            />
          )}
          {detailsOpen && tooltip && (
            <Pressable
              accessibilityRole="button"
              onPress={() => setTooltip(null)}
              style={[
                styles.tooltip,
                tooltip === "factory" ? styles.tooltipLeft : styles.tooltipRight,
                { bottom: summaryHeight + SPACING.sm },
              ]}
            >
              <GlobalText style={styles.tooltipLabel}>
                {t(tooltip === "factory" ? "trip.factory" : "trip.destination")}
              </GlobalText>
              <GlobalText style={styles.tooltipText}>
                {tooltip === "factory"
                  ? trip.factory.name || t("trip.factory")
                  : trip.dealer?.name || t("trip.destination")}
              </GlobalText>
              <View
                style={[
                  styles.tooltipArrow,
                  tooltip === "factory"
                    ? styles.tooltipArrowLeft
                    : styles.tooltipArrowRight,
                ]}
              />
            </Pressable>
          )}
        </View>
      ) : (
        <ScrollView
          contentContainerStyle={styles.content}
          refreshControl={
            <RefreshControl
              refreshing={isRefreshing}
              onRefresh={() => void refresh()}
              tintColor={COLORS.accent}
              colors={[COLORS.accent]}
            />
          }
        >
          {!!displayedError && (
            <View style={styles.errorBanner}>
              <Ionicons
                name="cloud-offline-outline"
                size={16}
                color={COLORS.destructive}
              />
              <GlobalText style={styles.errorText}>{displayedError}</GlobalText>
            </View>
          )}
          <View style={styles.emptyState}>
            <View style={styles.emptyIcon}>
              <Ionicons
                name="bus-outline"
                size={22}
                color={COLORS.textMuted}
              />
            </View>
            <GlobalText style={styles.emptyTitle}>
              {t("home.noActiveTrip")}
            </GlobalText>
          </View>
        </ScrollView>
      )}
    </View>
  );
};
