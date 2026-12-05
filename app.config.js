/**
 * Extends app.json with settings that need environment variables (app.json can't read them).
 *
 * GOOGLE_MAPS_API_KEY: Maps SDK for Android key for the trip map (react-native-maps).
 * Locally it comes from .env.local; for EAS builds set it as an EAS environment variable.
 * It goes into AndroidManifest.xml, so restrict it in Google Cloud to this app's
 * package + SHA-1 fingerprints and to the Maps SDK for Android API only.
 */
module.exports = ({ config }) => {
  const googleMapsApiKey = process.env.GOOGLE_MAPS_API_KEY;
  if (!googleMapsApiKey) {
    console.warn('GOOGLE_MAPS_API_KEY is not set: the trip map shows "not set up" instead of a map.');
  }

  return {
    ...config,
    // Lets TripMap show a message instead of crashing: the Maps SDK throws when the key is missing.
    extra: { ...config.extra, googleMapsConfigured: Boolean(googleMapsApiKey) },
    plugins: [
      ...(config.plugins ?? []),
      ['react-native-maps', { androidGoogleMapsApiKey: googleMapsApiKey }],
      [
        'expo-build-properties',
        {
          android: {
            // Release builds are minified by R8. WorkManager (used by Firebase / expo-notifications)
            // finds its Room database class by name at startup; without these rules R8 renames or
            // strips it and the app crashes on launch ("Failed to create an instance of class
            // androidx.work.impl.WorkDatabase"). Debug builds aren't minified, so they never showed it.
            extraProguardRules: [
              '-keep class * extends androidx.room.RoomDatabase { *; }',
              '-keep class androidx.work.impl.WorkDatabase_Impl { *; }',
              '-keepnames class androidx.work.impl.WorkDatabase',
              '-keep class androidx.work.** { *; }',
              '-keep class androidx.room.** { *; }',
            ].join('\n'),
          },
        },
      ],
    ],
  };
};
