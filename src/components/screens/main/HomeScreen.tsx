import React, { useCallback, useRef, useState } from 'react';
import { ActivityIndicator, RefreshControl, ScrollView, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { NavigationProp, useFocusEffect, useNavigation } from '@react-navigation/native';

import { COLORS } from '../../../constants/theme';
import { useAuth } from '../../../context/AuthContext';
import { useCurrentTrip } from '../../../hooks/useCurrentTrip';
import type { RootStackParamList } from '../../../navigation/MainNavigator';
import { styles } from '../../../styles/main/HomeScreen';
import { GlobalText } from '../../GlobalText';
import { ScreenHeader } from '../../modules/ScreenHeader';
import { TripDetails } from '../../modules/TripDetails';
import { Button } from '../../primitives/Button';
import { Card } from '../../primitives/Card';

/** Home tab: the driver's current trip, refreshed every 30 seconds. */
export const HomeScreen = () => {
  const navigation = useNavigation<NavigationProp<RootStackParamList>>();
  const { session } = useAuth();
  const { trip, isLoading, error, updatedAt, refresh } = useCurrentTrip();
  const [pulling, setPulling] = useState(false);

  // Refresh when coming back from the bag-count form so the prompt disappears at once.
  const firstFocus = useRef(true);
  useFocusEffect(
    useCallback(() => {
      if (firstFocus.current) firstFocus.current = false;
      else refresh();
    }, [refresh]),
  );

  const onPull = async () => {
    setPulling(true);
    await refresh();
    setPulling(false);
  };

  const openBagCount = () => {
    if (!trip) return;
    navigation.navigate('BagCount', { tripId: trip.trip.id, truckNumber: trip.trip.truckNumber });
  };

  return (
    <View style={styles.root}>
      <ScreenHeader eyebrow="Driver" title={`Welcome, ${session?.driver.driverName ?? ''}`} />
      <ScrollView
        contentContainerStyle={styles.content}
        refreshControl={<RefreshControl refreshing={pulling} onRefresh={onPull} tintColor={COLORS.accent} />}
      >
        {isLoading ? (
          <View style={styles.loading}>
            <ActivityIndicator color={COLORS.accent} />
          </View>
        ) : (
          <>
            {!!error && (
              <View style={styles.errorBanner}>
                <Ionicons name="cloud-offline-outline" size={16} color={COLORS.destructive} />
                <GlobalText style={styles.errorText}>{error}</GlobalText>
              </View>
            )}

            {trip?.trip.bagCountPending && (
              <Card style={styles.bagCard}>
                <View style={styles.bagHeader}>
                  <View style={styles.bagIcon}>
                    <Ionicons name="cube-outline" size={22} color={COLORS.accent} />
                  </View>
                  <View style={styles.bagText}>
                    <GlobalText style={styles.bagTitle}>Bag count required</GlobalText>
                    <GlobalText style={styles.bagSubtitle}>
                      Your truck is close to its permitted distance. Please enter the bag count.
                    </GlobalText>
                  </View>
                </View>
                <Button title="Enter bag count" onPress={openBagCount} />
              </Card>
            )}

            {trip ? (
              <TripDetails data={trip} />
            ) : (
              <Card style={styles.emptyCard}>
                <View style={styles.iconChip}>
                  <Ionicons name="bus-outline" size={24} color={COLORS.accent} />
                </View>
                <GlobalText style={styles.emptyTitle}>No active trip</GlobalText>
                <GlobalText style={styles.emptyText}>
                  You don&apos;t have a trip assigned right now. This screen updates automatically.
                </GlobalText>
              </Card>
            )}

            {!!updatedAt && (
              <GlobalText style={styles.updatedAt}>
                Last updated {updatedAt.toLocaleTimeString()} · refreshes every 30s
              </GlobalText>
            )}
          </>
        )}
      </ScrollView>
    </View>
  );
};
