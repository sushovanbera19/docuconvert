import { Platform } from 'react-native';
import * as FileSystem from 'expo-file-system';
import * as Sharing from 'expo-sharing';
import { API_URL } from '../theme';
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
export async function convert(tool, file) {
  const form = new FormData();
  if (Platform.OS === 'web') {
    const blob = await (await fetch(file.uri)).blob();
    form.append('file', blob, file.name);
  } else
    form.append('file', {
      uri: file.uri,
      name: file.name,
      type: file.mimeType || 'application/octet-stream',
    });
  form.append('tool', tool.id);
  const r = await fetch(`${API_URL}/convert`, { method: 'POST', body: form });
  const j = await r.json();
  if (!r.ok) throw new Error(j.error || 'Conversion failed');
  const url = API_URL + j.url;
  const name = file.name.replace(/\.[^.]+$/, '') + '.' + tool.to;
  if (Platform.OS === 'web') {
    const a = document.createElement('a');
    a.href = url;
    a.download = name;
    a.click();
    return;
  }
  const dest = FileSystem.documentDirectory + name;
  await FileSystem.downloadAsync(url, dest);
  if (await Sharing.isAvailableAsync()) await Sharing.shareAsync(dest);
}
