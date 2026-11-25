import React from 'react';
import { Text, FlatList, TouchableOpacity } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { Screen, s } from '../components';
import { TOOLS } from '../services/converter';
import { useAuth, FREE_LIMIT } from '../context/AuthContext';
import { C } from '../theme';
export default function Home({ navigation }) {
  const { user, used } = useAuth();
  return (
    <Screen>
      <Text style={s.h1}>Hello, {user.name.split(' ')[0]}</Text>
      <Text style={s.p}>
        {user.premium
          ? '⚡ Premium — unlimited conversions'
          : `Free plan: ${used}/${FREE_LIMIT} conversions today`}
      </Text>
      <FlatList
        data={TOOLS}
        numColumns={2}
        keyExtractor={(t) => t.id}
        renderItem={({ item }) => (
          <TouchableOpacity
            style={[s.card, { flex: 1, alignItems: 'center' }]}
            onPress={() => navigation.navigate('Convert', { tool: item })}
          >
            <Ionicons name={item.icon} size={34} color={C.accent} />
            <Text
              style={{
                color: C.text,
                fontWeight: '700',
                marginTop: 8,
                textAlign: 'center',
              }}
            >
              {item.title}
            </Text>
            {item.premium && (
              <Text style={{ color: C.accent, fontSize: 11, marginTop: 4 }}>
                ★ PREMIUM
              </Text>
            )}
          </TouchableOpacity>
        )}
      />
    </Screen>
  );
}
