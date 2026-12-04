import React from 'react';
import { View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';

import { COLORS } from '../../constants/theme';
import { useLanguage } from '../../context/LanguageContext';
import type { DriverTrip, LatLng } from '../../services/trips';
import { styles } from '../../styles/modules/TripDetails';
import { GlobalText } from '../GlobalText';
import { Card } from '../primitives/Card';
import { TripMap } from './TripMap';

const formatCoords = (loc: LatLng | null | undefined, unavailable: string) =>
  loc ? `${loc.lat.toFixed(5)}, ${loc.lng.toFixed(5)}` : unavailable;

const StopRow = ({
  color,
  label,
  name,
  location,
  unavailable,
}: {
  color: string;
  label: string;
  name: string | null;
  location: LatLng | null;
  unavailable: string;
}) => (
    <View style={styles.stopRow}>
      <View style={[styles.stopDot, { backgroundColor: color }]} />
      <View style={styles.stopText}>
        <GlobalText style={styles.stopLabel}>{label}</GlobalText>
        <GlobalText style={styles.stopName} numberOfLines={2}>
          {name || formatCoords(location, unavailable)}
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
  const { language, t } = useLanguage();
  if (!position) return null;
  const locale = language === 'ta' ? 'ta-IN' : 'en-IN';

  return (
    <Card style={styles.card}>
      <View style={styles.cardHeader}>
        <GlobalText style={styles.cardTitle}>{t('trip.currentLocation')}</GlobalText>
        <Ionicons name="navigate" size={18} color={COLORS.info} />
      </View>
      <GlobalText style={styles.coords}>{formatCoords(position, t('trip.notAvailable'))}</GlobalText>
      <View style={styles.statsRow}>
        <View style={styles.stat}>
          <GlobalText style={styles.statValue}>
            {position.speedKmph != null ? `${position.speedKmph} km/h` : "—"}
          </GlobalText>
          <GlobalText style={styles.statLabel}>{t('trip.speed')}</GlobalText>
        </View>
        <View style={styles.stat}>
          <GlobalText style={styles.statValue}>
            {position.heading != null ? `${position.heading}°` : "—"}
          </GlobalText>
          <GlobalText style={styles.statLabel}>{t('trip.heading')}</GlobalText>
        </View>
      </View>
      <GlobalText style={styles.muted}>
        {t('trip.recorded', { time: position.at ? new Date(position.at).toLocaleString(locale) : '—' })}
      </GlobalText>
      <GlobalText style={styles.muted}>
        {t('trip.received', { time: position.receivedAt ? new Date(position.receivedAt).toLocaleString(locale) : '—' })}
      </GlobalText>
      {!!position.provider && <GlobalText style={styles.muted}>{position.provider}</GlobalText>}
    </Card>
  );
};

/** Map + journey card (+ live location when known) for a trip. */
export const TripDetails = ({ data }: { data: DriverTrip }) => {
  const { t } = useLanguage();
  const { trip, factory, dealer, position, routeKm } = data;
  const status = trip.routeStatus === 'on_route'
    ? t('trip.onRoute')
    : trip.routeStatus === 'deviated'
      ? t('trip.offRoute')
      : trip.routeStatus?.replace(/_/g, ' ') ?? null;
  const unavailable = t('trip.notAvailable');

  return (
    <>
      <TripMap data={data} />

      <Card style={styles.card}>
        <View style={styles.cardHeader}>
          <GlobalText style={styles.cardTitle}>{t('trip.journey')}</GlobalText>
          {!!trip.truckNumber && <GlobalText style={styles.badge}>{trip.truckNumber}</GlobalText>}
        </View>
        <StopRow
          color={COLORS.success}
          label={t('trip.start')}
          name={factory.name || t('trip.factory')}
          location={factory.location}
          unavailable={unavailable}
        />
        <View style={styles.stopConnector} />
        <StopRow
          color={COLORS.accent}
          label={t('trip.destination')}
          name={dealer?.name ?? null}
          location={dealer?.location ?? null}
          unavailable={unavailable}
        />

        <View style={styles.statsRow}>
          <View style={styles.stat}>
            <GlobalText style={styles.statValue}>{routeKm != null ? `${routeKm} km` : '—'}</GlobalText>
            <GlobalText style={styles.statLabel}>{t('trip.route')}</GlobalText>
          </View>
          {trip.distanceTravelledKm != null && (
            <View style={styles.stat}>
              <GlobalText style={styles.statValue}>{trip.distanceTravelledKm} km</GlobalText>
              <GlobalText style={styles.statLabel}>{t('trip.travelled')}</GlobalText>
            </View>
          )}
          {!!trip.dcNumber && (
            <View style={styles.stat}>
              <GlobalText style={styles.statValue}>{trip.dcNumber}</GlobalText>
              <GlobalText style={styles.statLabel}>{t('trip.dcNumber')}</GlobalText>
            </View>
          )}
        </View>

        {(!!status || trip.enteredDealerLocation) && (
          <View style={styles.statusRow}>
            {!!status && (
              <GlobalText style={[styles.status, trip.routeStatus === 'deviated' && styles.statusWarn]}>{status}</GlobalText>
            )}
            {trip.enteredDealerLocation && <GlobalText style={styles.status}>{t('trip.atDealer')}</GlobalText>}
          </View>
        )}
      </Card>

      <TripLocationDetails position={position} />
    </>
  );
};
