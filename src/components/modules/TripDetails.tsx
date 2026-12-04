import React from 'react';
import { View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';

import { COLORS } from '../../constants/theme';
import type { DriverTrip, LatLng } from '../../services/trips';
import { styles } from '../../styles/modules/TripDetails';
import { GlobalText } from '../GlobalText';
import { Card } from '../primitives/Card';
import { TripMap } from './TripMap';

const formatCoords = (loc: LatLng | null | undefined) =>
  loc ? `${loc.lat.toFixed(5)}, ${loc.lng.toFixed(5)}` : 'Not available';

const ROUTE_STATUS_LABEL: Record<string, string> = {
  on_route: 'On route',
  deviated: 'Off route',
};

const StopRow = ({ color, label, name, location }: { color: string; label: string; name: string | null; location: LatLng | null }) => (
  <View style={styles.stopRow}>
    <View style={[styles.stopDot, { backgroundColor: color }]} />
    <View style={styles.stopText}>
      <GlobalText style={styles.stopLabel}>{label}</GlobalText>
      <GlobalText style={styles.stopName} numberOfLines={2}>
        {name ?? formatCoords(location)}
      </GlobalText>
    </View>
  </View>
);

/** Map + journey card (+ live location when known) for a trip. */
export const TripLocationDetails = ({
  position,
}: {
  position: DriverTrip["position"];
}) => {
  if (!position) return null;

  return (
    <Card style={styles.card}>
      <View style={styles.cardHeader}>
        <GlobalText style={styles.cardTitle}>Current location</GlobalText>
        <Ionicons name="navigate" size={18} color={COLORS.info} />
      </View>
      <GlobalText style={styles.coords}>{formatCoords(position)}</GlobalText>
      <View style={styles.statsRow}>
        <View style={styles.stat}>
          <GlobalText style={styles.statValue}>
            {position.speedKmph != null ? `${position.speedKmph} km/h` : "—"}
          </GlobalText>
          <GlobalText style={styles.statLabel}>Speed</GlobalText>
        </View>
        <View style={styles.stat}>
          <GlobalText style={styles.statValue}>
            {position.heading != null ? `${position.heading}°` : "—"}
          </GlobalText>
          <GlobalText style={styles.statLabel}>Heading</GlobalText>
        </View>
      </View>
      <GlobalText style={styles.muted}>
        Recorded {position.at ? new Date(position.at).toLocaleString() : "—"}
      </GlobalText>
      <GlobalText style={styles.muted}>
        Received {position.receivedAt ? new Date(position.receivedAt).toLocaleString() : "—"}
      </GlobalText>
      {!!position.provider && <GlobalText style={styles.muted}>{position.provider}</GlobalText>}
    </Card>
  );
};

/** Map + journey card (+ live location when known) for a trip. */
export const TripDetails = ({ data }: { data: DriverTrip }) => {
  const { trip, factory, dealer, position, routeKm } = data;
  const status = trip.routeStatus ? (ROUTE_STATUS_LABEL[trip.routeStatus] ?? trip.routeStatus.replace(/_/g, ' ')) : null;

  return (
    <>
      <TripMap data={data} />

      <Card style={styles.card}>
        <View style={styles.cardHeader}>
          <GlobalText style={styles.cardTitle}>Trip journey</GlobalText>
          {!!trip.truckNumber && <GlobalText style={styles.badge}>{trip.truckNumber}</GlobalText>}
        </View>
        <StopRow color={COLORS.success} label="Start" name={factory.name} location={factory.location} />
        <View style={styles.stopConnector} />
        <StopRow color={COLORS.accent} label="Destination" name={dealer?.name ?? null} location={dealer?.location ?? null} />

        <View style={styles.statsRow}>
          <View style={styles.stat}>
            <GlobalText style={styles.statValue}>{routeKm != null ? `${routeKm} km` : '—'}</GlobalText>
            <GlobalText style={styles.statLabel}>Route</GlobalText>
          </View>
          {trip.distanceTravelledKm != null && (
            <View style={styles.stat}>
              <GlobalText style={styles.statValue}>{trip.distanceTravelledKm} km</GlobalText>
              <GlobalText style={styles.statLabel}>Travelled</GlobalText>
            </View>
          )}
          {!!trip.dcNumber && (
            <View style={styles.stat}>
              <GlobalText style={styles.statValue}>{trip.dcNumber}</GlobalText>
              <GlobalText style={styles.statLabel}>DC No.</GlobalText>
            </View>
          )}
        </View>

        {(!!status || trip.enteredDealerLocation) && (
          <View style={styles.statusRow}>
            {!!status && (
              <GlobalText style={[styles.status, trip.routeStatus === 'deviated' && styles.statusWarn]}>{status}</GlobalText>
            )}
            {trip.enteredDealerLocation && <GlobalText style={styles.status}>At dealer location</GlobalText>}
          </View>
        )}
      </Card>

      <TripLocationDetails position={position} />
    </>
  );
};
