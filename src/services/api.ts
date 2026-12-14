import axios, { AxiosError, AxiosInstance, InternalAxiosRequestConfig } from 'axios';

import { secureStorage, STORAGE_KEYS } from '../utils/secureStorage';

// Server origin; request paths include the `/api` prefix. Falls back to the local
// geo-matrix server as seen from the Android emulator (10.0.2.2 = the host machine).
export const BASE_URL = (process.env.EXPO_PUBLIC_API_URL)
  .replace(/\/+$/, '')
  .replace(/\/api$/, '');

/** Error codes the geo-matrix server returns that the app reacts to. */
export const API_ERRORS = {
  validation: 'RDL30001',
  tripNotFound: 'RDL50001',
  bagCountNotAvailable: 'RDL50002',
  bagCountAlreadySubmitted: 'RDL50003',
  routeNotAvailable: 'RDL50004',
  /** Unloading can only be recorded after the truck enters the dealer location. */
  dealerNotEntered: 'RDL50005',
  /** More bags than remain on the truck. */
  unloadExceedsRemaining: 'RDL50006',
  /** Wrong mobile/password at login; also a missing, invalid or expired access token. */
  invalidCredentials: 'RDL54004',
  accountInactive: 'RDL54005',
  sessionInvalid: 'RDL54006',
  refreshTokenInvalid: 'RDL54007',
} as const;

/** Error body: { success: false, statusCode, error: { code, message, details? } }. */
export type ApiErrorBody = {
  success: false;
  statusCode: number;
  error: { code: string; message: string; details?: { invalid?: string[] } };
};

/** What's kept in secure storage for the logged-in driver. */
export type StoredSession = {
  accessToken: string;
  refreshToken: string;
  driver: { id: string; driverName: string; mobileNumber: string; companyId: string };
};

const LOGIN_PATH = '/api/auth/login';
const REFRESH_PATH = '/api/auth/refresh-token';
const NO_AUTH_PATHS = [LOGIN_PATH, REFRESH_PATH];

const api: AxiosInstance = axios.create({
  baseURL: BASE_URL,
  timeout: 30000,
  headers: { 'Content-Type': 'application/json' },
});

export async function readSession(): Promise<StoredSession | null> {
  try {
    const stored = await secureStorage.get(STORAGE_KEYS.session);
    return stored ? (JSON.parse(stored) as StoredSession) : null;
  } catch {
    return null;
  }
}

const saveSession = (session: StoredSession) =>
  secureStorage.set(STORAGE_KEYS.session, JSON.stringify(session));

// Attach the access token to every request except login and refresh.
api.interceptors.request.use(async (config) => {
  if (NO_AUTH_PATHS.includes(config.url ?? '')) return config;
  const session = await readSession();
  if (session?.accessToken) config.headers.Authorization = `Bearer ${session.accessToken}`;
  return config;
});

let onSessionExpired: (() => void) | null = null;

/** AuthContext registers this: called when the session can't be refreshed (back to login). */
export const setSessionExpiredHandler = (handler: (() => void) | null) => {
  onSessionExpired = handler;
};

// One refresh at a time; requests that fail meanwhile wait for it.
let refreshing: Promise<string | null> | null = null;

async function refreshAccessToken(): Promise<string | null> {
  const session = await readSession();
  if (!session?.refreshToken) return null;
  try {
    const { data } = await api.post<{ data: { accessToken: string; refreshToken?: string } }>(REFRESH_PATH, {
      refreshToken: session.refreshToken,
    });
    const next = {
      ...session,
      accessToken: data.data.accessToken,
      refreshToken: data.data.refreshToken ?? session.refreshToken,
    };
    await saveSession(next);
    return next.accessToken;
  } catch {
    return null;
  }
}

export async function refreshSessionForSocket(): Promise<string | null> {
  refreshing ??= refreshAccessToken().finally(() => {
    refreshing = null;
  });
  const accessToken = await refreshing;
  if (!accessToken) onSessionExpired?.();
  return accessToken;
}

type RetriableConfig = InternalAxiosRequestConfig & { _retried?: boolean };

// The access token lasts 2 hours. On a 401, refresh it once and retry the request;
// if the refresh fails (logged in elsewhere, logged out), the driver must log in again.
api.interceptors.response.use(undefined, async (error: unknown) => {
  if (!(error instanceof AxiosError) || error.response?.status !== 401) throw error;
  const config = error.config as RetriableConfig | undefined;
  if (!config || NO_AUTH_PATHS.includes(config.url ?? '') || config._retried) throw error;

  refreshing ??= refreshAccessToken().finally(() => {
    refreshing = null;
  });
  const accessToken = await refreshing;
  if (!accessToken) {
    onSessionExpired?.();
    throw error;
  }
  config._retried = true;
  config.headers.Authorization = `Bearer ${accessToken}`;
  return api(config);
});

/** The server's `error.code` (e.g. `RDL50003`), if the error came from the API. */
export const getErrorCode = (error: unknown): string | undefined =>
  error instanceof AxiosError ? (error.response?.data as Partial<ApiErrorBody> | undefined)?.error?.code : undefined;

/** HTTP status of an API error, if any. */
export const getErrorStatus = (error: unknown): number | undefined =>
  error instanceof AxiosError ? error.response?.status : undefined;

/** Turns an API error into a message that is safe to show to the user. */
export const getErrorMessage = (error: unknown, fallback = 'Something went wrong. Please try again.') => {
  if (error instanceof AxiosError) {
    const data = error.response?.data as (Partial<ApiErrorBody> & { message?: string; error?: unknown }) | undefined;
    const apiError = data?.error;
    if (apiError && typeof apiError === 'object' && 'message' in apiError) return String(apiError.message);
    if (typeof apiError === 'string') return apiError;
    if (data?.message) return data.message;
    if (error.code === 'ECONNABORTED') return 'The server took too long to respond.';
    if (!error.response) return 'Cannot reach the server. Check your connection.';
    if (error.response.status >= 500) return 'Server problem. Please try again.';
  }
  if (error instanceof Error && error.message) return error.message;
  return fallback;
};

export default api;
