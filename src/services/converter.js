import { Platform } from 'react-native';
import * as FileSystem from 'expo-file-system';
import * as Sharing from 'expo-sharing';
import { API_URL } from '../theme';
import AsyncStorage from '@react-native-async-storage/async-storage';
export const TOOLS = [
  {
    id: 'doc2pdf',
    title: 'Word → PDF',
    icon: 'document-text',
    from: ['doc', 'docx', 'odt', 'rtf'],
    to: 'pdf',
  },
  {
    id: 'pdf2doc',
    title: 'PDF → Word',
    icon: 'document',
    from: ['pdf'],
    to: 'docx',
    premium: true,
  },
  {
    id: 'xls2pdf',
    title: 'Excel → PDF',
    icon: 'grid',
    from: ['xls', 'xlsx', 'csv'],
    to: 'pdf',
  },
  {
    id: 'ppt2pdf',
    title: 'PowerPoint → PDF',
    icon: 'easel',
    from: ['ppt', 'pptx'],
    to: 'pdf',
  },
  {
    id: 'img2pdf',
    title: 'Image → PDF',
    icon: 'image',
    from: ['jpg', 'jpeg', 'png'],
    to: 'pdf',
  },
  {
    id: 'txt2pdf',
    title: 'Text → PDF',
    icon: 'reader',
    from: ['txt'],
    to: 'pdf',
  },
  {
    id: 'pdf2txt',
    title: 'PDF → Text',
    icon: 'text',
    from: ['pdf'],
    to: 'txt',
    premium: true,
  },
  {
    id: 'pdf2xls',
    title: 'PDF → Excel',
    icon: 'stats-chart',
    from: ['pdf'],
    to: 'xlsx',
    premium: true,
  },
];
// export async function convert(tool, file) {
//   const form = new FormData();
//   if (Platform.OS === 'web') {
//     const blob = await (await fetch(file.uri)).blob();
//     form.append('file', blob, file.name);
//   } else
//     form.append('file', {
//       uri: file.uri,
//       name: file.name,
//       type: file.mimeType || 'application/octet-stream',
//     });
//   form.append('tool', tool.id);
//   const r = await fetch(`${API_URL}/convert`, { method: 'POST', body: form });
//   const j = await r.json();
//   if (!r.ok) throw new Error(j.error || 'Conversion failed');
//   const url = API_URL + j.url;
//   const name = file.name.replace(/\.[^.]+$/, '') + '.' + tool.to;
//   if (Platform.OS === 'web') {
//     const a = document.createElement('a');
//     a.href = url;
//     a.download = name;
//     a.click();
//     return;
//   }
//   const dest = FileSystem.documentDirectory + name;
//   await FileSystem.downloadAsync(url, dest);
//   if (await Sharing.isAvailableAsync()) await Sharing.shareAsync(dest);
// }

export async function convert(tool, file) {
  // 1. Get login token
  const token = await AsyncStorage.getItem('dc_token');

  if (!token) {
    throw new Error('Please login again.');
  }

  // 2. Prepare file
  const form = new FormData();

  if (Platform.OS === 'web') {
    const response = await fetch(file.uri);
    const blob = await response.blob();

    form.append('file', blob, file.name);
  } else {
    form.append('file', {
      uri: file.uri,
      name: file.name,
      type: file.mimeType || 'application/octet-stream',
    });
  }

  form.append('tool', tool.id);

  // 3. Send conversion request with JWT
  const response = await fetch(`${API_URL}/api/convert`, {
    method: 'POST',
    headers: {
      Authorization: `Bearer ${token}`,
    },
    body: form,
  });

  const data = await response.json();

  if (!response.ok) {
    throw new Error(data.detail || 'Conversion failed');
  }

  // 4. Download converted file
  const downloadUrl = `${API_URL}${data.url}`;
  const fileName = data.filename;

  if (Platform.OS === 'web') {
    const downloadResponse = await fetch(downloadUrl, {
      headers: {
        Authorization: `Bearer ${token}`,
      },
    });

    if (!downloadResponse.ok) {
      throw new Error('Could not download converted file.');
    }

    const blob = await downloadResponse.blob();
    const objectUrl = URL.createObjectURL(blob);

    const a = document.createElement('a');
    a.href = objectUrl;
    a.download = fileName;
    a.click();

    URL.revokeObjectURL(objectUrl);
  } else {
    const destination = FileSystem.documentDirectory + fileName;

    await FileSystem.downloadAsync(downloadUrl, destination, {
      headers: {
        Authorization: `Bearer ${token}`,
      },
    });

    if (await Sharing.isAvailableAsync()) {
      await Sharing.shareAsync(destination);
    }
  }

  return data;
}
