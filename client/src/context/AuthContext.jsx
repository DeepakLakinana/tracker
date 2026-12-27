import React, { createContext, useCallback, useContext, useState } from 'react';
import { apiFetch } from '../api/client.js';
import {
  loadIsDemoMode,
  loadSession,
  saveIsDemoMode,
  saveSession,
} from '../sync/storage.js';

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [session, setSession] = useState(() => loadSession());
  const [isDemoMode, setIsDemoMode] = useState(() => loadIsDemoMode());
  const [authExpired, setAuthExpired] = useState(false);

  const persistSession = useCallback((nextSession) => {
    setSession(nextSession);
    saveSession(nextSession);
    setAuthExpired(false);
    setIsDemoMode(false);
    saveIsDemoMode(false);
  }, []);

  const login = useCallback(
    async ({ email, password }) => {
      const res = await apiFetch('/api/auth/login', {
        method: 'POST',
        body: { email, password },
      });
      persistSession({ token: res.token, user: res.user });
      return res;
    },
    [persistSession]
  );

  const register = useCallback(
    async ({ name, email, password }) => {
      const res = await apiFetch('/api/auth/register', {
        method: 'POST',
        body: { name, email, password },
      });
      persistSession({ token: res.token, user: res.user });
      return res;
    },
    [persistSession]
  );

  const enterDemoMode = useCallback(() => {
    setSession(null);
    saveSession(null);
    setAuthExpired(false);
    setIsDemoMode(true);
    saveIsDemoMode(true);
  }, []);

  const exitDemoMode = useCallback(() => {
    setIsDemoMode(false);
    saveIsDemoMode(false);
  }, []);

  /**
   * Called on a 401 from /api/sync/*. Keeps session user identity and local queue intact
   * so user can re-authenticate and immediately resume flushing pending writes.
   */
  const markAuthExpired = useCallback(() => {
    setAuthExpired(true);
  }, []);

  const logout = useCallback(() => {
    setSession(null);
    saveSession(null);
    setAuthExpired(false);
    setIsDemoMode(false);
    saveIsDemoMode(false);
  }, []);

  return (
    <AuthContext.Provider
      value={{
        session,
        user: session?.user || null,
        token: session?.token || null,
        isDemoMode,
        authExpired,
        login,
        register,
        enterDemoMode,
        exitDemoMode,
        markAuthExpired,
        logout,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  return useContext(AuthContext);
}
