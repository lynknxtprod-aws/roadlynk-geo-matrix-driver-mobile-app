import React from "react";
import {
  ActivityIndicator,
  Pressable,
  RefreshControl,
  ScrollView,
  View,
} from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { NavigationProp, useNavigation } from "@react-navigation/native";

import { COLORS } from "../../../constants/theme";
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

  const openBagCount = () => {
    if (!trip) return;
    navigation.navigate("BagCount", {
      tripId: trip.trip.id,
      truckNumber: trip.trip.truckNumber,
    });
  };

  const routeDistance =
    trip?.routeKm == null
      ? null
      : trip.routeKm.toLocaleString(language === "ta" ? "ta-IN" : "en-IN");

  return (
    <View style={styles.root}>
      <ScreenHeader
        title={t("tabs.home")}
        onLogoPress={() => void refresh()}
        logoAccessibilityLabel={t("home.refresh")}
        logoDisabled={isRefreshing}
      />
      {isLoading ? (
        <View style={styles.loading}>
          <ActivityIndicator color={COLORS.accent} />
        </View>
      ) : trip ? (
        <View style={styles.tripPage}>
          <View style={styles.mapArea}>
            <TripMap data={trip} fullPage />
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
                <Pressable
                  accessibilityRole="button"
                  accessibilityLabel={t("home.refresh")}
                  accessibilityState={{ disabled: isRefreshing, busy: isRefreshing }}
                  disabled={isRefreshing}
                  onPress={() => void refresh()}
                  style={styles.refreshButton}
                >
                  {isRefreshing ? (
                    <ActivityIndicator size="small" color={COLORS.text} />
                  ) : (
                    <Ionicons
                      name="refresh-outline"
                      size={20}
                      color={COLORS.text}
                    />
                  )}
                </Pressable>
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

          <Pressable
            accessibilityRole="button"
            accessibilityLabel={t("home.refresh")}
            accessibilityState={{ disabled: isRefreshing, busy: isRefreshing }}
            disabled={isRefreshing}
            onPress={() => void refresh()}
            style={({ pressed }) => [
              styles.routeSummary,
              pressed && styles.routeSummaryPressed,
            ]}
          >
            <View style={styles.routeStops}>
              <View style={styles.routeStop}>
                <View style={styles.routeStopHeading}>
                  <View style={[styles.stopIcon, styles.factoryIcon]}>
                    <Ionicons
                      name="business-outline"
                      size={15}
                      color={COLORS.success}
                    />
                  </View>
                  <GlobalText style={styles.routeLabel}>
                    {t("trip.factory")}
                  </GlobalText>
                </View>
                <GlobalText style={styles.routeName} numberOfLines={1}>
                  {trip.factory.name || t("trip.factory")}
                </GlobalText>
              </View>

              <View style={styles.routeDistance}>
                <View style={styles.routeDistanceValue}>
                  <GlobalText style={styles.routeDistanceNumber}>
                    {routeDistance ?? "—"}
                  </GlobalText>
                  {routeDistance !== null && (
                    <GlobalText style={styles.routeDistanceUnit}>km</GlobalText>
                  )}
                </View>
              </View>

              <View style={[styles.routeStop, styles.destinationStop]}>
                <View style={styles.routeStopHeading}>
                  <View style={[styles.stopIcon, styles.dealerIcon]}>
                    <Ionicons
                      name="location-outline"
                      size={15}
                      color={COLORS.accent}
                    />
                  </View>
                  <GlobalText style={styles.routeLabel}>
                    {t("trip.destination")}
                  </GlobalText>
                </View>
                <GlobalText style={styles.routeName} numberOfLines={1}>
                  {trip.dealer?.name || t("trip.destination")}
                </GlobalText>
              </View>
            </View>
          </Pressable>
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
