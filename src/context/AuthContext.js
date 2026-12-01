import React, { createContext, useContext, useState, useEffect } from 'react';
import * as SecureStore from 'expo-secure-store';
import {
  apiFetch,
  setUnauthorizedHandler,
  setForbiddenHandler,
} from '../services/api';

const AuthContext = createContext();

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const [loadingSession, setLoadingSession] = useState(true);
  const [forbiddenError, setForbiddenError] = useState('');

  const clearStoredSession = async () => {
    await SecureStore.deleteItemAsync('user_token');
    await SecureStore.deleteItemAsync('user_data');
    setUser(null);
  };

  const logout = async () => {
    setForbiddenError('');
    await clearStoredSession();
  };

  useEffect(() => {
    setUnauthorizedHandler(async () => {
      setForbiddenError('');
      await clearStoredSession();
    });

    setForbiddenHandler((msg) => {
      setForbiddenError(msg);
    });

    const restaurarSesion = async () => {
      try {
        const token = await SecureStore.getItemAsync('user_token');
        if (!token) {
          setLoadingSession(false);
          return;
        }
        const data = await apiFetch('/api/auth/me');
        const userData = data.user || data;
        setUser(userData);
        await SecureStore.setItemAsync('user_data', JSON.stringify(userData));
      } catch {
        await clearStoredSession();
      } finally {
        setLoadingSession(false);
      }
    };

    restaurarSesion();
  }, []);

  const login = async (email, password) => {
    setForbiddenError('');
    const data = await apiFetch('/api/auth/login', {
      method: 'POST',
      body: { email, password },
    });
    const token = data.token || data.accessToken;
    const userData = data.user || data;
    await SecureStore.setItemAsync('user_token', token);
    await SecureStore.setItemAsync('user_data', JSON.stringify(userData));
    setUser(userData);
    return userData;
  };

  const register = async (formData) => {
    return await apiFetch('/api/auth/register', {
      method: 'POST',
      body: { ...formData, rol: 'USER' },
    });
  };

  return (
    <AuthContext.Provider
      value={{
        user,
        loadingSession,
        forbiddenError,
        clearForbiddenError: () => setForbiddenError(''),
        login,
        register,
        logout,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => useContext(AuthContext);