import React, { useCallback, useEffect, useRef, useState } from 'react';
import { ActivityIndicator, View } from 'react-native';
import { WebView, WebViewMessageEvent } from 'react-native-webview';

import { LEAFLET_CSS, LEAFLET_JS } from '../../constants/leafletBundle.generated';
import { COLORS } from '../../constants/theme';
import { useLanguage } from '../../context/LanguageContext';
import type { DriverTrip } from '../../services/trips';
import { styles } from '../../styles/modules/TripMap';
import { GlobalText } from '../GlobalText';

type TripMapData = Pick<DriverTrip, 'factory' | 'dealer' | 'route' | 'position'>;
type MapData = TripMapData & {
  labels: { youAreHere: string };
};

/**
 * Map tiles: the same free OpenStreetMap tiles as the web driver page (driver.html).
 * OSM's free servers are for light use only. To switch to a keyed provider
 * (MapTiler, Stadia…), set EXPO_PUBLIC_MAP_TILE_URL / EXPO_PUBLIC_MAP_TILE_ATTRIBUTION in .env.local.
 */
const TILE_URL = process.env.EXPO_PUBLIC_MAP_TILE_URL || 'https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png';
const TILE_ATTRIBUTION = process.env.EXPO_PUBLIC_MAP_TILE_ATTRIBUTION || '&copy; OpenStreetMap';

// Leaflet is inlined from node_modules (see scripts/generate-leaflet-bundle.js),
// so only the tiles need the network.
const MAP_HTML = `<!doctype html>
<html><head>
<meta charset="utf-8" />
<meta name="viewport" content="width=device-width, initial-scale=1, maximum-scale=1, user-scalable=no" />
<script>
  // Forward page errors to React Native so they show in the app logs.
  window.onerror = function (msg, src, line) {
    window.ReactNativeWebView && window.ReactNativeWebView.postMessage(JSON.stringify({ type: 'error', message: String(msg) + ' @' + line }));
  };
</script>
<style>${LEAFLET_CSS}</style>
<script>${LEAFLET_JS}</script>
<style>
  html, body, #map { height: 100%; margin: 0; background: ${COLORS.muted}; }
  .pin { width: 16px; height: 16px; border-radius: 50%; border: 3px solid #fff; box-shadow: 0 2px 6px rgba(0,0,0,.35); }
  .truck { width: 28px; height: 28px; border-radius: 50%; background: ${COLORS.info}; border: 3px solid #fff;
           box-shadow: 0 0 0 6px rgba(37,99,235,.25), 0 2px 6px rgba(0,0,0,.35);
           display: flex; align-items: center; justify-content: center; transition: transform .6s ease; }
  .truck svg { width: 16px; height: 16px; }
</style>
</head><body>
<div id="map"></div>
<script>
  var post = function (m) { window.ReactNativeWebView && window.ReactNativeWebView.postMessage(JSON.stringify(m)); };
  if (!window.L) { post({ type: 'error', message: 'Map library failed to load' }); }
  else {
    var map = L.map('map', { zoomControl: false, attributionControl: true }).setView([20.59, 78.96], 5);
    var tileErrors = 0;
    var tiles = L.tileLayer('${TILE_URL}', { maxZoom: 19, attribution: '${TILE_ATTRIBUTION}' })
      .on('tileerror', function () { if (++tileErrors === 5) post({ type: 'tiles-error' }); })
      .on('tileload', function () { if (tileErrors) post({ type: 'tiles-ok' }); tileErrors = 0; })
      .addTo(map);
    L.control.zoom({ position: 'bottomright' }).addTo(map);

    var pin = function (color) {
      return L.divIcon({ className: '', html: '<div class="pin" style="background:' + color + '"></div>', iconSize: [22, 22], iconAnchor: [11, 11] });
    };
    // Arrow points north at 0deg and is rotated to the truck's heading.
    var truckIcon = function (heading) {
      var rot = typeof heading === 'number' ? 'transform: rotate(' + heading + 'deg)' : '';
      return L.divIcon({
        className: '',
        html: '<div class="truck" style="' + rot + '"><svg viewBox="0 0 24 24"><path d="M12 2l7 18-7-4-7 4z" fill="#fff"/></svg></div>',
        iconSize: [34, 34], iconAnchor: [17, 17],
      });
    };
    var layers = { route: null, start: null, end: null, truck: null, trail: null, dealerZone: null };
    var trail = [];
    var fitted = false;

    var setMarker = function (key, loc, icon, label) {
      if (!loc) { if (layers[key]) { map.removeLayer(layers[key]); layers[key] = null; } return; }
      if (layers[key]) layers[key].setLatLng([loc.lat, loc.lng]);
      else layers[key] = L.marker([loc.lat, loc.lng], { icon: icon }).addTo(map);
      if (label) layers[key].bindPopup(label);
    };

    window.updateTrip = function (d) {
      // Leaflet never retries failed tiles; retry on each update so the map recovers when the network does.
      if (tileErrors) { tileErrors = 0; tiles.redraw(); }

      var line = (d.route || []).map(function (c) { return [c[1], c[0]]; }); // [lng,lat] -> [lat,lng]
      if (layers.route) map.removeLayer(layers.route);
      layers.route = line.length ? L.polyline(line, { color: '${COLORS.accent}', weight: 5, opacity: 0.85 }).addTo(map) : null;

      setMarker('start', d.factory && d.factory.location, pin('${COLORS.success}'), d.factory && d.factory.name);
      setMarker('end', d.dealer && d.dealer.location, pin('${COLORS.accent}'), d.dealer && d.dealer.name);
      var dealerLocation = d.dealer && d.dealer.location;
      var zoneRadius = Number(d.dealer && d.dealer.zoneRadiusMeters);
      if (dealerLocation && Number.isFinite(dealerLocation.lat) && Number.isFinite(dealerLocation.lng) && zoneRadius > 0) {
        var dealerPoint = [dealerLocation.lat, dealerLocation.lng];
        if (layers.dealerZone) {
          layers.dealerZone.setLatLng(dealerPoint);
          layers.dealerZone.setRadius(zoneRadius);
        } else {
          layers.dealerZone = L.circle(dealerPoint, {
            radius: zoneRadius,
            color: '${COLORS.accent}',
            weight: 3,
            dashArray: '5 5',
            fillColor: '${COLORS.accent}',
            fillOpacity: 0.14,
          }).addTo(map);
        }
      } else if (layers.dealerZone) {
        map.removeLayer(layers.dealerZone);
        layers.dealerZone = null;
      }
      setMarker('truck', d.position, truckIcon(), d.labels.youAreHere);
      if (d.position) {
        layers.truck.setIcon(truckIcon(d.position.heading));
        layers.truck.setZIndexOffset(1000);

        // Trail of positions already driven. Reset if the truck jumps far (new trip / restart).
        var here = L.latLng(d.position.lat, d.position.lng);
        var last = trail[trail.length - 1];
        if (last && map.distance(last, here) > 30000) trail = [];
        if (!last || !last.equals(here)) trail.push(here);
        if (layers.trail) layers.trail.setLatLngs(trail);
        else layers.trail = L.polyline(trail, { color: '${COLORS.info}', weight: 6, opacity: 0.9 }).addTo(map);
      }

      // Frame the whole trip once; afterwards leave the driver's pan/zoom alone.
      // Wait until the WebView has been laid out; fitting a 0x0 map zooms all the way in.
      map.invalidateSize();
      var size = map.getSize();
      if (!fitted && size.x > 0 && size.y > 0) {
        var pts = line.slice();
        ['start', 'end', 'truck'].forEach(function (k) { if (layers[k]) pts.push(layers[k].getLatLng()); });
        if (layers.dealerZone) {
          var zoneBounds = layers.dealerZone.getBounds();
          pts.push(zoneBounds.getNorthWest(), zoneBounds.getSouthEast());
        }
        if (pts.length) { map.fitBounds(L.latLngBounds(pts), { padding: [32, 32], maxZoom: 15 }); fitted = true; }
      }
    };
    var lastData = null;
    var origUpdate = window.updateTrip;
    window.updateTrip = function (d) { lastData = d; origUpdate(d); };
    // If the first update arrived before layout, frame the trip once the size is known.
    window.addEventListener('resize', function () { if (!fitted && lastData) window.updateTrip(lastData); });
    post({ type: 'ready' });
  }
</script>
</body></html>`;

/** Leaflet map (in a WebView) showing the trip route, start/end stops and the truck's live position. */
export const TripMap = ({ data, fullPage = false }: { data: TripMapData; fullPage?: boolean }) => {
  const { t } = useLanguage();
  const webRef = useRef<WebView<object>>(null);
  const [ready, setReady] = useState(false);
  const [failed, setFailed] = useState(false);
  const [offline, setOffline] = useState(false);

  const push = useCallback((d: TripMapData) => {
    const localizedData: MapData = {
      ...d,
      factory: { ...d.factory, name: d.factory.name || t('trip.factory') },
      labels: { youAreHere: t('trip.youAreHere') },
    };
    webRef.current?.injectJavaScript(`window.updateTrip && window.updateTrip(${JSON.stringify(localizedData)}); true;`);
  }, [t]);

  // Send every new poll result to the already-loaded map (no reload).
  useEffect(() => {
    if (ready) push(data);
  }, [ready, data, push]);

  const onMessage = useCallback((e: WebViewMessageEvent) => {
    try {
      const msg = JSON.parse(e.nativeEvent.data) as { type: string; message?: string };
      if (msg.type === 'ready') setReady(true);
      if (msg.type === 'tiles-error') setOffline(true);
      if (msg.type === 'tiles-ok') setOffline(false);
      if (msg.type === 'error') {
        console.warn('[TripMap]', msg.message);
        if (!ready) setFailed(true); // a script error before init means no map at all
      }
    } catch {
      // Ignore messages that aren't ours.
    }
  }, [ready]);

  return (
    <View style={[styles.container, fullPage ? styles.fullPage : styles.card]}>
      {/* Explicit type arg: the lib types WebView<P = undefined>, which collapses props to never. */}
      <WebView<object>
        ref={webRef}
        originWhitelist={['*']}
        source={{ html: MAP_HTML }}
        onMessage={onMessage}
        onError={() => setFailed(true)}
        javaScriptEnabled
        scrollEnabled={false}
        style={styles.webview}
      />
      {!ready && !failed && (
        <View style={styles.overlay}>
          <ActivityIndicator color={COLORS.accent} />
        </View>
      )}
      {failed && (
        <View style={styles.overlay}>
          <GlobalText style={styles.message}>{t('map.failed')}</GlobalText>
        </View>
      )}
      {offline && !failed && (
        <View style={fullPage ? styles.fullPageBanner : styles.banner}>
          <GlobalText style={styles.bannerText}>{t('map.tilesOffline')}</GlobalText>
        </View>
      )}
    </View>
  );
};
