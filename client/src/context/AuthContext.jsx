import { createContext, useContext, useEffect, useState } from 'react';
import api, { clearSession, getSavedUser, getToken, isTokenExpired, saveSession, saveUser } from '../api';

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [token, setToken] = useState(() => {
    const t = getToken();
    if (t && isTokenExpired(t)) {
      clearSession();
      return null;
    }
    return t;
  });
  const [user, setUser] = useState(() => (token ? getSavedUser() : null));
  // While true, the app has a token but has not confirmed it with the server yet.
  const [checking, setChecking] = useState(Boolean(token));

  // On app load, ask the server whether the saved token is still valid
  // BEFORE showing any private content (devlab slide 16).
  useEffect(() => {
    if (!token) return;
    let cancelled = false;
    api.get('/auth/me')
      .then(({ data }) => {
        if (cancelled) return;
        setUser(data.user);
        saveUser(data.user);
      })
      .catch(() => {
        if (cancelled) return;
        clearSession();
        setToken(null);
        setUser(null);
      })
      .finally(() => {
        if (!cancelled) setChecking(false);
      });
    return () => {
      cancelled = true;
    };
    // Only on first load; login/register already return a fresh, valid token.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const startSession = (data, remember) => {
    saveSession(data.token, data.user, remember);
    setToken(data.token);
    setUser(data.user);
  };

  const login = async (email, password, remember = true) => {
    const { data } = await api.post('/auth/login', { email, password, remember });
    startSession(data, remember);
  };

  const register = async (email, password, name, remember = true) => {
    const { data } = await api.post('/auth/register', { email, password, name, remember });
    startSession(data, remember);
  };

  const changePassword = async (currentPassword, newPassword) => {
    await api.put('/auth/password', { currentPassword, newPassword });
  };

  const logout = () => {
    clearSession();
    setToken(null);
    setUser(null);
  };

  return (
    <AuthContext.Provider value={{ user, token, checking, login, register, changePassword, logout }}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  return useContext(AuthContext);
}
