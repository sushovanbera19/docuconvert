import React from 'react';
import {
  Text,
  TextInput,
  TouchableOpacity,
  StyleSheet,
  View,
} from 'react-native';
import { C } from './theme';
export const Btn = ({ title, onPress, ghost, disabled }) => (
  <TouchableOpacity
    disabled={disabled}
    onPress={onPress}
    style={[s.btn, ghost && s.ghost, disabled && { opacity: 0.4 }]}
  >
    <Text style={[s.bt, ghost && { color: C.accent }]}>{title}</Text>
  </TouchableOpacity>
);
export const Input = (p) => (
  <TextInput placeholderTextColor={C.muted} {...p} style={s.in} />
);
export const Screen = ({ children, style }) => (
  <View
    style={[
      {
        flex: 1,
        backgroundColor: C.bg,
        padding: 20,
        width: '100%',
        maxWidth: 600,
        alignSelf: 'center',
      },
      style,
    ]}
  >
    {children}
  </View>
);
export const s = StyleSheet.create({
  btn: {
    backgroundColor: C.accent,
    padding: 14,
    borderRadius: 12,
    alignItems: 'center',
    marginVertical: 6,
  },
  ghost: { backgroundColor: 'transparent', borderWidth: 1, borderColor: C.mid },
  bt: { color: C.bg, fontWeight: '800', fontSize: 16 },
  in: {
    backgroundColor: C.surface,
    borderWidth: 1,
    borderColor: C.mid,
    color: C.text,
    padding: 14,
    borderRadius: 12,
    marginVertical: 6,
  },
  h1: { color: C.accent, fontSize: 30, fontWeight: '900', marginBottom: 6 },
  p: { color: C.muted, marginBottom: 16 },
  card: {
    backgroundColor: C.surface,
    borderWidth: 1,
    borderColor: C.deep,
    borderRadius: 16,
    padding: 16,
    margin: 6,
  },
});
