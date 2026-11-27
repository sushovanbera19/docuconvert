import React, { useState } from 'react';
import { Text, ActivityIndicator, Alert, Platform } from 'react-native';
import * as DocumentPicker from 'expo-document-picker';
import { Btn, Screen, s } from '../components';
import { convert } from '../services/converter';
import { useAuth, FREE_LIMIT } from '../context/AuthContext';
import { C } from '../theme';
const say = (t, m) =>
  Platform.OS === 'web' ? window.alert(t + '\n' + m) : Alert.alert(t, m);
export default function Convert({ route, navigation }) {
  const { tool } = route.params;
  const { user, used, count } = useAuth();
  const [file, setFile] = useState(null);
  const [busy, setBusy] = useState(false);
  const locked = tool.premium && !user.premium;
  const pick = async () => {
    const r = await DocumentPicker.getDocumentAsync({
      copyToCacheDirectory: true,
    });
    if (r.canceled) return;
    const f = r.assets[0];
    const ext = f.name.split('.').pop().toLowerCase();
    if (!tool.from.includes(ext))
      return say('Wrong file type', 'Please choose: ' + tool.from.join(', '));
    if (!user.premium && f.size > 5 * 1024 * 1024)
      return say(
        'File too large',
        'Free plan limit is 5 MB. Upgrade to Premium for 100 MB.'
      );
    setFile(f);
  };
  const run = async () => {
    if (!user.premium && used >= FREE_LIMIT)
      return navigation.navigate('Premium');
    setBusy(true);
    try {
      await convert(tool, file);
      await count();
      say('Done', 'Your file was converted.');
    } catch (e) {
      say('Error', e.message);
    }
    setBusy(false);
  };
  return (
    <Screen>
      <Text style={s.h1}>{tool.title}</Text>
      <Text style={s.p}>Accepted: {tool.from.join(', ')}</Text>
      {locked ? (
        <>
          <Text style={{ color: C.text, marginBottom: 12 }}>
            This tool is available on Premium.
          </Text>
          <Btn
            title="Upgrade to Premium"
            onPress={() => navigation.navigate('Premium')}
          />
        </>
      ) : (
        <>
          <Btn ghost title={file ? file.name : 'Choose file'} onPress={pick} />
          {busy ? (
            <ActivityIndicator color={C.accent} size="large" />
          ) : (
            <Btn title="Convert" disabled={!file} onPress={run} />
          )}
        </>
      )}
    </Screen>
  );
}
