import React, { useState } from 'react';
import { Text, Alert, Platform } from 'react-native';
import { Btn, Input, Screen, s } from '../components';
import { useAuth } from '../context/AuthContext';
const msg = (e) =>
  Platform.OS === 'web'
    ? window.alert(e.message)
    : Alert.alert('Error', e.message);
export function Login({ navigation }) {
  const { login } = useAuth();
  const [e, setE] = useState('');
  const [p, setP] = useState('');
  return (
    <Screen style={{ justifyContent: 'center' }}>
      <Text style={s.h1}>DocuConvert</Text>
      <Text style={s.p}>Sign in to convert your documents.</Text>
      <Input
        placeholder="Email"
        autoCapitalize="none"
        keyboardType="email-address"
        value={e}
        onChangeText={setE}
      />
      <Input
        placeholder="Password"
        secureTextEntry
        value={p}
        onChangeText={setP}
      />
      <Btn title="Login" onPress={() => login(e, p).catch(msg)} />
      <Btn
        ghost
        title="Create account"
        onPress={() => navigation.navigate('Register')}
      />
    </Screen>
  );
}
export function Register({ navigation }) {
  const { register } = useAuth();
  const [n, setN] = useState('');
  const [e, setE] = useState('');
  const [p, setP] = useState('');
  return (
    <Screen style={{ justifyContent: 'center' }}>
      <Text style={s.h1}>Create account</Text>
      <Text style={s.p}>Free plan: 3 conversions per day.</Text>
      <Input placeholder="Full name" value={n} onChangeText={setN} />
      <Input
        placeholder="Email"
        autoCapitalize="none"
        value={e}
        onChangeText={setE}
      />
      <Input
        placeholder="Password (6+ chars)"
        secureTextEntry
        value={p}
        onChangeText={setP}
      />
      <Btn title="Register" onPress={() => register(n, e, p).catch(msg)} />
      <Btn ghost title="Back to login" onPress={() => navigation.goBack()} />
    </Screen>
  );
}
