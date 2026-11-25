import React, { createContext, useContext, useEffect, useState } from 'react';
import AsyncStorage from '@react-native-async-storage/async-storage';
const Ctx = createContext();
export const useAuth = () => useContext(Ctx);
const K = { users: 'dc_users', session: 'dc_session', usage: 'dc_usage' };
const today = () => new Date().toISOString().slice(0, 10);
export const FREE_LIMIT = 3;
// NOTE: demo auth stored on device. Replace with Firebase/Supabase/your API for production (hash passwords server-side).
export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);
  const [used, setUsed] = useState(0);
  const load = async (u) => {
    const raw = JSON.parse((await AsyncStorage.getItem(K.usage)) || '{}');
    setUsed(raw[u.email]?.date === today() ? raw[u.email].n : 0);
  };
  useEffect(() => {
    (async () => {
      const s = await AsyncStorage.getItem(K.session);
      if (s) {
        const u = JSON.parse(s);
        setUser(u);
        await load(u);
      }
      setLoading(false);
    })();
  }, []);
  const users = async () =>
    JSON.parse((await AsyncStorage.getItem(K.users)) || '[]');
  const save = async (u) => {
    setUser(u);
    await AsyncStorage.setItem(K.session, JSON.stringify(u));
    const all = await users();
    await AsyncStorage.setItem(
      K.users,
      JSON.stringify(all.map((x) => (x.email === u.email ? { ...x, ...u } : x)))
    );
  };
  const register = async (name, email, password) => {
    email = email.trim().toLowerCase();
    if (!name || !email.includes('@') || password.length < 6)
      throw new Error('Enter a name, valid email and a 6+ character password.');
    const all = await users();
    if (all.find((x) => x.email === email))
      throw new Error('Email already registered.');
    const u = { name, email, premium: false, plan: null };
    await AsyncStorage.setItem(
      K.users,
      JSON.stringify([...all, { ...u, password }])
    );
    await AsyncStorage.setItem(K.session, JSON.stringify(u));
    setUser(u);
    setUsed(0);
  };
  const login = async (email, password) => {
    email = email.trim().toLowerCase();
    const f = (await users()).find(
      (x) => x.email === email && x.password === password
    );
    if (!f) throw new Error('Invalid email or password.');
    const { password: _, ...u } = f;
    await AsyncStorage.setItem(K.session, JSON.stringify(u));
    setUser(u);
    await load(u);
  };
  const logout = async () => {
    await AsyncStorage.removeItem(K.session);
    setUser(null);
  };
  const subscribe = async (plan) => save({ ...user, premium: true, plan }); // replace with RevenueCat / Stripe purchase flow
  const cancel = async () => save({ ...user, premium: false, plan: null });
  const count = async () => {
    const raw = JSON.parse((await AsyncStorage.getItem(K.usage)) || '{}');
    const n = (raw[user.email]?.date === today() ? raw[user.email].n : 0) + 1;
    raw[user.email] = { date: today(), n };
    await AsyncStorage.setItem(K.usage, JSON.stringify(raw));
    setUsed(n);
  };
  return (
    <Ctx.Provider
      value={{
        user,
        loading,
        used,
        register,
        login,
        logout,
        subscribe,
        cancel,
        count,
      }}
    >
      {children}
    </Ctx.Provider>
  );
}
