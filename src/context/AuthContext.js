import React, { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import * as auth from '../services/auth';

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    auth
      .restoreSession()
      .then(setUser)
      .catch(() => setUser(null))
      .finally(() => setLoading(false));
  }, []);

  const wrap = useCallback(
    (fn) => async (...args) => {
      const u = await fn(...args);
      setUser(u);
      return u;
    },
    []
  );

  const value = useMemo(
    () => ({
      user,
      loading,
      login: wrap(auth.login),
      register: auth.register,
      loginWithGoogle: wrap(auth.loginWithGoogle),
      forgotPassword: auth.forgotPassword,
      updateProfile: async (patch) => setUser(await auth.updateProfile(user.email, patch)),
      logout: async () => {
        await auth.logout();
        setUser(null);
      },
    }),
    [user, loading, wrap]
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export const useAuth = () => useContext(AuthContext);
