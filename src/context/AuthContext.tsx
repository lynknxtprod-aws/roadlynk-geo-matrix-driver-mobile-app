import React, { createContext, ReactNode, useCallback, useContext, useEffect, useMemo, useRef, useState } from 'react';

import { setSessionExpiredHandler } from '../services/api';
import * as authService from '../services/auth';
import type { LoginCredentials, Session } from '../services/auth';
import { secureStorage, STORAGE_KEYS } from '../utils/secureStorage';

interface AuthContextType {
  session: Session | null;
  /** True while the stored session is being restored on app start. */
  isLoading: boolean;
  login: (credentials: LoginCredentials) => Promise<void>;
  logout: () => Promise<void>;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export const AuthProvider = ({ children }: { children: ReactNode }) => {
  const [session, setSession] = useState<Session | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const loggingOut = useRef(false);

  // Restore a previously saved session (dropped if it's from an older app version).
  useEffect(() => {
    secureStorage
      .get(STORAGE_KEYS.session)
      .then(async (stored) => {
        const parsed: unknown = stored ? JSON.parse(stored) : null;
        if (authService.isValidSession(parsed)) setSession(parsed);
        else if (stored) await secureStorage.remove(STORAGE_KEYS.session);
      })
      .catch(() => secureStorage.remove(STORAGE_KEYS.session))
      .finally(() => setIsLoading(false));
  }, []);

  const login = useCallback(async (credentials: LoginCredentials) => {
    const newSession = await authService.login(credentials);
    await secureStorage.set(STORAGE_KEYS.session, JSON.stringify(newSession));
    setSession(newSession);
    // The Main navigator mounts and registers this phone for push (usePushNotifications).
  }, []);

  /** Clears the session locally; `callServer` also ends it on the server (deletes the push device). */
  const endSession = useCallback(async (callServer: boolean) => {
    if (loggingOut.current) return;
    loggingOut.current = true;
    try {
      if (callServer) await authService.logout().catch(() => undefined); // still log out offline
      await secureStorage.remove(STORAGE_KEYS.session);
      setSession(null);
    } finally {
      loggingOut.current = false;
    }
  }, []);

  const logout = useCallback(() => endSession(true), [endSession]);

  // The session couldn't be refreshed (logged in on another phone, or ended on the server).
  useEffect(() => {
    setSessionExpiredHandler(() => {
      endSession(false).catch(() => {});
    });
    return () => setSessionExpiredHandler(null);
  }, [endSession]);

  const value = useMemo(
    () => ({ session, isLoading, login, logout }),
    [session, isLoading, login, logout],
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
};

export const useAuth = (): AuthContextType => {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth must be used inside <AuthProvider>');
  return ctx;
};
