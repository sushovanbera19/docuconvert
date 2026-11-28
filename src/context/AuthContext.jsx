
import React, {
  createContext,
  useContext,
  useEffect,
  useState,
} from 'react';

import AsyncStorage from '@react-native-async-storage/async-storage';
import { API_URL } from '../theme';

const Ctx = createContext();

export const useAuth = () => useContext(Ctx);

const K = {
  session: 'dc_session',
  token: 'dc_token',
};

// Common function for communicating with FastAPI
const apiRequest = async (
  endpoint,
  method = 'GET',
  body = null,
  token = null
) => {
  const headers = {
    'Content-Type': 'application/json',
  };

  if (token) {
    headers.Authorization = `Bearer ${token}`;
  }

  const response = await fetch(`${API_URL}${endpoint}`, {
    method,
    headers,
    ...(body ? { body: JSON.stringify(body) } : {}),
  });

  const data = await response.json();

  if (!response.ok) {
    throw new Error(
      typeof data.detail === 'string'
        ? data.detail
        : 'Something went wrong. Please try again.'
    );
  }

  return data;
};

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);

  // Restore login session when app opens
  useEffect(() => {
    const restoreSession = async () => {
      try {
        const token = await AsyncStorage.getItem(K.token);

        if (!token) return;

        const data = await apiRequest(
          '/api/auth/me',
          'GET',
          null,
          token
        );

        const u = {
          id: data.id,
          name: data.full_name,
          full_name: data.full_name,
          email: data.email,
          premium: false,
          plan: null,
        };

        setUser(u);
        await AsyncStorage.setItem(K.session, JSON.stringify(u));
      } catch (error) {
        await AsyncStorage.multiRemove([K.token, K.session]);
        setUser(null);
      } finally {
        setLoading(false);
      }
    };

    restoreSession();
  }, []);

  // Save authenticated user and token
  const saveSession = async (data) => {
    const token = data.access_token;

    const u = {
      id: data.user.id,
      name: data.user.full_name,
      full_name: data.user.full_name,
      email: data.user.email,
      premium: false,
      plan: null,
    };

    await AsyncStorage.setItem(K.token, token);
    await AsyncStorage.setItem(K.session, JSON.stringify(u));

    setUser(u);

    return u;
  };

  // Register through FastAPI
  const register = async (name, email, password) => {
    name = name.trim();
    email = email.trim().toLowerCase();

    if (!name || !email.includes('@') || password.length < 8) {
      throw new Error(
        'Enter your name, a valid email and a password of at least 8 characters.'
      );
    }

    const data = await apiRequest(
      '/api/auth/register',
      'POST',
      {
        full_name: name,
        email,
        password,
      }
    );

    await saveSession(data);
  };

  // Login through FastAPI
  const login = async (email, password) => {
    email = email.trim().toLowerCase();

    if (!email || !password) {
      throw new Error('Enter your email and password.');
    }

    const data = await apiRequest(
      '/api/auth/login',
      'POST',
      {
        email,
        password,
      }
    );

    await saveSession(data);
  };

  // Logout
  const logout = async () => {
    await AsyncStorage.multiRemove([K.token, K.session]);
    setUser(null);
  };

  // Temporary local subscription handling
  const save = async (u) => {
    setUser(u);
    await AsyncStorage.setItem(K.session, JSON.stringify(u));
  };

  const subscribe = async (plan) =>
    save({ ...user, premium: true, plan });

  const cancel = async () =>
    save({ ...user, premium: false, plan: null });

  return (
    <Ctx.Provider
      value={{
        user,
        loading,
        register,
        login,
        logout,
        subscribe,
        cancel,
      }}
    >
      {children}
    </Ctx.Provider>
  );
}
