
import React, { useState } from 'react';
import { Text, ActivityIndicator, Alert, Platform } from 'react-native';
import * as DocumentPicker from 'expo-document-picker';
import { Btn, Screen, s } from '../components';
import { convert } from '../services/converter';
import { useAuth } from '../context/AuthContext';
import { C } from '../theme';

const say = (t, m) =>
  Platform.OS === 'web'
    ? window.alert(t + '\n' + m)
    : Alert.alert(t, m);

export default function Convert({ route }) {
  const { tool } = route.params;
  const { user } = useAuth();

  const [file, setFile] = useState(null);
  const [busy, setBusy] = useState(false);

  const pick = async () => {
    const r = await DocumentPicker.getDocumentAsync({
      copyToCacheDirectory: true,
    });

    if (r.canceled) return;

    const f = r.assets[0];
    const ext = f.name.split('.').pop().toLowerCase();

    if (!tool.from.includes(ext)) {
      return say(
        'Wrong file type',
        'Please choose: ' + tool.from.join(', ')
      );
    }

    if (f.size > 5 * 1024 * 1024) {
      return say(
        'File too large',
        'Maximum file size is 5 MB.'
      );
    }

    setFile(f);
  };

  const run = async () => {
    if (!file) return;

    setBusy(true);

    try {
      await convert(tool, file);
      say('Done', 'Your file was converted.');
    } catch (e) {
      say('Error', e.message);
    } finally {
      setBusy(false);
    }
  };

  return (
    <Screen>
      <Text style={s.h1}>{tool.title}</Text>
      <Text style={s.p}>
        Accepted: {tool.from.join(', ')}
      </Text>

      <Btn
        ghost
        title={file ? file.name : 'Choose file'}
        onPress={pick}
      />

      {busy ? (
        <ActivityIndicator color={C.accent} size="large" />
      ) : (
        <Btn
          title="Convert"
          disabled={!file}
          onPress={run}
        />
      )}
    </Screen>
  );
}
