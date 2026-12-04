const { withAndroidManifest } = require('expo/config-plugins');

/**
 * expo-notifications and @react-native-firebase/messaging both declare
 * `com.google.firebase.messaging.default_notification_color`, which breaks the
 * Android manifest merge. Mark the app's entry with tools:replace so it wins.
 */
const NAME = 'com.google.firebase.messaging.default_notification_color';

module.exports = function withFirebaseNotificationColor(config) {
  return withAndroidManifest(config, (cfg) => {
    const manifest = cfg.modResults.manifest;
    manifest.$ = { ...manifest.$, 'xmlns:tools': 'http://schemas.android.com/tools' };
    for (const item of manifest.application?.[0]?.['meta-data'] ?? []) {
      if (item.$['android:name'] === NAME) item.$['tools:replace'] = 'android:resource';
    }
    return cfg;
  });
};
