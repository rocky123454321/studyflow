import React, { useState } from 'react';
import {
  View, Text, TouchableOpacity, StyleSheet,
  ScrollView, StatusBar, Modal, TextInput,
  Alert,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import * as DocumentPicker from 'expo-document-picker';
import * as FileSystem from 'expo-file-system';
import { useFlashcards } from '../../context/FlashcardContext';
import { Colors, Typography, Spacing, BorderRadius, Shadow } from '../../styles/theme';

interface Props {
  subjectId: string;
  lessonId: string;
  onBack: () => void;
  onStartQuiz: () => void;
  onStartRecall: () => void;
}

type AddMode = 'manual' | 'text' | 'ai';

export default function CardListScreen({ subjectId, lessonId, onBack, onStartQuiz, onStartRecall }: Props) {
  const { subjects, addCard, addCards, editCard, deleteCard } = useFlashcards();
  const subject = subjects.find(s => s.id === subjectId);
  const lesson  = subject?.lessons.find(l => l.id === lessonId);

  const [modal, setModal]       = useState(false);
  const [editModal, setEditModal] = useState(false);
  const [addMode, setAddMode]   = useState<AddMode>('manual');
  const [question, setQuestion] = useState('');
  const [answer, setAnswer]     = useState('');
  const [textInput, setTextInput] = useState('');
  const [editId, setEditId]     = useState('');
  const [editQ, setEditQ]       = useState('');
  const [editA, setEditA]       = useState('');

  if (!subject || !lesson) return null;

  // Parse text format: Q: ... A: ... separated by newlines
  const parseText = (raw: string) => {
    const lines = raw.split('\n').map(l => l.trim()).filter(Boolean);
    const cards: { question: string; answer: string }[] = [];
    let i = 0;
    while (i < lines.length) {
      const qLine = lines[i];
      const aLine = lines[i + 1];
      if (qLine?.startsWith('Q:') && aLine?.startsWith('A:')) {
        cards.push({
          question: qLine.replace(/^Q:\s*/, ''),
          answer: aLine.replace(/^A:\s*/, ''),
        });
        i += 2;
      } else {
        i++;
      }
    }
    return cards;
  };

  const handleAdd = () => {
    if (addMode === 'manual') {
      if (!question.trim() || !answer.trim()) return;
      addCard(subjectId, lessonId, question.trim(), answer.trim());
      setQuestion('');
      setAnswer('');
      setModal(false);
    } else if (addMode === 'text') {
      const parsed = parseText(textInput);
      if (parsed.length === 0) {
        Alert.alert('No cards found', 'Format each card as:\nQ: question\nA: answer');
        return;
      }
      addCards(subjectId, lessonId, parsed);
      setTextInput('');
      setModal(false);
    }
  };

  const handleUpload = async () => {
    try {
      const result = await DocumentPicker.getDocumentAsync({ type: 'text/plain' });
      if (result.canceled) return;
      const content = await FileSystem.readAsStringAsync(result.assets[0].uri);
      setTextInput(content);
    } catch {
      Alert.alert('Error', 'Could not read file.');
    }
  };

  const openEdit = (id: string, q: string, a: string) => {
    setEditId(id);
    setEditQ(q);
    setEditA(a);
    setEditModal(true);
  };

  const handleEdit = () => {
    if (!editQ.trim() || !editA.trim()) return;
    editCard(subjectId, lessonId, editId, editQ.trim(), editA.trim());
    setEditModal(false);
  };

  return (
    <View style={styles.container}>
      <StatusBar barStyle="dark-content" backgroundColor={Colors.background} />

      {/* Header */}
      <View style={styles.header}>
        <TouchableOpacity onPress={onBack} activeOpacity={0.7} style={styles.backBtn}>
          <Ionicons name="arrow-back" size={22} color={Colors.textPrimary} />
        </TouchableOpacity>
        <View style={styles.headerText}>
          <Text style={styles.title} numberOfLines={1}>{lesson.title}</Text>
          <Text style={styles.subtitle}>{lesson.cards.length} cards</Text>
        </View>
        <TouchableOpacity style={styles.addBtn} onPress={() => setModal(true)} activeOpacity={0.8}>
          <Ionicons name="add" size={24} color="#FFF" />
        </TouchableOpacity>
      </View>

      {/* Quiz & Recall buttons */}
      {lesson.cards.length >= 2 && (
        <View style={styles.actionRow}>
          <TouchableOpacity style={styles.quizBtn} onPress={onStartQuiz} activeOpacity={0.8}>
            <Ionicons name="help-circle-outline" size={18} color="#FFF" />
            <Text style={styles.quizBtnText}>Quiz</Text>
          </TouchableOpacity>
          <TouchableOpacity style={styles.recallBtn} onPress={onStartRecall} activeOpacity={0.8}>
            <Ionicons name="pencil-outline" size={18} color={Colors.primary} />
            <Text style={styles.recallBtnText}>Recall</Text>
          </TouchableOpacity>
        </View>
      )}

      {/* Card list */}
      <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={styles.listContent}>
        {lesson.cards.length === 0 && (
          <View style={styles.empty}>
            <Ionicons name="card-outline" size={44} color={Colors.textTertiary} />
            <Text style={styles.emptyText}>No cards yet</Text>
            <Text style={styles.emptySub}>Tap + to add flashcards</Text>
          </View>
        )}
        {lesson.cards.map((card, idx) => (
          <View key={card.id} style={styles.card}>
            <View style={styles.cardHeader}>
              <View style={styles.cardNum}>
                <Text style={styles.cardNumText}>{idx + 1}</Text>
              </View>
              <View style={styles.cardActions}>
                <TouchableOpacity onPress={() => openEdit(card.id, card.question, card.answer)} activeOpacity={0.7} style={styles.iconBtn}>
                  <Ionicons name="pencil-outline" size={16} color={Colors.gray400} />
                </TouchableOpacity>
                <TouchableOpacity onPress={() => deleteCard(subjectId, lessonId, card.id)} activeOpacity={0.7} style={styles.iconBtn}>
                  <Ionicons name="trash-outline" size={16} color={Colors.gray400} />
                </TouchableOpacity>
              </View>
            </View>
            <Text style={styles.cardQ}>{card.question}</Text>
            <View style={styles.divider} />
            <Text style={styles.cardA}>{card.answer}</Text>
          </View>
        ))}
      </ScrollView>

      {/* Add Card Modal */}
      <Modal visible={modal} transparent animationType="slide" onRequestClose={() => setModal(false)}>
        <View style={styles.overlay}>
          <View style={styles.sheet}>
            <View style={styles.handle} />
            <Text style={styles.sheetTitle}>Add cards</Text>

            {/* Mode tabs */}
            <View style={styles.modeTabs}>
              {([
                { key: 'manual', label: 'Manual',   icon: 'create-outline' },
                { key: 'text',   label: 'Text',     icon: 'document-text-outline' },
                { key: 'ai',     label: 'AI',       icon: 'sparkles-outline' },
              ] as { key: AddMode; label: string; icon: any }[]).map(m => (
                <TouchableOpacity
                  key={m.key}
                  style={[styles.modeTab, addMode === m.key && styles.modeTabActive, m.key === 'ai' && styles.modeTabDisabled]}
                  onPress={() => m.key !== 'ai' && setAddMode(m.key)}
                  activeOpacity={m.key === 'ai' ? 1 : 0.7}
                >
                  <Ionicons
                    name={m.icon}
                    size={16}
                    color={m.key === 'ai' ? Colors.gray300 : addMode === m.key ? Colors.primary : Colors.textTertiary}
                  />
                  <Text style={[
                    styles.modeTabText,
                    addMode === m.key && styles.modeTabTextActive,
                    m.key === 'ai' && styles.modeTabTextDisabled,
                  ]}>
                    {m.label}{m.key === 'ai' ? ' (soon)' : ''}
                  </Text>
                </TouchableOpacity>
              ))}
            </View>

            {/* Manual mode */}
            {addMode === 'manual' && (
              <View style={styles.modeContent}>
                <Text style={styles.fieldLabel}>Question</Text>
                <TextInput
                  style={styles.input}
                  placeholder="Enter question"
                  placeholderTextColor={Colors.textTertiary}
                  value={question}
                  onChangeText={setQuestion}
                  multiline
                />
                <Text style={styles.fieldLabel}>Answer</Text>
                <TextInput
                  style={styles.input}
                  placeholder="Enter answer"
                  placeholderTextColor={Colors.textTertiary}
                  value={answer}
                  onChangeText={setAnswer}
                  multiline
                />
              </View>
            )}

            {/* Text mode */}
            {addMode === 'text' && (
              <View style={styles.modeContent}>
                <View style={styles.textModeHeader}>
                  <Text style={styles.fieldLabel}>Paste or upload text</Text>
                  <TouchableOpacity onPress={handleUpload} activeOpacity={0.7} style={styles.uploadBtn}>
                    <Ionicons name="cloud-upload-outline" size={16} color={Colors.primary} />
                    <Text style={styles.uploadText}>Upload .txt</Text>
                  </TouchableOpacity>
                </View>
                <Text style={styles.formatHint}>Format: Q: question{'\n'}A: answer</Text>
                <TextInput
                  style={[styles.input, styles.textArea]}
                  placeholder={'Q: What is photosynthesis?\nA: Process of converting light to energy'}
                  placeholderTextColor={Colors.textTertiary}
                  value={textInput}
                  onChangeText={setTextInput}
                  multiline
                  numberOfLines={6}
                />
                {textInput.length > 0 && (
                  <Text style={styles.parseHint}>
                    {parseText(textInput).length} cards detected
                  </Text>
                )}
              </View>
            )}

            <View style={styles.modalBtns}>
              <TouchableOpacity style={styles.cancelBtn} onPress={() => setModal(false)} activeOpacity={0.7}>
                <Text style={styles.cancelText}>Cancel</Text>
              </TouchableOpacity>
              <TouchableOpacity style={styles.saveBtn} onPress={handleAdd} activeOpacity={0.8}>
                <Text style={styles.saveText}>
                  {addMode === 'text' ? 'Import cards' : 'Add card'}
                </Text>
              </TouchableOpacity>
            </View>
          </View>
        </View>
      </Modal>

      {/* Edit Card Modal */}
      <Modal visible={editModal} transparent animationType="slide" onRequestClose={() => setEditModal(false)}>
        <View style={styles.overlay}>
          <View style={styles.sheet}>
            <View style={styles.handle} />
            <Text style={styles.sheetTitle}>Edit card</Text>
            <Text style={styles.fieldLabel}>Question</Text>
            <TextInput
              style={styles.input}
              value={editQ}
              onChangeText={setEditQ}
              multiline
              placeholderTextColor={Colors.textTertiary}
            />
            <Text style={styles.fieldLabel}>Answer</Text>
            <TextInput
              style={styles.input}
              value={editA}
              onChangeText={setEditA}
              multiline
              placeholderTextColor={Colors.textTertiary}
            />
            <View style={styles.modalBtns}>
              <TouchableOpacity style={styles.cancelBtn} onPress={() => setEditModal(false)} activeOpacity={0.7}>
                <Text style={styles.cancelText}>Cancel</Text>
              </TouchableOpacity>
              <TouchableOpacity style={styles.saveBtn} onPress={handleEdit} activeOpacity={0.8}>
                <Text style={styles.saveText}>Save changes</Text>
              </TouchableOpacity>
            </View>
          </View>
        </View>
      </Modal>
    </View>
  );
}

const styles = StyleSheet.create({
  container:          { flex: 1, backgroundColor: Colors.background },
  header:             { flexDirection: 'row', alignItems: 'center', gap: Spacing.sm, paddingHorizontal: Spacing.base, paddingTop: Spacing['2xl'], paddingBottom: Spacing.base },
  backBtn:            { width: 40, height: 40, alignItems: 'center', justifyContent: 'center' },
  headerText:         { flex: 1 },
  title:              { fontFamily: Typography.displayFont, fontSize: Typography.xl, color: Colors.textPrimary, letterSpacing: -0.5 },
  subtitle:           { fontFamily: Typography.bodyFont, fontSize: Typography.xs, color: Colors.textTertiary },
  addBtn:             { width: 44, height: 44, borderRadius: BorderRadius.lg, backgroundColor: Colors.primary, alignItems: 'center', justifyContent: 'center' },
  actionRow:          { flexDirection: 'row', gap: Spacing.sm, paddingHorizontal: Spacing.base, marginBottom: Spacing.sm },
  quizBtn:            { flex: 1, flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 6, height: 44, borderRadius: BorderRadius.lg, backgroundColor: Colors.primary },
  quizBtnText:        { fontFamily: Typography.bodyMedium, fontSize: Typography.sm, color: '#FFF' },
  recallBtn:          { flex: 1, flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 6, height: 44, borderRadius: BorderRadius.lg, backgroundColor: Colors.primarySoft, borderWidth: 0.5, borderColor: Colors.primary },
  recallBtnText:      { fontFamily: Typography.bodyMedium, fontSize: Typography.sm, color: Colors.primary },
  listContent:        { paddingHorizontal: Spacing.base, paddingBottom: Spacing['5xl'], gap: Spacing.sm },
  empty:              { alignItems: 'center', marginTop: 80, gap: Spacing.sm },
  emptyText:          { fontFamily: Typography.bodyMedium, fontSize: Typography.base, color: Colors.textSecondary },
  emptySub:           { fontFamily: Typography.bodyFont, fontSize: Typography.sm, color: Colors.textTertiary },
  card:               { backgroundColor: Colors.surface, borderRadius: BorderRadius.lg, borderWidth: 0.5, borderColor: Colors.border, padding: Spacing.base, gap: Spacing.sm, ...Shadow.sm },
  cardHeader:         { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  cardNum:            { width: 24, height: 24, borderRadius: 12, backgroundColor: Colors.primarySoft, alignItems: 'center', justifyContent: 'center' },
  cardNumText:        { fontFamily: Typography.bodyBold, fontSize: 10, color: Colors.primary },
  cardActions:        { flexDirection: 'row', gap: Spacing.sm },
  iconBtn:            { padding: 4 },
  cardQ:              { fontFamily: Typography.bodyMedium, fontSize: Typography.sm, color: Colors.textPrimary },
  divider:            { height: 0.5, backgroundColor: Colors.border },
  cardA:              { fontFamily: Typography.bodyFont, fontSize: Typography.sm, color: Colors.textSecondary },
  overlay:            { flex: 1, backgroundColor: 'rgba(0,0,0,0.35)', justifyContent: 'flex-end' },
  sheet:              { backgroundColor: Colors.surface, borderTopLeftRadius: 24, borderTopRightRadius: 24, padding: Spacing.lg, paddingBottom: Spacing['4xl'], maxHeight: '90%' },
  handle:             { width: 36, height: 4, borderRadius: 2, backgroundColor: Colors.gray200, alignSelf: 'center', marginBottom: Spacing.base },
  sheetTitle:         { fontFamily: Typography.displayFont, fontSize: Typography['2xl'], color: Colors.textPrimary, marginBottom: Spacing.base },
  modeTabs:           { flexDirection: 'row', gap: Spacing.sm, marginBottom: Spacing.base },
  modeTab:            { flex: 1, flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 4, paddingVertical: 8, borderRadius: BorderRadius.md, backgroundColor: Colors.gray100 },
  modeTabActive:      { backgroundColor: Colors.primarySoft },
  modeTabDisabled:    { opacity: 0.5 },
  modeTabText:        { fontFamily: Typography.bodyFont, fontSize: Typography.xs, color: Colors.textTertiary },
  modeTabTextActive:  { fontFamily: Typography.bodyMedium, color: Colors.primary },
  modeTabTextDisabled:{ color: Colors.gray300 },
  modeContent:        { gap: Spacing.sm },
  fieldLabel:         { fontFamily: Typography.bodyMedium, fontSize: Typography.sm, color: Colors.textSecondary },
  input:              { backgroundColor: Colors.background, borderRadius: BorderRadius.md, borderWidth: 0.5, borderColor: Colors.border, paddingHorizontal: Spacing.base, paddingVertical: Spacing.sm, fontFamily: Typography.bodyFont, fontSize: Typography.base, color: Colors.textPrimary },
  textArea:           { minHeight: 120, textAlignVertical: 'top' },
  textModeHeader:     { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  uploadBtn:          { flexDirection: 'row', alignItems: 'center', gap: 4, paddingHorizontal: Spacing.sm, paddingVertical: 4, borderRadius: BorderRadius.md, backgroundColor: Colors.primarySoft },
  uploadText:         { fontFamily: Typography.bodyMedium, fontSize: Typography.xs, color: Colors.primary },
  formatHint:         { fontFamily: Typography.bodyFont, fontSize: Typography.xs, color: Colors.textTertiary, lineHeight: 18 },
  parseHint:          { fontFamily: Typography.bodyMedium, fontSize: Typography.xs, color: Colors.primary },
  modalBtns:          { flexDirection: 'row', gap: Spacing.sm, marginTop: Spacing.lg },
  cancelBtn:          { flex: 1, height: 48, borderRadius: BorderRadius.lg, borderWidth: 0.5, borderColor: Colors.border, alignItems: 'center', justifyContent: 'center' },
  cancelText:         { fontFamily: Typography.bodyMedium, fontSize: Typography.base, color: Colors.textSecondary },
  saveBtn:            { flex: 2, height: 48, borderRadius: BorderRadius.lg, backgroundColor: Colors.primary, alignItems: 'center', justifyContent: 'center' },
  saveText:           { fontFamily: Typography.bodyMedium, fontSize: Typography.base, color: '#FFF' },
});