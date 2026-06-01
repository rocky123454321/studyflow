import React, { useRef, useState, useCallback, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  StatusBar,
  TextInput,
  Modal,
  Platform,
  Alert,
  ScrollView,
  ActivityIndicator,
  FlatList,
  KeyboardAvoidingView,
  Animated,
  Keyboard,
  Share,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { router } from 'expo-router';
import * as DocumentPicker from 'expo-document-picker';
import * as FileSystem from 'expo-file-system';
import * as Sharing from 'expo-sharing';
import * as Print from 'expo-print';
import * as MediaLibrary from 'expo-media-library';
import { captureRef } from 'react-native-view-shot';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { Colors, Typography, Spacing, BorderRadius, Shadow } from '../../src/styles/theme';

// ─── Types ────────────────────────────────────────────────────────────────────
type DocFile = {
  id: string;
  title: string;
  content: string;
  updatedAt: number;
  createdAt: number;
  wordCount: number;
};

type Screen = 'list' | 'editor';
type ExportFormat = 'pdf' | 'png' | 'docx' | 'txt' | 'html' | 'md';

type ToolbarAction = {
  label: string;
  insert?: string;
  prefix?: string;
  icon?: string;
  action?: 'bold' | 'italic' | 'underline';
};

// ─── Storage helpers ──────────────────────────────────────────────────────────
const STORAGE_KEY = 'docs_list_v2';

const loadDocs = async (): Promise<DocFile[]> => {
  try {
    const raw = await AsyncStorage.getItem(STORAGE_KEY);
    return raw ? JSON.parse(raw) : [];
  } catch { return []; }
};

const saveDocs = async (docs: DocFile[]) => {
  try {
    await AsyncStorage.setItem(STORAGE_KEY, JSON.stringify(docs));
  } catch (e: any) {
    console.warn('Failed to save docs:', e?.message);
  }
};

// ─── Helpers ──────────────────────────────────────────────────────────────────
const sanitizeFilename = (name: string) =>
  name.replace(/[^a-z0-9_\-\s]/gi, '').trim().replace(/\s+/g, '_') || 'document';

const countWords = (text: string): number => {
  const t = text.trim();
  if (!t) return 0;
  return t.split(/\s+/).filter(w => w.length > 0).length;
};

const fmtDate = (ts: number) => {
  const d = new Date(ts);
  const now = Date.now();
  const diff = now - ts;
  if (diff < 60_000) return 'Just now';
  if (diff < 3_600_000) return `${Math.floor(diff / 60_000)}m ago`;
  if (diff < 86_400_000) return `${Math.floor(diff / 3_600_000)}h ago`;
  return d.toLocaleDateString('en-PH', { month: 'short', day: 'numeric', year: 'numeric' });
};

const uid = () => Date.now().toString(36) + Math.random().toString(36).slice(2, 6);

// ─── .docx text extractor (pure JS, no WebView) ───────────────────────────────
const extractDocxText = async (uri: string): Promise<string> => {
  try {
    const b64 = await FileSystem.readAsStringAsync(uri, {
      encoding: FileSystem.EncodingType.Base64,
    });
    const bytes = atob(b64);
    const bodyMatch = bytes.match(/<w:body[^>]*>([\s\S]*?)<\/w:body>/);
    if (!bodyMatch) return '(Could not read .docx content. File may be encrypted or corrupted.)';
    const body = bodyMatch[1];
    const paragraphs: string[] = [];
    const paraRegex = /<w:p[ >]([\s\S]*?)<\/w:p>/g;
    let paraMatch;
    while ((paraMatch = paraRegex.exec(body)) !== null) {
      const para = paraMatch[1];
      const styleMatch = para.match(/<w:pStyle[^>]+w:val="([^"]+)"/);
      const style = styleMatch ? styleMatch[1] : '';
      const textRuns: string[] = [];
      const tRegex = /<w:t[^>]*>([^<]*)<\/w:t>/g;
      let tMatch;
      while ((tMatch = tRegex.exec(para)) !== null) textRuns.push(tMatch[1]);
      const lineText = textRuns.join('').trim();
      if (!lineText) { paragraphs.push(''); continue; }
      if (style.toLowerCase().includes('heading1') || style === 'Title') paragraphs.push('# ' + lineText);
      else if (style.toLowerCase().includes('heading2')) paragraphs.push('## ' + lineText);
      else if (style.toLowerCase().includes('heading3')) paragraphs.push('### ' + lineText);
      else paragraphs.push(lineText);
    }
    return paragraphs.join('\n') || '(No readable text found in document.)';
  } catch (e: any) {
    return '(Error reading file: ' + (e?.message || 'unknown') + ')';
  }
};

// ─── Content → HTML (for PDF export) ─────────────────────────────────────────
const contentToHtml = (title: string, content: string): string => {
  const lines = content.split('\n');
  let body = '';
  lines.forEach(line => {
    if (line.startsWith('# ')) body += `<h1>${line.slice(2)}</h1>\n`;
    else if (line.startsWith('## ')) body += `<h2>${line.slice(3)}</h2>\n`;
    else if (line.startsWith('### ')) body += `<h3>${line.slice(4)}</h3>\n`;
    else if (line.startsWith('> ')) body += `<blockquote>${line.slice(2)}</blockquote>\n`;
    else if (line.startsWith('• ') || line.startsWith('- ')) body += `<li>${line.slice(2)}</li>\n`;
    else if (/^\d+\.\s/.test(line)) body += `<li>${line.replace(/^\d+\.\s/, '')}</li>\n`;
    else if (line.trim() === '---') body += `<hr>\n`;
    else if (line.trim() === '') body += `<br>\n`;
    else body += `<p>${line}</p>\n`;
  });
  return `<!DOCTYPE html>
<html>
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <title>${title}</title>
  <style>
    * { box-sizing: border-box; margin: 0; padding: 0; }
    body {
      font-family: 'Georgia', serif;
      max-width: 700px;
      margin: 0 auto;
      padding: 48px 32px;
      font-size: 15px;
      line-height: 1.8;
      color: #1a1a1a;
    }
    h1 { font-size: 28px; font-weight: 700; margin: 0 0 16px; line-height: 1.25; }
    h2 { font-size: 22px; font-weight: 600; margin: 28px 0 12px; }
    h3 { font-size: 18px; font-weight: 600; margin: 22px 0 10px; }
    p { margin-bottom: 12px; }
    li { margin-bottom: 6px; margin-left: 20px; list-style: disc; }
    blockquote {
      border-left: 3px solid #185FA5;
      padding-left: 16px;
      color: #5F5E5A;
      font-style: italic;
      margin: 16px 0;
    }
    hr { border: none; border-top: 1px solid #E5E4E0; margin: 24px 0; }
    .doc-title {
      font-size: 32px;
      font-weight: 700;
      margin-bottom: 8px;
      padding-bottom: 16px;
      border-bottom: 2px solid #E5E4E0;
      margin-bottom: 28px;
    }
    .meta { font-size: 12px; color: #888; margin-bottom: 32px; }
  </style>
</head>
<body>
  <div class="doc-title">${title}</div>
  ${body}
</body>
</html>`;
};

// ─── Content → RTF (for .docx-compatible export) ─────────────────────────────
const contentToRtf = (title: string, content: string): string => {
  const escRtf = (s: string) => s
    .replace(/\\/g, '\\\\')
    .replace(/\{/g, '\\{')
    .replace(/\}/g, '\\}')
    .replace(/[^\x00-\x7F]/g, c => `\\u${c.charCodeAt(0)}?`);

  const lines = content.split('\n');
  let body = `{\\pard\\sb240\\sa120\\b\\fs40 ${escRtf(title)}\\b0\\par}\n`;

  lines.forEach(line => {
    if (line.startsWith('# ')) {
      body += `{\\pard\\sb200\\sa120\\b\\fs36 ${escRtf(line.slice(2))}\\b0\\par}\n`;
    } else if (line.startsWith('## ')) {
      body += `{\\pard\\sb160\\sa80\\b\\fs28 ${escRtf(line.slice(3))}\\b0\\par}\n`;
    } else if (line.startsWith('### ')) {
      body += `{\\pard\\sb120\\sa60\\b\\fs24 ${escRtf(line.slice(4))}\\b0\\par}\n`;
    } else if (line.startsWith('> ')) {
      body += `{\\pard\\li360\\ri360\\sl276\\slmult1\\i ${escRtf(line.slice(2))}\\i0\\par}\n`;
    } else if (line.startsWith('• ') || line.startsWith('- ')) {
      body += `{\\pard\\li360\\fi-180\\bullet  ${escRtf(line.slice(2))}\\par}\n`;
    } else if (line.trim() === '---') {
      body += `{\\pard\\brdrb\\brdrs\\brdrw10\\brsp20 \\par}\n`;
    } else if (line.trim() === '') {
      body += `{\\pard\\par}\n`;
    } else {
      body += `{\\pard\\sa120 ${escRtf(line)}\\par}\n`;
    }
  });

  return `{\\rtf1\\ansi\\deff0
{\\fonttbl
  {\\f0\\froman\\fcharset0 Georgia;}
  {\\f1\\fswiss\\fcharset0 Helvetica;}
}
{\\colortbl;\\red24\\green95\\blue165;\\red95\\green94\\blue90;}
\\paperw12240\\paperh15840
\\margl1800\\margr1800\\margt1440\\margb1440
\\f0\\fs24\\sl276\\slmult1
${body}
}`;
};

// ─── Content → Markdown ───────────────────────────────────────────────────────
const contentToMarkdown = (title: string, content: string): string => {
  return `# ${title}\n\n${content}`;
};

// ─── Render preview ───────────────────────────────────────────────────────────
const renderContent = (content: string) => {
  const lines = content.split('\n');
  return lines.map((line, i) => {
    if (line.startsWith('# ')) return <Text key={i} style={styles.h1}>{line.slice(2)}</Text>;
    if (line.startsWith('## ')) return <Text key={i} style={styles.h2}>{line.slice(3)}</Text>;
    if (line.startsWith('### ')) return <Text key={i} style={styles.h3}>{line.slice(4)}</Text>;
    if (line.startsWith('> ')) return <Text key={i} style={styles.blockquote}>{line.slice(2)}</Text>;
    if (line.startsWith('• ') || line.startsWith('- ')) {
      return (
        <View key={i} style={styles.listRow}>
          <Text style={styles.bullet}>•</Text>
          <Text style={styles.listItem}>{line.slice(2)}</Text>
        </View>
      );
    }
    if (/^\d+\.\s/.test(line)) {
      const num = line.match(/^(\d+)\./)?.[1] || '1';
      return (
        <View key={i} style={styles.listRow}>
          <Text style={styles.bullet}>{num}.</Text>
          <Text style={styles.listItem}>{line.replace(/^\d+\.\s/, '')}</Text>
        </View>
      );
    }
    if (line.trim() === '---') return <View key={i} style={styles.divider} />;
    if (line.trim() === '') return <View key={i} style={{ height: 8 }} />;
    return <Text key={i} style={styles.bodyLine}>{line}</Text>;
  });
};

// ─── Export format options ────────────────────────────────────────────────────
const EXPORT_OPTIONS: {
  format: ExportFormat;
  label: string;
  sub: string;
  iconName: keyof typeof Ionicons.glyphMap;
  bg: string;
  color: string;
  badge: string;
}[] = [
  {
    format: 'pdf',
    label: 'PDF',
    sub: 'Print-ready layout',
    iconName: 'document-text-outline',
    bg: '#FAECE7',
    color: '#993C1D',
    badge: 'Best quality',
  },
  {
    format: 'png',
    label: 'PNG Image',
    sub: 'Screenshot export',
    iconName: 'image-outline',
    bg: '#EEEDFE',
    color: '#534AB7',
    badge: 'Shareable',
  },
  {
    format: 'docx',
    label: 'Word (.docx)',
    sub: 'Editable document',
    iconName: 'reader-outline',
    bg: '#E6F1FB',
    color: '#185FA5',
    badge: 'Office',
  },
  {
    format: 'txt',
    label: 'Plain text',
    sub: '.txt file',
    iconName: 'document-outline',
    bg: '#EAF3DE',
    color: '#3B6D11',
    badge: 'Universal',
  },
  {
    format: 'html',
    label: 'HTML',
    sub: 'Web-ready export',
    iconName: 'code-outline',
    bg: '#FAEEDA',
    color: '#854F0B',
    badge: 'Styled',
  },
  {
    format: 'md',
    label: 'Markdown',
    sub: '.md file',
    iconName: 'list-outline',
    bg: '#F1EFE8',
    color: '#5F5E5A',
    badge: 'Developer',
  },
];

// ─── Toolbar buttons ──────────────────────────────────────────────────────────
const TOOLBAR_BTNS: ToolbarAction[] = [
  { label: 'H1', insert: '\n# ' },
  { label: 'H2', insert: '\n## ' },
  { label: 'H3', insert: '\n### ' },
  { label: 'B', insert: '**' },
  { label: 'I', insert: '_' },
  { label: '•', insert: '\n• ' },
  { label: '1.', insert: '\n1. ' },
  { label: '"', insert: '\n> ' },
  { label: '—', insert: '\n---\n' },
  { label: '[ ]', insert: '\n- [ ] ' },
];

// ─── Main Component ───────────────────────────────────────────────────────────
export default function DocsEditorScreen() {
  const [screen, setScreen] = useState<Screen>('list');
  const [docs, setDocs] = useState<DocFile[]>([]);
  const [currentDoc, setCurrentDoc] = useState<DocFile | null>(null);
  const [editContent, setEditContent] = useState('');
  const [editTitle, setEditTitle] = useState('');
  const [editingTitle, setEditingTitle] = useState(false);
  const [loading, setLoading] = useState(false);
  const [exportModal, setExportModal] = useState(false);
  const [exportingFormat, setExportingFormat] = useState<ExportFormat | null>(null);
  const [viewMode, setViewMode] = useState(false);
  const [docsLoaded, setDocsLoaded] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [showSearch, setShowSearch] = useState(false);
  const [findQuery, setFindQuery] = useState('');
  const [showFind, setShowFind] = useState(false);
  const [findCount, setFindCount] = useState(0);
  const [unsavedChanges, setUnsavedChanges] = useState(false);
  const [sortBy, setSortBy] = useState<'date' | 'title'>('date');

  const previewRef = useRef<View>(null);
  const editorInputRef = useRef<TextInput>(null);
  const autoSaveTimer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const toastAnim = useRef(new Animated.Value(0)).current;
  const toastMsg = useRef('');
  const [toastVisible, setToastVisible] = useState(false);

  useEffect(() => {
    loadDocs().then(d => { setDocs(d); setDocsLoaded(true); });
  }, []);

  // Auto-save while editing
  useEffect(() => {
    if (!currentDoc || screen !== 'editor') return;
    if (autoSaveTimer.current) clearTimeout(autoSaveTimer.current);
    autoSaveTimer.current = setTimeout(() => {
      persistCurrentDoc(false);
    }, 1500);
    return () => {
      if (autoSaveTimer.current) clearTimeout(autoSaveTimer.current);
    };
  }, [editContent, editTitle]);

  // Find in document
  useEffect(() => {
    if (!findQuery.trim()) { setFindCount(0); return; }
    const regex = new RegExp(findQuery.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'), 'gi');
    const matches = editContent.match(regex);
    setFindCount(matches ? matches.length : 0);
  }, [findQuery, editContent]);

  const showToast = (msg: string) => {
    toastMsg.current = msg;
    setToastVisible(true);
    Animated.sequence([
      Animated.timing(toastAnim, { toValue: 1, duration: 200, useNativeDriver: true }),
      Animated.delay(1800),
      Animated.timing(toastAnim, { toValue: 0, duration: 200, useNativeDriver: true }),
    ]).start(() => setToastVisible(false));
  };

  const createNew = () => {
    const doc: DocFile = {
      id: uid(),
      title: 'Untitled document',
      content: '',
      updatedAt: Date.now(),
      createdAt: Date.now(),
      wordCount: 0,
    };
    openEditor(doc, true);
  };

  const openEditor = (doc: DocFile, isNew = false) => {
    setCurrentDoc(doc);
    setEditTitle(doc.title);
    setEditContent(doc.content);
    setViewMode(!isNew && doc.content.length > 0);
    setUnsavedChanges(false);
    setShowFind(false);
    setFindQuery('');
    setScreen('editor');
    if (isNew) {
      setTimeout(() => editorInputRef.current?.focus(), 200);
    }
  };

  const persistCurrentDoc = async (showAlert = false) => {
    if (!currentDoc) return;
    const updated: DocFile = {
      ...currentDoc,
      title: editTitle.trim() || 'Untitled document',
      content: editContent,
      updatedAt: Date.now(),
      wordCount: countWords(editContent),
    };
    const newDocs = docs.find(d => d.id === updated.id)
      ? docs.map(d => d.id === updated.id ? updated : d)
      : [updated, ...docs];
    setDocs(newDocs);
    setCurrentDoc(updated);
    await saveDocs(newDocs);
    setUnsavedChanges(false);
    if (showAlert) showToast(`"${updated.title}" saved`);
  };

  const saveDoc = () => persistCurrentDoc(true);

  const deleteDoc = (id: string) => {
    Alert.alert('Delete document', 'This cannot be undone.', [
      { text: 'Cancel', style: 'cancel' },
      {
        text: 'Delete', style: 'destructive', onPress: async () => {
          const newDocs = docs.filter(d => d.id !== id);
          setDocs(newDocs);
          await saveDocs(newDocs);
          showToast('Document deleted');
        },
      },
    ]);
  };

  const duplicateDoc = async (doc: DocFile) => {
    const copy: DocFile = {
      ...doc,
      id: uid(),
      title: doc.title + ' (copy)',
      createdAt: Date.now(),
      updatedAt: Date.now(),
    };
    const newDocs = [copy, ...docs];
    setDocs(newDocs);
    await saveDocs(newDocs);
    showToast('Document duplicated');
  };

  const importFile = async () => {
    try {
      setLoading(true);
      const result = await DocumentPicker.getDocumentAsync({
        type: [
          'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
          'text/plain',
          'text/markdown',
        ],
        copyToCacheDirectory: true,
      });
      if (result.canceled || !result.assets?.length) return;
      const asset = result.assets[0];
      const { name, uri, mimeType } = asset;
      let content = '';
      if (
        mimeType === 'application/vnd.openxmlformats-officedocument.wordprocessingml.document' ||
        name.endsWith('.docx')
      ) {
        content = await extractDocxText(uri);
      } else {
        content = await FileSystem.readAsStringAsync(uri, { encoding: FileSystem.EncodingType.UTF8 });
      }
      const title = name.replace(/\.(docx|txt|md)$/i, '');
      const doc: DocFile = {
        id: uid(),
        title,
        content,
        updatedAt: Date.now(),
        createdAt: Date.now(),
        wordCount: countWords(content),
      };
      const newDocs = [doc, ...docs];
      setDocs(newDocs);
      await saveDocs(newDocs);
      openEditor(doc, false);
      showToast(`Imported: ${title}`);
    } catch (e: any) {
      Alert.alert('Import failed', e?.message || 'Could not open file.');
    } finally {
      setLoading(false);
    }
  };

  // ─── EXPORT LOGIC ──────────────────────────────────────────────────────────
  const doExport = async (format: ExportFormat) => {
    setExportModal(false);
    setExportingFormat(format);
    setLoading(true);

    try {
      const title = editTitle.trim() || 'document';
      const filename = sanitizeFilename(title);

      // ── PDF ──────────────────────────────────────────────────────────────
      if (format === 'pdf') {
        const html = contentToHtml(title, editContent);
        const { uri: tmpUri } = await Print.printToFileAsync({ html, base64: false });
        const dest = `${FileSystem.documentDirectory}${filename}.pdf`;
        await FileSystem.moveAsync({ from: tmpUri, to: dest });
        await Sharing.shareAsync(dest, {
          mimeType: 'application/pdf',
          UTI: 'com.adobe.pdf',
          dialogTitle: `Share ${title}.pdf`,
        });
        showToast('PDF exported');
      }

      // ── PNG ──────────────────────────────────────────────────────────────
      // We capture the preview view as a PNG using react-native-view-shot.
      // Make sure to switch to viewMode first so the previewRef is rendered.
      if (format === 'png') {
        // Switch to preview mode temporarily if not already there
        const wasEditing = !viewMode;
        if (wasEditing) setViewMode(true);

        // Give React one frame to render before capturing
        await new Promise(r => setTimeout(r, 150));

        if (!previewRef.current) {
          Alert.alert('Export failed', 'Could not capture preview. Please switch to Preview mode first.');
          if (wasEditing) setViewMode(false);
          return;
        }

        const uri = await captureRef(previewRef, {
          format: 'png',
          quality: 1,
          result: 'tmpfile',
        });

        const dest = `${FileSystem.documentDirectory}${filename}.png`;
        await FileSystem.moveAsync({ from: uri, to: dest });

        // Try to save to camera roll, fall back to share sheet
        const { status } = await MediaLibrary.requestPermissionsAsync();
        if (status === 'granted') {
          await MediaLibrary.saveToLibraryAsync(dest);
          showToast('PNG saved to Photos');
        } else {
          await Sharing.shareAsync(dest, {
            mimeType: 'image/png',
            UTI: 'public.png',
            dialogTitle: `Share ${title}.png`,
          });
          showToast('PNG exported');
        }

        if (wasEditing) setViewMode(false);
      }

      // ── DOCX (RTF-compatible) ─────────────────────────────────────────────
      if (format === 'docx') {
        const rtf = contentToRtf(title, editContent);
        const dest = `${FileSystem.documentDirectory}${filename}.rtf`;
        await FileSystem.writeAsStringAsync(dest, rtf, {
          encoding: FileSystem.EncodingType.UTF8,
        });
        await Sharing.shareAsync(dest, {
          mimeType: 'application/rtf',
          UTI: 'public.rtf',
          dialogTitle: `Share ${title}.rtf`,
        });
        showToast('Word file exported');
      }

      // ── TXT ───────────────────────────────────────────────────────────────
      if (format === 'txt') {
        const dest = `${FileSystem.documentDirectory}${filename}.txt`;
        await FileSystem.writeAsStringAsync(dest, `${title}\n\n${editContent}`, {
          encoding: FileSystem.EncodingType.UTF8,
        });
        await Sharing.shareAsync(dest, {
          mimeType: 'text/plain',
          UTI: 'public.plain-text',
          dialogTitle: `Share ${title}.txt`,
        });
        showToast('Text file exported');
      }

      // ── HTML ──────────────────────────────────────────────────────────────
      if (format === 'html') {
        const html = contentToHtml(title, editContent);
        const dest = `${FileSystem.documentDirectory}${filename}.html`;
        await FileSystem.writeAsStringAsync(dest, html, {
          encoding: FileSystem.EncodingType.UTF8,
        });
        await Sharing.shareAsync(dest, {
          mimeType: 'text/html',
          UTI: 'public.html',
          dialogTitle: `Share ${title}.html`,
        });
        showToast('HTML exported');
      }

      // ── MARKDOWN ──────────────────────────────────────────────────────────
      if (format === 'md') {
        const md = contentToMarkdown(title, editContent);
        const dest = `${FileSystem.documentDirectory}${filename}.md`;
        await FileSystem.writeAsStringAsync(dest, md, {
          encoding: FileSystem.EncodingType.UTF8,
        });
        await Sharing.shareAsync(dest, {
          mimeType: 'text/markdown',
          UTI: 'net.daringfireball.markdown',
          dialogTitle: `Share ${title}.md`,
        });
        showToast('Markdown exported');
      }
    } catch (e: any) {
      Alert.alert('Export failed', e?.message || 'Something went wrong. Please try again.');
    } finally {
      setLoading(false);
      setExportingFormat(null);
    }
  };

  const goBack = () => {
    if (screen === 'editor') {
      if (unsavedChanges) {
        Alert.alert('Unsaved changes', 'Save before leaving?', [
          { text: 'Discard', style: 'destructive', onPress: () => setScreen('list') },
          {
            text: 'Save & Exit', onPress: async () => {
              await persistCurrentDoc(false);
              setScreen('list');
            },
          },
          { text: 'Cancel', style: 'cancel' },
        ]);
      } else {
        setScreen('list');
      }
    } else {
      router.back();
    }
  };

  const onEditorChange = (text: string) => {
    setEditContent(text);
    setUnsavedChanges(true);
  };

  const onTitleChange = (text: string) => {
    setEditTitle(text);
    setUnsavedChanges(true);
  };

  const insertText = (insert: string) => {
    setEditContent(c => c + insert);
    setUnsavedChanges(true);
    editorInputRef.current?.focus();
  };

  const filteredDocs = docs
    .filter(d => {
      if (!searchQuery.trim()) return true;
      const q = searchQuery.toLowerCase();
      return d.title.toLowerCase().includes(q) || d.content.toLowerCase().includes(q);
    })
    .sort((a, b) => sortBy === 'date' ? b.updatedAt - a.updatedAt : a.title.localeCompare(b.title));

  // ─── LIST SCREEN ───────────────────────────────────────────────────────────
  if (screen === 'list') {
    return (
      <View style={styles.container}>
        <StatusBar barStyle="dark-content" backgroundColor={Colors.background} />

        {/* Top bar */}
        <View style={styles.topBar}>
          <TouchableOpacity onPress={() => router.back()} style={styles.backBtn} activeOpacity={0.7}>
            <Ionicons name="arrow-back" size={20} color={Colors.textPrimary} />
          </TouchableOpacity>
          <Text style={styles.screenTitle}>Documents</Text>
          <View style={styles.topActions}>
            <TouchableOpacity
              onPress={() => setSortBy(s => s === 'date' ? 'title' : 'date')}
              style={styles.iconBtn}
              activeOpacity={0.7}
            >
              <Ionicons name="swap-vertical-outline" size={20} color={Colors.textSecondary} />
            </TouchableOpacity>
            <TouchableOpacity
              onPress={() => setShowSearch(s => !s)}
              style={[styles.iconBtn, showSearch && styles.iconBtnActive]}
              activeOpacity={0.7}
            >
              <Ionicons name="search-outline" size={20} color={showSearch ? Colors.primary : Colors.textSecondary} />
            </TouchableOpacity>
            <TouchableOpacity onPress={importFile} style={styles.iconBtn} activeOpacity={0.7} disabled={loading}>
              {loading
                ? <ActivityIndicator size="small" color={Colors.textSecondary} />
                : <Ionicons name="folder-open-outline" size={20} color={Colors.textSecondary} />
              }
            </TouchableOpacity>
          </View>
        </View>

        {/* Search bar */}
        {showSearch && (
          <View style={styles.searchBar}>
            <Ionicons name="search-outline" size={16} color={Colors.textTertiary} />
            <TextInput
              style={styles.searchInput}
              value={searchQuery}
              onChangeText={setSearchQuery}
              placeholder="Search documents…"
              placeholderTextColor={Colors.textTertiary}
              autoFocus
              returnKeyType="search"
              clearButtonMode="while-editing"
            />
          </View>
        )}

        {/* Stats row */}
        {docsLoaded && docs.length > 0 && (
          <View style={styles.statsRow}>
            <Text style={styles.statsText}>
              {filteredDocs.length} document{filteredDocs.length !== 1 ? 's' : ''}
              {searchQuery ? ` matching "${searchQuery}"` : ''}
            </Text>
            <Text style={styles.statsText}>
              Sorted by {sortBy === 'date' ? 'date' : 'title'}
            </Text>
          </View>
        )}

        {/* List or empty */}
        {!docsLoaded ? (
          <View style={styles.centered}>
            <ActivityIndicator color={Colors.primary} size="large" />
            <Text style={[styles.emptySubtitle, { marginTop: 12 }]}>Loading documents…</Text>
          </View>
        ) : filteredDocs.length === 0 ? (
          <View style={styles.empty}>
            <Ionicons name="document-text-outline" size={48} color={Colors.textTertiary} />
            <Text style={styles.emptyTitle}>
              {searchQuery ? 'No results found' : 'No documents yet'}
            </Text>
            <Text style={styles.emptySubtitle}>
              {searchQuery
                ? `Nothing matched "${searchQuery}"`
                : 'Tap + to create a new document\nor import a .docx / .txt file'}
            </Text>
          </View>
        ) : (
          <FlatList
            data={filteredDocs}
            keyExtractor={d => d.id}
            contentContainerStyle={styles.listContent}
            keyboardShouldPersistTaps="handled"
            renderItem={({ item }) => (
              <TouchableOpacity
                style={styles.docCard}
                activeOpacity={0.7}
                onPress={() => openEditor(item)}
                onLongPress={() => {
                  Alert.alert(item.title, 'What would you like to do?', [
                    { text: 'Open', onPress: () => openEditor(item) },
                    { text: 'Duplicate', onPress: () => duplicateDoc(item) },
                    { text: 'Delete', style: 'destructive', onPress: () => deleteDoc(item.id) },
                    { text: 'Cancel', style: 'cancel' },
                  ]);
                }}
              >
                <View style={styles.docCardIcon}>
                  <Ionicons name="document-text-outline" size={20} color={Colors.primary} />
                </View>
                <View style={{ flex: 1, minWidth: 0 }}>
                  <Text style={styles.docCardTitle} numberOfLines={1}>{item.title}</Text>
                  <Text style={styles.docCardDate} numberOfLines={1}>
                    {fmtDate(item.updatedAt)} · {item.wordCount} words
                  </Text>
                  {item.content.trim().length > 0 && (
                    <Text style={styles.docCardPreview} numberOfLines={1}>
                      {item.content.replace(/^#+\s/gm, '').trim().slice(0, 80)}
                    </Text>
                  )}
                </View>
                <TouchableOpacity
                  onPress={() => deleteDoc(item.id)}
                  style={styles.deleteBtn}
                  activeOpacity={0.7}
                  hitSlop={{ top: 8, bottom: 8, left: 8, right: 8 }}
                >
                  <Ionicons name="trash-outline" size={17} color={Colors.textTertiary} />
                </TouchableOpacity>
              </TouchableOpacity>
            )}
          />
        )}

        <TouchableOpacity style={styles.fab} onPress={createNew} activeOpacity={0.8}>
          <Ionicons name="add" size={28} color="#fff" />
        </TouchableOpacity>
      </View>
    );
  }

  // ─── EDITOR SCREEN ─────────────────────────────────────────────────────────
  const wc = countWords(editContent);
  const cc = editContent.length;

  return (
    <KeyboardAvoidingView
      style={styles.container}
      behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
      keyboardVerticalOffset={0}
    >
      <StatusBar barStyle="dark-content" backgroundColor={Colors.background} />

      {/* Top bar */}
      <View style={styles.topBar}>
        <TouchableOpacity onPress={goBack} style={styles.backBtn} activeOpacity={0.7}>
          <Ionicons name="arrow-back" size={20} color={Colors.textPrimary} />
        </TouchableOpacity>

        {editingTitle ? (
          <TextInput
            style={styles.titleInput}
            value={editTitle}
            onChangeText={onTitleChange}
            onBlur={() => setEditingTitle(false)}
            autoFocus
            returnKeyType="done"
            onSubmitEditing={() => setEditingTitle(false)}
            selectTextOnFocus
          />
        ) : (
          <TouchableOpacity
            onPress={() => setEditingTitle(true)}
            style={styles.titleBtn}
            activeOpacity={0.7}
          >
            <Text style={styles.titleText} numberOfLines={1}>{editTitle}</Text>
            {unsavedChanges && <View style={styles.unsavedDot} />}
            <Ionicons name="pencil-outline" size={12} color={Colors.textTertiary} />
          </TouchableOpacity>
        )}

        <View style={styles.topActions}>
          <TouchableOpacity
            onPress={() => setShowFind(f => !f)}
            style={[styles.iconBtn, showFind && styles.iconBtnActive]}
            activeOpacity={0.7}
          >
            <Ionicons name="search-outline" size={18} color={showFind ? Colors.primary : Colors.textSecondary} />
          </TouchableOpacity>
          <TouchableOpacity
            onPress={() => setViewMode(v => !v)}
            style={[styles.iconBtn, viewMode && styles.iconBtnActive]}
            activeOpacity={0.7}
          >
            <Ionicons
              name={viewMode ? 'create-outline' : 'eye-outline'}
              size={18}
              color={viewMode ? Colors.primary : Colors.textSecondary}
            />
          </TouchableOpacity>
          <TouchableOpacity onPress={() => setExportModal(true)} style={styles.iconBtn} activeOpacity={0.7}>
            <Ionicons name="share-outline" size={18} color={Colors.textSecondary} />
          </TouchableOpacity>
          <TouchableOpacity onPress={saveDoc} style={styles.saveBtn} activeOpacity={0.7}>
            {loading && exportingFormat === null
              ? <ActivityIndicator size="small" color={Colors.textPrimary} />
              : <>
                  <Ionicons name="save-outline" size={14} color={Colors.textPrimary} />
                  <Text style={styles.saveBtnText}>Save</Text>
                </>
            }
          </TouchableOpacity>
        </View>
      </View>

      {/* Find bar */}
      {showFind && (
        <View style={styles.findBar}>
          <Ionicons name="search-outline" size={15} color={Colors.textTertiary} />
          <TextInput
            style={styles.findInput}
            value={findQuery}
            onChangeText={setFindQuery}
            placeholder="Find in document…"
            placeholderTextColor={Colors.textTertiary}
            autoFocus
            returnKeyType="search"
            clearButtonMode="while-editing"
          />
          {findQuery.length > 0 && (
            <View style={styles.findBadge}>
              <Text style={styles.findBadgeText}>
                {findCount} {findCount === 1 ? 'match' : 'matches'}
              </Text>
            </View>
          )}
          <TouchableOpacity onPress={() => { setShowFind(false); setFindQuery(''); }} style={styles.findClose}>
            <Ionicons name="close-outline" size={18} color={Colors.textSecondary} />
          </TouchableOpacity>
        </View>
      )}

      {/* Format toolbar (edit mode only) */}
      {!viewMode && (
        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          style={styles.toolbar}
          contentContainerStyle={styles.toolbarContent}
          keyboardShouldPersistTaps="always"
        >
          {TOOLBAR_BTNS.map(btn => (
            <TouchableOpacity
              key={btn.label}
              style={[
                styles.tbBtn,
                btn.label === 'B' && styles.tbBtnBold,
                btn.label === 'I' && styles.tbBtnItalic,
              ]}
              activeOpacity={0.6}
              onPress={() => btn.insert && insertText(btn.insert)}
            >
              <Text style={[
                styles.tbBtnText,
                btn.label === 'B' && { fontWeight: '700' },
                btn.label === 'I' && { fontStyle: 'italic' },
              ]}>
                {btn.label}
              </Text>
            </TouchableOpacity>
          ))}
          <View style={styles.toolbarSep} />
          <TouchableOpacity
            style={styles.tbBtn}
            activeOpacity={0.6}
            onPress={() => insertText('\n```\n\n```')}
          >
            <Text style={[styles.tbBtnText, { fontFamily: Platform.OS === 'ios' ? 'Courier' : 'monospace', fontSize: 11 }]}>
              {'{ }'}
            </Text>
          </TouchableOpacity>
          <TouchableOpacity
            style={styles.tbBtn}
            activeOpacity={0.6}
            onPress={() => {
              const ts = new Date().toLocaleDateString('en-PH', {
                month: 'short', day: 'numeric', year: 'numeric',
              });
              insertText(`\n*${ts}*`);
            }}
          >
            <Ionicons name="calendar-outline" size={14} color={Colors.textSecondary} />
          </TouchableOpacity>
        </ScrollView>
      )}

      {/* Content area */}
      {viewMode ? (
        <ScrollView
          style={styles.viewScroll}
          contentContainerStyle={styles.viewContent}
          keyboardShouldPersistTaps="handled"
          showsVerticalScrollIndicator={false}
        >
          {/* previewRef is used for PNG capture */}
          <View ref={previewRef} collapsable={false} style={styles.previewInner}>
            <Text style={styles.previewTitle}>{editTitle || 'Untitled document'}</Text>
            {renderContent(editContent)}
          </View>
        </ScrollView>
      ) : (
        <View style={styles.editorContainer}>
          <TextInput
            ref={editorInputRef}
            style={styles.editor}
            value={editContent}
            onChangeText={onEditorChange}
            multiline
            textAlignVertical="top"
            placeholder="Start writing your document…"
            placeholderTextColor={Colors.textTertiary}
            scrollEnabled={true}
            allowFontScaling={false}
            keyboardType="default"
            autoCorrect={true}
            spellCheck={true}
          />
        </View>
      )}

      {/* Status bar */}
      <View style={styles.statusBar}>
        <Text style={styles.statusText}>{wc} {wc === 1 ? 'word' : 'words'}</Text>
        <Text style={styles.statusDot}>·</Text>
        <Text style={styles.statusText}>{cc} chars</Text>
        <Text style={styles.statusDot}>·</Text>
        <Text style={[styles.statusText, unsavedChanges && styles.statusUnsaved]}>
          {unsavedChanges ? 'Editing…' : 'Saved'}
        </Text>
        <View style={{ flex: 1 }} />
        <Text style={styles.statusMode}>{viewMode ? 'Preview' : 'Edit'}</Text>
      </View>

      {/* Export Modal */}
      <Modal
        visible={exportModal}
        transparent
        animationType="slide"
        onRequestClose={() => setExportModal(false)}
      >
        <View style={styles.modalBg}>
          <View style={styles.modal}>
            {/* Handle */}
            <View style={styles.modalHandle} />

            <View style={styles.modalHeader}>
              <Ionicons name="share-outline" size={18} color={Colors.textPrimary} />
              <Text style={styles.modalTitle}>Export document</Text>
              <TouchableOpacity
                onPress={() => setExportModal(false)}
                style={[styles.iconBtn, { marginLeft: 'auto' }]}
                activeOpacity={0.7}
              >
                <Ionicons name="close-outline" size={20} color={Colors.textSecondary} />
              </TouchableOpacity>
            </View>

            <Text style={styles.modalSub}>
              {editTitle || 'Untitled document'} · {wc} words
            </Text>

            {/* Loading state */}
            {loading && exportingFormat && (
              <View style={styles.exportLoading}>
                <ActivityIndicator size="small" color={Colors.primary} />
                <Text style={styles.exportLoadingText}>
                  Generating {exportingFormat.toUpperCase()}…
                </Text>
              </View>
            )}

            <View style={styles.exportGrid}>
              {EXPORT_OPTIONS.map(opt => (
                <TouchableOpacity
                  key={opt.format}
                  style={[
                    styles.exportCard,
                    exportingFormat === opt.format && styles.exportCardLoading,
                  ]}
                  activeOpacity={0.7}
                  onPress={() => doExport(opt.format)}
                  disabled={loading}
                >
                  <View style={[styles.exportIconWrap, { backgroundColor: opt.bg }]}>
                    {exportingFormat === opt.format
                      ? <ActivityIndicator size="small" color={opt.color} />
                      : <Ionicons name={opt.iconName} size={22} color={opt.color} />
                    }
                  </View>
                  <Text style={styles.exportLabel}>{opt.label}</Text>
                  <Text style={styles.exportSub}>{opt.sub}</Text>
                  <View style={[styles.exportBadge, { backgroundColor: opt.bg }]}>
                    <Text style={[styles.exportBadgeText, { color: opt.color }]}>{opt.badge}</Text>
                  </View>
                </TouchableOpacity>
              ))}
            </View>

            <TouchableOpacity
              onPress={() => setExportModal(false)}
              style={styles.cancelBtn}
              activeOpacity={0.7}
              disabled={loading}
            >
              <Text style={styles.cancelText}>Cancel</Text>
            </TouchableOpacity>
          </View>
        </View>
      </Modal>

      {/* Toast */}
      {toastVisible && (
        <Animated.View
          style={[
            styles.toast,
            {
              opacity: toastAnim,
              transform: [{ translateY: toastAnim.interpolate({ inputRange: [0, 1], outputRange: [12, 0] }) }],
            },
          ]}
          pointerEvents="none"
        >
          <Text style={styles.toastText}>{toastMsg.current}</Text>
        </Animated.View>
      )}
    </KeyboardAvoidingView>
  );
}

// ─── Styles ───────────────────────────────────────────────────────────────────
const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: Colors.background,
  },

  // ── top bar ──
  topBar: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: Spacing.base,
    paddingTop: Platform.OS === 'ios' ? 52 : Spacing.lg,
    paddingBottom: Spacing.sm,
    backgroundColor: Colors.background,
    borderBottomWidth: 0.5,
    borderBottomColor: Colors.border,
    gap: 6,
  },
  backBtn: {
    width: 36, height: 36,
    alignItems: 'center', justifyContent: 'center',
    borderRadius: BorderRadius.md,
  },
  screenTitle: {
    flex: 1,
    fontFamily: Typography.bodyMedium,
    fontSize: Typography.lg,
    color: Colors.textPrimary,
  },
  topActions: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
  },
  iconBtn: {
    width: 34, height: 34,
    alignItems: 'center', justifyContent: 'center',
    borderRadius: BorderRadius.md,
  },
  iconBtnActive: {
    backgroundColor: Colors.primaryLight ?? '#E6F1FB',
  },

  // ── title in editor ──
  titleBtn: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    minWidth: 0,
  },
  titleText: {
    flex: 1,
    fontFamily: Typography.bodyMedium,
    fontSize: Typography.base,
    color: Colors.textPrimary,
  },
  titleInput: {
    flex: 1,
    fontFamily: Typography.bodyMedium,
    fontSize: Typography.base,
    color: Colors.textPrimary,
    borderBottomWidth: 1,
    borderBottomColor: Colors.primary,
    paddingBottom: 2,
  },
  unsavedDot: {
    width: 6, height: 6,
    borderRadius: 3,
    backgroundColor: Colors.primary,
    marginRight: 2,
  },

  // ── save button ──
  saveBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    paddingHorizontal: 10,
    paddingVertical: 6,
    borderRadius: BorderRadius.md,
    borderWidth: 0.5,
    borderColor: Colors.border,
    backgroundColor: Colors.surface,
    minWidth: 58,
    justifyContent: 'center',
  },
  saveBtnText: {
    fontFamily: Typography.bodyMedium,
    fontSize: Typography.xs,
    color: Colors.textPrimary,
  },

  // ── search bar (list screen) ──
  searchBar: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    paddingHorizontal: Spacing.base,
    paddingVertical: 8,
    borderBottomWidth: 0.5,
    borderBottomColor: Colors.border,
    backgroundColor: Colors.background,
  },
  searchInput: {
    flex: 1,
    fontFamily: Typography.bodyFont,
    fontSize: Typography.sm,
    color: Colors.textPrimary,
    height: 32,
    paddingVertical: 0,
  },

  // ── stats row ──
  statsRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    paddingHorizontal: Spacing.base,
    paddingVertical: 6,
    borderBottomWidth: 0.5,
    borderBottomColor: Colors.border,
  },
  statsText: {
    fontFamily: Typography.bodyFont,
    fontSize: 11,
    color: Colors.textTertiary,
  },

  // ── list ──
  listContent: {
    padding: Spacing.base,
    gap: Spacing.sm,
    paddingBottom: 100,
  },
  centered: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  empty: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    gap: 10,
    padding: Spacing['2xl'],
  },
  emptyTitle: {
    fontFamily: Typography.bodyMedium,
    fontSize: Typography.base,
    color: Colors.textSecondary,
  },
  emptySubtitle: {
    fontFamily: Typography.bodyFont,
    fontSize: Typography.sm,
    color: Colors.textTertiary,
    textAlign: 'center',
    lineHeight: 20,
  },
  docCard: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    backgroundColor: Colors.surface,
    borderRadius: BorderRadius.lg,
    borderWidth: 0.5,
    borderColor: Colors.border,
    padding: Spacing.base,
    ...Shadow.sm,
  },
  docCardIcon: {
    width: 42, height: 42,
    borderRadius: BorderRadius.md,
    backgroundColor: '#E6F1FB',
    alignItems: 'center',
    justifyContent: 'center',
    flexShrink: 0,
  },
  docCardTitle: {
    fontFamily: Typography.bodyMedium,
    fontSize: Typography.sm,
    color: Colors.textPrimary,
  },
  docCardDate: {
    fontFamily: Typography.bodyFont,
    fontSize: Typography.xs,
    color: Colors.textTertiary,
    marginTop: 2,
  },
  docCardPreview: {
    fontFamily: Typography.bodyFont,
    fontSize: Typography.xs,
    color: Colors.textTertiary,
    marginTop: 3,
    opacity: 0.7,
  },
  deleteBtn: {
    padding: 6,
    borderRadius: BorderRadius.sm,
  },
  fab: {
    position: 'absolute',
    bottom: 28,
    right: 20,
    width: 56, height: 56,
    borderRadius: 28,
    backgroundColor: Colors.primary,
    alignItems: 'center',
    justifyContent: 'center',
    ...Shadow.md,
  },

  // ── find bar (editor) ──
  findBar: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    paddingHorizontal: Spacing.base,
    paddingVertical: 7,
    backgroundColor: '#FAEEDA',
    borderBottomWidth: 0.5,
    borderBottomColor: '#FAC775',
    flexShrink: 0,
  },
  findInput: {
    flex: 1,
    fontFamily: Typography.bodyFont,
    fontSize: Typography.sm,
    color: Colors.textPrimary,
    height: 28,
    paddingVertical: 0,
  },
  findBadge: {
    backgroundColor: '#EF9F27',
    borderRadius: 10,
    paddingHorizontal: 7,
    paddingVertical: 2,
  },
  findBadgeText: {
    fontFamily: Typography.bodyMedium,
    fontSize: 10,
    color: '#412402',
  },
  findClose: {
    padding: 2,
  },

  // ── toolbar ──
  toolbar: {
    backgroundColor: Colors.background,
    borderBottomWidth: 0.5,
    borderBottomColor: Colors.border,
    maxHeight: 44,
    flexGrow: 0,
    flexShrink: 0,
  },
  toolbarContent: {
    paddingHorizontal: 8,
    gap: 4,
    alignItems: 'center',
    paddingVertical: 6,
  },
  tbBtn: {
    paddingHorizontal: 11,
    height: 30,
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: BorderRadius.md,
    borderWidth: 0.5,
    borderColor: Colors.border,
    backgroundColor: Colors.surface,
    minWidth: 34,
  },
  tbBtnBold: {},
  tbBtnItalic: {},
  tbBtnText: {
    fontFamily: Typography.bodyMedium,
    fontSize: Typography.sm,
    color: Colors.textPrimary,
  },
  toolbarSep: {
    width: 0.5,
    height: 22,
    backgroundColor: Colors.border,
    marginHorizontal: 4,
  },

  // ── editor ──
  editorContainer: {
    flex: 1,
    overflow: 'hidden',
  },
  editor: {
    flex: 1,
    paddingHorizontal: Spacing.lg,
    paddingTop: Spacing.lg,
    paddingBottom: 40,
    fontFamily: Typography.bodyFont,
    fontSize: 15,
    color: Colors.textPrimary,
    lineHeight: 26,
    textAlignVertical: 'top',
  },

  // ── preview ──
  viewScroll: { flex: 1 },
  viewContent: { paddingBottom: 60 },
  previewInner: {
    paddingHorizontal: Spacing.lg,
    paddingTop: Spacing.lg,
    backgroundColor: Colors.background,
  },
  previewTitle: {
    fontFamily: Typography.bodyBold,
    fontSize: 26,
    color: Colors.textPrimary,
    marginBottom: 16,
    lineHeight: 34,
  },
  h1: {
    fontFamily: Typography.bodyBold,
    fontSize: 24,
    color: Colors.textPrimary,
    marginBottom: 10,
    marginTop: 20,
    lineHeight: 32,
  },
  h2: {
    fontFamily: Typography.bodyBold,
    fontSize: 20,
    color: Colors.textPrimary,
    marginBottom: 8,
    marginTop: 20,
    lineHeight: 28,
  },
  h3: {
    fontFamily: Typography.bodyBold,
    fontSize: 17,
    color: Colors.textPrimary,
    marginBottom: 6,
    marginTop: 16,
    lineHeight: 24,
  },
  blockquote: {
    fontFamily: Typography.bodyFont,
    fontSize: 15,
    color: Colors.textSecondary,
    fontStyle: 'italic',
    borderLeftWidth: 3,
    borderLeftColor: Colors.primary,
    paddingLeft: 14,
    marginVertical: 10,
    lineHeight: 24,
  },
  listRow: {
    flexDirection: 'row',
    gap: 8,
    marginBottom: 4,
    alignItems: 'flex-start',
  },
  bullet: {
    fontFamily: Typography.bodyFont,
    fontSize: 15,
    color: Colors.textSecondary,
    lineHeight: 24,
    minWidth: 18,
  },
  listItem: {
    fontFamily: Typography.bodyFont,
    fontSize: 15,
    color: Colors.textPrimary,
    lineHeight: 24,
    flex: 1,
  },
  divider: {
    height: 0.5,
    backgroundColor: Colors.border,
    marginVertical: 16,
  },
  bodyLine: {
    fontFamily: Typography.bodyFont,
    fontSize: 15,
    color: Colors.textPrimary,
    lineHeight: 26,
    marginBottom: 4,
  },
  emptyLine: { height: 8 },

  // ── status bar ──
  statusBar: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: Spacing.base,
    paddingVertical: 6,
    backgroundColor: Colors.background,
    borderTopWidth: 0.5,
    borderTopColor: Colors.border,
    gap: 6,
    flexGrow: 0,
    flexShrink: 0,
  },
  statusText: {
    fontFamily: Typography.bodyFont,
    fontSize: 11,
    color: Colors.textTertiary,
  },
  statusUnsaved: {
    color: Colors.primary,
  },
  statusDot: {
    color: Colors.textTertiary,
    fontSize: 11,
  },
  statusMode: {
    fontFamily: Typography.bodyMedium,
    fontSize: 11,
    color: Colors.textTertiary,
  },

  // ── export modal ──
  modalBg: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.45)',
    justifyContent: 'flex-end',
  },
  modal: {
    backgroundColor: Colors.background,
    borderTopLeftRadius: 20,
    borderTopRightRadius: 20,
    borderBottomLeftRadius: 0,
    borderBottomRightRadius: 0,
    padding: Spacing.lg,
    paddingBottom: Platform.OS === 'ios' ? 36 : Spacing.lg,
    ...Shadow.md,
  },
  modalHandle: {
    width: 36, height: 4,
    borderRadius: 2,
    backgroundColor: Colors.border,
    alignSelf: 'center',
    marginBottom: 16,
  },
  modalHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    marginBottom: 4,
  },
  modalTitle: {
    fontFamily: Typography.bodyMedium,
    fontSize: Typography.base,
    color: Colors.textPrimary,
  },
  modalSub: {
    fontFamily: Typography.bodyFont,
    fontSize: Typography.xs,
    color: Colors.textTertiary,
    marginBottom: Spacing.base,
    marginLeft: 26,
  },
  exportLoading: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    paddingVertical: 10,
    paddingHorizontal: 14,
    backgroundColor: '#E6F1FB',
    borderRadius: BorderRadius.md,
    marginBottom: Spacing.sm,
  },
  exportLoadingText: {
    fontFamily: Typography.bodyFont,
    fontSize: Typography.sm,
    color: '#0C447C',
  },
  exportGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: Spacing.sm,
    marginBottom: Spacing.base,
  },
  exportCard: {
    width: '47%',
    backgroundColor: Colors.surface,
    borderRadius: BorderRadius.lg,
    borderWidth: 0.5,
    borderColor: Colors.border,
    padding: Spacing.base,
    alignItems: 'flex-start',
    ...Shadow.sm,
  },
  exportCardLoading: {
    opacity: 0.6,
  },
  exportIconWrap: {
    width: 42, height: 42,
    borderRadius: BorderRadius.md,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: Spacing.sm,
  },
  exportLabel: {
    fontFamily: Typography.bodyMedium,
    fontSize: Typography.sm,
    color: Colors.textPrimary,
  },
  exportSub: {
    fontFamily: Typography.bodyFont,
    fontSize: Typography.xs,
    color: Colors.textTertiary,
    marginTop: 2,
  },
  exportBadge: {
    marginTop: 6,
    paddingHorizontal: 7,
    paddingVertical: 2,
    borderRadius: 10,
  },
  exportBadgeText: {
    fontFamily: Typography.bodyMedium,
    fontSize: 10,
  },
  cancelBtn: {
    alignItems: 'center',
    paddingVertical: 13,
    borderRadius: BorderRadius.md,
    borderWidth: 0.5,
    borderColor: Colors.border,
  },
  cancelText: {
    fontFamily: Typography.bodyMedium,
    fontSize: Typography.sm,
    color: Colors.textSecondary,
  },

  // ── toast ──
  toast: {
    position: 'absolute',
    bottom: 70,
    alignSelf: 'center',
    backgroundColor: Colors.textPrimary,
    paddingHorizontal: 18,
    paddingVertical: 8,
    borderRadius: 20,
    ...Shadow.md,
  },
  toastText: {
    fontFamily: Typography.bodyMedium,
    fontSize: Typography.sm,
    color: Colors.background,
  },
});