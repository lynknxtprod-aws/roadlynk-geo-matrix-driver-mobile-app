import * as SecureStore from 'expo-secure-store';

/**
 * Thin wrapper around expo-secure-store for sensitive values (tokens,
 * session data). Keys may only contain letters, numbers, ".", "-" and "_".
 * Use AsyncStorage only for non-sensitive data such as UI preferences.
 */
export const secureStorage = {
  get: (key: string) => SecureStore.getItemAsync(key),
  set: (key: string, value: string) => SecureStore.setItemAsync(key, value),
  remove: (key: string) => SecureStore.deleteItemAsync(key),
};

export const STORAGE_KEYS = {
  session: 'roadlynk.session',
} as const;
