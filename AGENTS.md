This is an Expo/React Native mobile application. Prioritize mobile-first patterns, performance, and cross-platform compatibility.

## Expo has changed — do not trust your training data

Expo ships breaking changes every SDK release. APIs you remember are likely renamed, moved, or removed. Before writing any code that touches an Expo, EAS, or React Native API:

1. Read the major version of the `expo` package in `package.json`.
2. Fetch the matching versioned docs: `https://docs.expo.dev/versions/v<major>.0.0/`
3. For anything else, fetch https://docs.expo.dev/llms.txt — an index of all Expo docs with corrections to common LLM misconceptions. Follow its links to the specific page you need; never answer from memory.

## Commands

Use `bunx` instead of `npx` if the project uses bun (`bun.lock` present).

```bash
npx expo install <package>  # ALWAYS use instead of npm/yarn/pnpm/bun add — resolves SDK-compatible versions
npx expo start              # start the dev server
npx expo lint               # lint
npx tsc --noEmit            # typecheck
npx expo-doctor             # diagnose dependency and config issues
npx expo install --fix      # fix incompatible package versions
```

Run lint and typecheck before declaring any task done.

## Navigation

- Use **React Navigation** (native-stack + bottom-tabs), not Expo Router. All navigators and their param-list types live in `src/navigation/MainNavigator.tsx`.
- The root stack shows `Auth` (logged out) or `Main` (bottom tabs) based on `useAuth().session`. Never navigate between them manually; log in/out and the navigator switches.
- To add a screen: create it in `src/components/screens/<group>/`, add its params to the matching `*ParamList`, then add a `<Screen>` to that navigator.

## Project Structure

Mirrors the Doclynk mobile app (`../doclynk/Doclynk_mobile`). Keep this layout and use relative imports.

```
index.ts                    # registerRootComponent(App)
App.tsx                     # Providers: ErrorBoundary > GestureHandler > Keyboard > SafeArea > Toast > Auth > AppNavigator
src/
  navigation/MainNavigator.tsx
  components/
    GlobalText.tsx          # Use instead of <Text> (applies Inter with tabular digits; Noto Sans Tamil for Tamil)
    ErrorBoundary.tsx
    primitives/             # Generic building blocks (Button, TextField)
    modules/                # Composite pieces: modals, sheets, cards (ConfirmationModal)
    screens/auth/           # Splash, Login
    screens/main/           # Tab screens (Home, Profile)
  styles/                   # One file per component, same path as components/ (styles/auth/LoginScreen.ts)
  context/                  # AuthContext, ToastContext (provider + useX hook)
  services/                 # api.ts (axios client, token + refresh interceptors), auth.ts, trips.ts, push.ts, alarm.ts
  constants/                # theme.ts (COLORS, SPACING, FONTS…), responsive.ts (rf/rw/rh), images.ts
  hooks/                    # useCurrentTrip (polls the trip every 30 s), usePushNotifications (push + distance alarm)
  utils/                    # Helpers (secureStorage.ts)
modules/trip-alarm/         # Local native Android module: alarm volume, alarm notification, lock screen
plugins/                    # Local config plugins (Firebase notification-color manifest fix)
```

Conventions:
- Components are PascalCase files with named exports (`export const HomeScreen`). Navigators/App use `export default`.
- Branding matches the RoadLynk web apps (`../Road-Lynk/roadlynk-geo-matrix-client-pwa`): tokens in `constants/theme.ts` are its `globals.css` values; primary buttons use `ACCENT_GRADIENT`; buttons are fully rounded (`BUTTON_RADIUS`); screens use `ScreenHeader` (white, logo left, then "RoadLynk-Driver" with the page title under it) over the `COLORS.bg` backdrop with white `Card`s.
- Styles go in `src/styles/...` as `export const styles = StyleSheet.create(...)`; use tokens from `constants/theme.ts`, and `rf/rw/rh` for sizes that should scale.
- Tokens/secrets only via `utils/secureStorage.ts` (expo-secure-store); AsyncStorage is for non-sensitive data only.
- Use `SafeAreaView` from `react-native-safe-area-context`, not from `react-native`.
- API base URL comes from `EXPO_PUBLIC_API_URL` (`.env.local`), falling back to the local tracking backend on port 3000.
- Android only for now (`app.json` has no iOS config). Backend: the geo-matrix server (`../Roadlynl-Geo-Matrix/roadlynk-geo-matrix-server`), local on port 3000.
- Auth: `POST /api/auth/login` (`role: "DRIVER"`) returns a 2-hour access token + a refresh token. `api.ts` refreshes on 401 via `POST /api/auth/refresh-token` and retries; if that fails the driver is logged out. `POST /api/auth/logout` ends the session and deletes the push device. One session per driver: logging in on another phone ends this one. Errors are `{ error: { code, message } }`; use `getErrorCode` / `getErrorMessage` from `services/api.ts`.
- Trip: `GET /api/driver-trip/active`, then `/:tripId/details` (dealer, truck location) and `/:tripId/route` (approved route), all with the driver's token (`services/trips.ts`).
- Push: FCM via `@react-native-firebase/messaging` (`services/push.ts`, `hooks/usePushNotifications.ts`, background handler in `index.ts`). Token → `POST /api/driver-notifications/register`. Needs a development build and `google-services.json`; it is a no-op in Expo Go. Android channel `alerts` must match the server's `FCM_ANDROID_CHANNEL_ID`.
- Distance alarm: a `bag_count_required` push, or an active trip with `thresholdAlertSent` (whether or not unloading is completed), rings the full-screen alarm. It is only a warning: there is no form, and once the driver closes it, it doesn't ring again for that trip (trip id kept in AsyncStorage).
- Sheets: `modules/BottomSheet`, used by `ConfirmationModal` and `UnloadBag`.
- Unload bag: Profile → `UnloadBag` sheet (`screens/trip/`, transparent modal), bag count + camera photo. The photo goes to `POST /api/uploads/photos` (multipart, field `photos`, `services/photoUpload.ts`); the URL it returns is sent as `imageUrl` with the count to `POST /api/driver-trip/:tripId/bag-count`.
- Alarm: `services/alarm.ts` + `context/AlarmContext.tsx`; native side in `modules/trip-alarm` (max volume, looping alarm notification, show over the lock screen).

## Building with EAS

Use EAS to build, sign, and submit the app in the cloud (`eas build`, `eas submit`) and to ship over-the-air updates (`eas update`) — no local Xcode or Android Studio required. Run EAS CLI as `bunx eas-cli <command>` in Bun projects, or `npx eas-cli@latest <command>` otherwise; substitute that for bare `eas` in docs examples.
Docs: https://docs.expo.dev/eas/index.md

## Rules

- If `ios/` and `android/` directories do not exist, they are generated (Continuous Native Generation). Never create or edit them by hand — configure native behavior in `app.json` and config plugins.
- Expo Go only includes its bundled native modules. After adding a library with native code, the app needs a development build: `npx expo run:ios|android` locally, or `eas build --profile development`.
- Prefer recommended Expo modules over third-party libraries, and check your available skills before adding dependencies. Docs: https://docs.expo.dev/versions/latest/index.md
