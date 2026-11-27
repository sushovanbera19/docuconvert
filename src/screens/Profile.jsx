import React from 'react';
import { Text } from 'react-native';
import { Btn, Screen, s } from '../components';
import { useAuth } from '../context/AuthContext';
import { C } from '../theme';
export default function Profile() {
  const { user, logout } = useAuth();
  return (
    <Screen>
      <Text style={s.h1}>{user.name}</Text>
      <Text style={s.p}>{user.email}</Text>
      <Text style={{ color: C.text, marginBottom: 20 }}>
        Plan: {user.premium ? `Premium (${user.plan})` : 'Free'}
      </Text>
      <Btn title="Log out" onPress={logout} />
    </Screen>
  );
}
