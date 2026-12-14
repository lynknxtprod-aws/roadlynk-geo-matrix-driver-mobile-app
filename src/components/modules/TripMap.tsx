import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import Constants from 'expo-constants';
import { Ionicons, MaterialCommunityIcons } from '@expo/vector-icons';
import { ActivityIndicator, Pressable, StyleProp, View, ViewStyle } from 'react-native';
import MapView, { Circle, Marker, Polyline, PROVIDER_GOOGLE, type LatLng as MapLatLng } from 'react-native-maps';
import Svg, { Path } from 'react-native-svg';

import { COLORS, ICON_BUTTON, SPACING } from '../../constants/theme';
import { useLanguage } from '../../context/LanguageContext';
import type { DriverTrip, LatLng } from '../../services/trips';
import { groupUnloadings } from '../../services/unloading';
import { styles } from '../../styles/modules/TripMap';
import { GlobalText } from '../GlobalText';

type TripMapData = Pick<DriverTrip, 'trip' | 'factory' | 'dealer' | 'route' | 'position'>;

/** Set by app.config.js from GOOGLE_MAPS_API_KEY. Without a key the native Maps SDK crashes on open. */
const MAPS_CONFIGURED = Constants.expoConfig?.extra?.googleMapsConfigured === true;

/** Whole of India, shown until the trip is framed. */
const INITIAL_REGION = { latitude: 20.59, longitude: 78.96, latitudeDelta: 25, longitudeDelta: 25 };
const FIT_PADDING = { top: 32, right: 32, bottom: 32, left: 32 };
/** A jump longer than this (new trip / restart) starts a fresh trail. */
const TRAIL_RESET_METERS = 30000;
/** If tiles haven't rendered this long after the map is ready, assume there's no network. */
const TILES_TIMEOUT_MS = 10000;
/** Zoom used when centering on the truck (street level). */
const FOLLOW_ZOOM = 16;
const CAMERA_MS = 500;

const toMap = (p: LatLng): MapLatLng => ({ latitude: p.lat, longitude: p.lng });
const isValid = (p: LatLng | null | undefined): p is LatLng =>
  !!p && Number.isFinite(p.lat) && Number.isFinite(p.lng);

const distanceMeters = (a: MapLatLng, b: MapLatLng) => {
  const rad = Math.PI / 180;
  const dLat = (b.latitude - a.latitude) * rad;
  const dLng = (b.longitude - a.longitude) * rad;
  const h =
    Math.sin(dLat / 2) ** 2 +
    Math.cos(a.latitude * rad) * Math.cos(b.latitude * rad) * Math.sin(dLng / 2) ** 2;
  return 2 * 6371000 * Math.asin(Math.sqrt(h));
};

/**
 * Custom-view markers must redraw once after mount to show on Android, then stop
 * tracking view changes so the map doesn't re-render them on every frame.
 */
const useTrackOnce = () => {
  const [tracks, setTracks] = useState(true);
  useEffect(() => {
    const id = setTimeout(() => setTracks(false), 500);
    return () => clearTimeout(id);
  }, []);
  return tracks;
};

const StopPin = ({ coordinate, color, title }: { coordinate: MapLatLng; color: string; title?: string }) => {
  const tracks = useTrackOnce();
  return (
    <Marker coordinate={coordinate} title={title} anchor={{ x: 0.5, y: 0.5 }} tracksViewChanges={tracks}>
      <View style={[styles.pin, { backgroundColor: color }]} />
    </Marker>
  );
};

/**
 * Bag icon on a stem whose foot is the exact unloading spot. It stands above the truck
 * marker, which is usually parked on the same spot and would otherwise cover it.
 */
const BagMarker = ({ coordinate, title, description }: { coordinate: MapLatLng; title: string; description?: string }) => {
  const tracks = useTrackOnce();
  return (
    <Marker
      coordinate={coordinate}
      title={title}
      description={description}
      anchor={{ x: 0.5, y: 1 }}
      zIndex={1001}
      tracksViewChanges={tracks}
    >
      <View style={styles.bagMarker}>
        <View style={styles.bagIcon}>
          <MaterialCommunityIcons name="sack" size={20} color={COLORS.white} />
        </View>
        <View style={styles.bagStem} />
      </View>
    </Marker>
  );
};

/** Arrow points north and is turned to the truck's heading by the marker itself. */
const TruckMarker = ({ coordinate, heading, title }: { coordinate: MapLatLng; heading?: number; title: string }) => {
  const tracks = useTrackOnce();
  return (
    <Marker
      coordinate={coordinate}
      title={title}
      anchor={{ x: 0.5, y: 0.5 }}
      flat
      rotation={typeof heading === 'number' ? heading : 0}
      zIndex={1000}
      tracksViewChanges={tracks}
    >
      <View style={styles.truckHalo}>
        <View style={styles.truck}>
          <Svg width={16} height={16} viewBox="0 0 24 24">
            <Path d="M12 2l7 18-7-4-7 4z" fill={COLORS.white} />
          </Svg>
        </View>
      </View>
    </Marker>
  );
};

type IconName = React.ComponentProps<typeof Ionicons>['name'];
const ICON_SIZE = Math.round(ICON_BUTTON * 0.46);

/** A round icon button floating on the map. */
const MapControl = ({
  icon,
  label,
  onPress,
  style,
  color = COLORS.text,
  disabled = false,
  selected,
}: {
  icon: IconName;
  label: string;
  onPress: () => void;
  style: StyleProp<ViewStyle>;
  color?: string;
  disabled?: boolean;
  selected?: boolean;
}) => (
  <Pressable
    accessibilityRole="button"
    accessibilityLabel={label}
    accessibilityState={{ disabled, selected }}
    disabled={disabled}
    onPress={onPress}
    hitSlop={4}
    style={({ pressed }) => [style, pressed && styles.controlPressed, disabled && styles.controlDisabled]}
  >
    <Ionicons name={icon} size={ICON_SIZE} color={color} />
  </Pressable>
);

/** Google map showing the trip route, start/end stops, dealer zone and the truck's live position. */
export const TripMap = ({
  data,
  fullPage = false,
  bottomInset = 0,
}: {
  data: TripMapData;
  fullPage?: boolean;
  /** Height of anything overlapping the bottom of the map; the controls, Google logo and framing stay above it. */
  bottomInset?: number;
}) => {
  const { t } = useLanguage();
  const mapRef = useRef<MapView>(null);
  const fitted = useRef(false);
  /** While true the camera stays centred on the truck; any drag by the driver turns it off. */
  const [following, setFollowing] = useState(false);
  const [ready, setReady] = useState(false);
  const [tilesLoaded, setTilesLoaded] = useState(false);
  const [offline, setOffline] = useState(false);

  const route = useMemo(() => data.route.map(([lng, lat]) => ({ latitude: lat, longitude: lng })), [data.route]);
  const factory = isValid(data.factory.location) ? toMap(data.factory.location) : null;
  const dealer = data.dealer && isValid(data.dealer.location) ? toMap(data.dealer.location) : null;
  const zoneRadius = Number(data.dealer?.zoneRadiusMeters);
  const unloadingSpots = useMemo(() => groupUnloadings(data.trip.unloadings), [data.trip.unloadings]);
  const truck = isValid(data.position) ? toMap(data.position) : null;

  // Trail of positions already driven, extended on each new truck position (adjusted during render, not in an effect).
  const [trail, setTrail] = useState<{ last: MapLatLng | null; points: MapLatLng[] }>({ last: null, points: [] });
  if (truck && (trail.last?.latitude !== truck.latitude || trail.last?.longitude !== truck.longitude)) {
    const jumped = trail.last && distanceMeters(trail.last, truck) > TRAIL_RESET_METERS;
    setTrail({ last: truck, points: jumped ? [truck] : [...trail.points, truck] });
  }

  /** Moves the camera to show the whole trip. Returns false if there's nothing to show yet. */
  const fitTrip = (animated = false) => {
    const map = mapRef.current;
    const points = [...route, ...[factory, dealer, truck].filter((p): p is MapLatLng => !!p)];
    if (!map || !points.length) return false;
    if (points.length === 1) {
      map.animateCamera({ center: points[0], zoom: 15 }, { duration: animated ? CAMERA_MS : 0 });
    } else {
      map.fitToCoordinates(points, { edgePadding: FIT_PADDING, animated });
    }
    return true;
  };

  // Frame the whole trip once; afterwards leave the driver's pan/zoom alone.
  useEffect(() => {
    if (!ready || fitted.current) return;
    if (fitTrip()) fitted.current = true;
  });

  // Follow mode: keep the truck in the centre as new positions arrive.
  const truckLat = truck?.latitude;
  const truckLng = truck?.longitude;
  useEffect(() => {
    if (!following || truckLat === undefined || truckLng === undefined) return;
    mapRef.current?.animateCamera({ center: { latitude: truckLat, longitude: truckLng } }, { duration: CAMERA_MS });
  }, [following, truckLat, truckLng]);

  /** One-off: centre on the truck without following it. */
  const locate = async () => {
    const map = mapRef.current;
    if (!map || !truck) return;
    setFollowing(false);
    const camera = await map.getCamera();
    map.animateCamera(
      { center: truck, zoom: Math.max(camera.zoom ?? 0, FOLLOW_ZOOM) },
      { duration: CAMERA_MS },
    );
  };

  /** Follow mode: centre on the truck and keep it centred as it moves. */
  const recenter = async () => {
    const map = mapRef.current;
    if (!map || !truck) return;
    setFollowing(true);
    const camera = await map.getCamera();
    map.animateCamera(
      { center: truck, zoom: Math.max(camera.zoom ?? 0, FOLLOW_ZOOM), heading: 0 },
      { duration: CAMERA_MS },
    );
  };


  // Google Maps reports no tile errors; if nothing has rendered a while after the map is ready, show the offline banner.
  useEffect(() => {
    if (!ready || tilesLoaded) return;
    const id = setTimeout(() => setOffline(true), TILES_TIMEOUT_MS);
    return () => clearTimeout(id);
  }, [ready, tilesLoaded]);

  const onMapLoaded = useCallback(() => {
    setTilesLoaded(true);
    setOffline(false);
  }, []);

  if (!MAPS_CONFIGURED) {
    return (
      <View style={[styles.container, fullPage ? styles.fullPage : styles.card, styles.overlay]}>
        <GlobalText style={styles.message}>{t('map.notConfigured')}</GlobalText>
      </View>
    );
  }

  return (
    <View style={[styles.container, fullPage ? styles.fullPage : styles.card]}>
      <MapView
        ref={mapRef}
        provider={PROVIDER_GOOGLE}
        style={styles.map}
        initialRegion={INITIAL_REGION}
        onMapReady={() => setReady(true)}
        onMapLoaded={onMapLoaded}
        onPanDrag={() => following && setFollowing(false)}
        mapPadding={{ top: 0, right: 0, bottom: bottomInset, left: 0 }}
        zoomControlEnabled={false}
        toolbarEnabled={false}
        showsCompass={false}
        pitchEnabled={false}
      >
        {/* Approved route: green line over a darker edge, so it stands out from Google's own roads. */}
        {route.length > 1 && (
          <Polyline coordinates={route} strokeColor={COLORS.routeEdge} strokeWidth={9} lineCap="round" lineJoin="round" zIndex={1} />
        )}
        {route.length > 1 && (
          <Polyline coordinates={route} strokeColor={COLORS.route} strokeWidth={6} lineCap="round" lineJoin="round" zIndex={2} />
        )}
        {/* Where the truck has actually driven: blue, on top of the route. */}
        {trail.points.length > 1 && (
          <Polyline coordinates={trail.points} strokeColor={COLORS.info} strokeWidth={5} lineCap="round" lineJoin="round" zIndex={3} />
        )}
        {dealer && zoneRadius > 0 && (
          <Circle
            center={dealer}
            radius={zoneRadius}
            strokeColor={COLORS.accent}
            strokeWidth={3}
            fillColor={COLORS.accentZone}
            zIndex={0}
          />
        )}
        {factory && (
          <StopPin coordinate={factory} color={COLORS.success} title={data.factory.name || t('trip.factory')} />
        )}
        {dealer && <StopPin coordinate={dealer} color={COLORS.accent} title={data.dealer?.name ?? undefined} />}
        {truck && <TruckMarker coordinate={truck} heading={data.position?.heading} title={t('trip.youAreHere')} />}
        {/* Where bags were unloaded; tap for the count (each entry listed if there were several on one spot). */}
        {unloadingSpots.map((spot) => (
          <BagMarker
            key={spot.key}
            coordinate={toMap(spot.location)}
            title={t('unload.bagsUnloadedHere', { count: spot.totalBags })}
            description={spot.counts.length > 1 ? spot.counts.join(' + ') : undefined}
          />
        ))}
      </MapView>
      {ready && (
        <MapControl
          icon="locate"
          label={t('map.locate')}
          onPress={() => void locate()}
          style={[styles.roundButton, styles.locateButton]}
          disabled={!truck}
        />
      )}
      {ready && (
        <View style={[styles.controls, { bottom: bottomInset + SPACING.lg }]}>
          <MapControl
            icon={following ? 'navigate' : 'navigate-outline'}
            label={t('map.recenter')}
            onPress={() => void recenter()}
            style={[styles.roundButton, following && styles.recenterActive]}
            color={following ? COLORS.white : COLORS.info}
            disabled={!truck}
            selected={following}
          />
        </View>
      )}
      {!ready && (
        <View style={styles.overlay}>
          <ActivityIndicator color={COLORS.accent} />
        </View>
      )}
      {offline && (
        <View style={[fullPage ? styles.fullPageBanner : styles.banner, fullPage && { bottom: bottomInset + SPACING.md }]}>
          <GlobalText style={styles.bannerText}>{t('map.tilesOffline')}</GlobalText>
        </View>
      )}
    </View>
  );
};
