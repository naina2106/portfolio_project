import React, { createContext, useContext, useEffect, useState } from 'react';
import { apiFetch, clearStoredSession, getStoredSession, setStoredSession } from '../lib/api';

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [user, setUser] = useState(() => getStoredSession().user);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const handleUnauthorized = () => {
      clearStoredSession();
      setUser(null);
    };
    window.addEventListener('cms:unauthorized', handleUnauthorized);
    return () => window.removeEventListener('cms:unauthorized', handleUnauthorized);
  }, []);

  useEffect(() => {
    const { accessToken } = getStoredSession();
    if (!accessToken) {
      setLoading(false);
      return;
    }
    apiFetch('/auth/me')
      .then((res) => {
        setUser(res.user);
        setStoredSession({ user: res.user });
      })
      .catch(() => {
        clearStoredSession();
        setUser(null);
      })
      .finally(() => setLoading(false));
  }, []);

  async function login(email, password) {
    const data = await apiFetch('/auth/login', {
      method: 'POST',
      body: JSON.stringify({ email, password }),
    });
    setStoredSession(data);
    setUser(data.user);
    return data.user;
  }

  async function logout() {
    const { refreshToken } = getStoredSession();
    try {
      await apiFetch('/auth/logout', {
        method: 'POST',
        body: JSON.stringify({ refreshToken }),
      });
    } catch {
      // ignore logout error
    }
    clearStoredSession();
    setUser(null);
  }

  return (
    <AuthContext.Provider value={{ user, loading, login, logout }}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  return useContext(AuthContext);
}
