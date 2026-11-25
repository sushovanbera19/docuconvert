import React from 'react';
import {
  Text,
  TouchableOpacity,
  Alert,
  Platform,
  ScrollView,
} from 'react-native';
import { Btn, Screen, s } from '../components';
import { useAuth } from '../context/AuthContext';
import { C } from '../theme';
const PLANS = [
  { id: 'monthly', name: 'Monthly', price: '$4.99 / month' },
  { id: 'yearly', name: 'Yearly', price: '$39.99 / year (save 33%)' },
];
const PERKS = [
  'Unlimited conversions',
  'PDF → Word / Text / Excel tools',
  'Files up to 100 MB',
  'No ads, priority processing',
];
export default function Premium() {
  const { user, subscribe, cancel } = useAuth();
  const buy = async (id) => {
    await subscribe(id);
    Platform.OS === 'web'
      ? window.alert('Premium activated (demo)')
      : Alert.alert(
          'Premium activated',
          'Demo purchase. Connect RevenueCat/Stripe for real payments.'
        );
  };
  return (
    <Screen>
      <ScrollView>
        <Text style={s.h1}>⚡ Go Premium</Text>
        {PERKS.map((p) => (
          <Text key={p} style={{ color: C.text, marginVertical: 3 }}>
            ✓ {p}
          </Text>
        ))}
        <Text style={{ height: 16 }} />
        {user.premium ? (
          <>
            <Text style={s.p}>Active plan: {user.plan}</Text>
            <Btn ghost title="Cancel subscription" onPress={cancel} />
          </>
        ) : (
          PLANS.map((p) => (
            <TouchableOpacity
              key={p.id}
              style={[s.card, { borderColor: C.accent }]}
              onPress={() => buy(p.id)}
            >
              <Text
                style={{ color: C.accent, fontWeight: '800', fontSize: 18 }}
              >
                {p.name}
              </Text>
              <Text style={{ color: C.text }}>{p.price}</Text>
            </TouchableOpacity>
          ))
        )}
      </ScrollView>
    </Screen>
  );
}
