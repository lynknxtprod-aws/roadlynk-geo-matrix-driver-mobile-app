import React, { useState } from "react";
import {
  ActivityIndicator,
  RefreshControl,
  ScrollView,
  View,
} from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { NavigationProp, useNavigation } from "@react-navigation/native";

import { COLORS } from "../../../constants/theme";
import { useAuth } from "../../../context/AuthContext";
import { useToast } from "../../../context/ToastContext";
import { useCurrentTrip } from "../../../hooks/useCurrentTrip";
import type { RootStackParamList } from "../../../navigation/MainNavigator";
import { getErrorMessage } from "../../../services/api";
import { submitUnloadingCompleted } from "../../../services/trips";
import { styles } from "../../../styles/main/HomeScreen";
import { GlobalText } from "../../GlobalText";
import { ConfirmationModal } from "../../modules/ConfirmationModal";
import { ScreenHeader } from "../../modules/ScreenHeader";
import { TripDetails, TripLocationDetails } from "../../modules/TripDetails";
import { TripMap } from "../../modules/TripMap";
import { Button } from "../../primitives/Button";
import { Card } from "../../primitives/Card";

/** Home tab: the driver's current trip with live War Room updates. */
export const HomeScreen = () => {
  const navigation = useNavigation<NavigationProp<RootStackParamList>>();
  const { session } = useAuth();
  const { showToast } = useToast();
  const {
    trip,
    location,
    isLoading,
    isRefreshing,
    refresh,
    error,
    connectionStatus,
    lastUpdatedAt,
  } = useCurrentTrip(session?.driver.companyId);
  const [isSubmittingUnloading, setIsSubmittingUnloading] = useState(false);
  const [confirmUnloadingVisible, setConfirmUnloadingVisible] = useState(false);
  const [unloadingCompletedTripId, setUnloadingCompletedTripId] = useState<string | null>(null);

  const openBagCount = () => {
    if (!trip) return;
    navigation.navigate("BagCount", {
      tripId: trip.trip.id,
      truckNumber: trip.trip.truckNumber,
    });
  };

  const completeUnloading = async () => {
    if (!trip || isSubmittingUnloading) return;

    setIsSubmittingUnloading(true);
    try {
      await submitUnloadingCompleted(trip.trip.id);
      setUnloadingCompletedTripId(trip.trip.id);
      setConfirmUnloadingVisible(false);
      showToast({
        type: "success",
        title: "Unloading completed",
        message: "The trip has been updated.",
      });
    } catch (e) {
      showToast({
        type: "error",
        message: getErrorMessage(e, "Could not update unloading status. Please try again."),
      });
    } finally {
      setIsSubmittingUnloading(false);
    }
  };

  return (
    <View style={styles.root}>
      <ScreenHeader
        eyebrow="Driver"
        title={`Welcome, ${session?.driver.driverName ?? ""}`}
      />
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
        {isLoading ? (
          <View style={styles.loading}>
            <ActivityIndicator color={COLORS.accent} />
          </View>
        ) : (
          <>
            {!!error && (
              <View style={styles.errorBanner}>
                <Ionicons
                  name="cloud-offline-outline"
                  size={16}
                  color={COLORS.destructive}
                />
                <GlobalText style={styles.errorText}>{error}</GlobalText>
              </View>
            )}
            {trip && connectionStatus !== "connected" && !error && (
              <GlobalText style={styles.updatedAt}>
                {connectionStatus === "reconnecting"
                  ? "Reconnecting to live trip updates…"
                  : "Connecting to live trip updates…"}
              </GlobalText>
            )}

            {trip?.trip.bagCountPending && (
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
                      Bag count required
                    </GlobalText>
                    <GlobalText style={styles.bagSubtitle}>
                      Your truck is close to its permitted distance. Please
                      enter the bag count.
                    </GlobalText>
                  </View>
                </View>
                <Button title="Enter bag count" onPress={openBagCount} />
              </Card>
            )}

            {trip ? (
              <>
                <TripDetails data={trip} />
                {trip.trip.unloadingCompleted === false && unloadingCompletedTripId !== trip.trip.id && (
                  <Button
                    title="Unloading completed"
                    onPress={() => setConfirmUnloadingVisible(true)}
                    loading={isSubmittingUnloading}
                  />
                )}
              </>
            ) : (
              <>
                {!!location && (
                  <>
                    <TripMap
                      data={{
                        factory: { name: "", location: null },
                        dealer: null,
                        route: [],
                        position: location,
                      }}
                    />
                    <TripLocationDetails position={location} />
                  </>
                )}
                <Card style={styles.emptyCard}>
                  <View style={styles.iconChip}>
                    <Ionicons
                      name="bus-outline"
                      size={24}
                      color={COLORS.accent}
                    />
                  </View>
                  <GlobalText style={styles.emptyTitle}>
                    No active trip
                  </GlobalText>
                  <GlobalText style={styles.emptyText}>
                    You don&apos;t have a trip assigned right now.
                  </GlobalText>
                </Card>
              </>
            )}

            {!!lastUpdatedAt && connectionStatus === "connected" && (
              <GlobalText style={styles.updatedAt}>
                Live updates · last received {lastUpdatedAt.toLocaleTimeString()}
              </GlobalText>
            )}
          </>
        )}
      </ScrollView>
      <ConfirmationModal
        visible={confirmUnloadingVisible}
        title="Confirm unloading completed?"
        message="Confirm that unloading for this trip is complete."
        confirmText="Yes"
        cancelText="No"
        loading={isSubmittingUnloading}
        onConfirm={completeUnloading}
        onCancel={() => setConfirmUnloadingVisible(false)}
      />
    </View>
  );
};
