import { registerRootComponent } from 'expo';

import App from './App';
import { registerBackgroundMessageHandler } from './src/services/push';

// FCM: must be registered before the app component so Android delivers
// messages while the app is in the background or killed.
registerBackgroundMessageHandler();

// registerRootComponent calls AppRegistry.registerComponent('main', () => App);
// and sets up the environment for both Expo Go and native builds.
registerRootComponent(App);
