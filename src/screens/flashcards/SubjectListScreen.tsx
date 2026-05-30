import React, { useState } from 'react';
import {
  View, Text, TouchableOpacity, StyleSheet,
  ScrollView, StatusBar, Modal, TextInput,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useFlashcards } from '../../context/FlashcardContext';
import { Colors, Typography, Spacing, BorderRadius, Shadow } from '../../styles/theme';

const COLOR_OPTIONS = [
  { bg: '#EEEDFE', text: '#534AB7' },
  { bg: '#E1F5EE', text: '#0F6E56' },
  { bg: '#FAEEDA', text: '#854F0B' },
  { bg: '#FAECE7', text: '#993C1D' },
  { bg: '#FBEAF0', text: '#993556' },
  { bg: '#E6F1FB', text: '#185FA5' },
];

interface Props {
  onSelectSubject: (subjectId: string) => void;
}

export default function SubjectListScreen({ onSelectSubject }: Props) {
  const { subjects, addSubject, deleteSubject } = useFlashcards();
  const [modal, setModal]       = useState(false);
  const [title, setTitle]       = useState('');
  const [colorIdx, setColorIdx] = useState(0);

  const handleAdd = () => {
    if (!title.trim()) return;
    addSubject(title.trim(), colorIdx);
    setTitle('');
    setColorIdx(0);
    setModal(false);
  };

  const totalCards = (subjectId: string) => {
    const s = subjects.find(s => s.id === subjectId);
    return s?.lessons.reduce((acc, l) => acc + l.cards.length, 0) ?? 0;
  };

  return (
    <View style={styles.container}>
      <StatusBar barStyle="dark-content" backgroundColor={Colors.background} />

      <View style={styles.header}>
        <View>
          <Text style={styles.title}>Flashcards</Text>
          <Text style={styles.subtitle}>{subjects.length} subjects</Text>
        </View>
        <TouchableOpacity style={styles.addBtn} onPress={() => setModal(true)} activeOpacity={0.8}>
          <Ionicons name="add" size={24} color="#FFF" />
        </TouchableOpacity>
      </View>

      <ScrollView
        showsVerticalScrollIndicator={false}
        contentContainerStyle={styles.listContent}
      >
        {subjects.length === 0 && (
          <View style={styles.empty}>
            <Ionicons name="layers-outline" size={44} color={Colors.textTertiary} />
            <Text style={styles.emptyText}>No subjects yet</Text>
            <Text style={styles.emptySub}>Tap + to create your first subject</Text>
          </View>
        )}

        {subjects.map(subject => {
          const color = COLOR_OPTIONS.find(c => c.bg === subject.color) ?? COLOR_OPTIONS[0];
          return (
            <TouchableOpacity
              key={subject.id}
              style={styles.card}
              activeOpacity={0.7}
              onPress={() => onSelectSubject(subject.id)}
            >
              <View style={[styles.colorDot, { backgroundColor: subject.color }]}>
                <Ionicons name="layers-outline" size={20} color={color.text} />
              </View>
              <View style={styles.cardBody}>
                <Text style={styles.cardTitle}>{subject.title}</Text>
                <Text style={styles.cardSub}>
                  {subject.lessons.length} lessons · {totalCards(subject.id)} cards
                </Text>
              </View>
              <View style={styles.cardRight}>
                <TouchableOpacity
                  onPress={() => deleteSubject(subject.id)}
                  activeOpacity={0.7}
                  style={styles.iconBtn}
                >
                  <Ionicons name="trash-outline" size={18} color={Colors.gray400} />
                </TouchableOpacity>
                <Ionicons name="chevron-forward" size={18} color={Colors.gray300} />
              </View>
            </TouchableOpacity>
          );
        })}
      </ScrollView>

      <Modal visible={modal} transparent animationType="slide" onRequestClose={() => setModal(false)}>
        <View style={styles.overlay}>
          <View style={styles.sheet}>
            <View style={styles.handle} />
            <Text style={styles.sheetTitle}>New subject</Text>

            <Text style={styles.fieldLabel}>Name</Text>
            <TextInput
              style={styles.input}
              placeholder="e.g. ALGEBRA"
              placeholderTextColor={Colors.textTertiary}
              value={title}
              onChangeText={setTitle}
              autoCapitalize="characters"
            />

            <Text style={styles.fieldLabel}>Color</Text>
            <View style={styles.colorRow}>
              {COLOR_OPTIONS.map((c, i) => (
                <TouchableOpacity
                  key={i}
                  style={[styles.colorChip, { backgroundColor: c.bg }, colorIdx === i && styles.colorChipActive]}
                  onPress={() => setColorIdx(i)}
                  activeOpacity={0.7}
                >
                  {colorIdx === i && <Ionicons name="checkmark" size={16} color={c.text} />}
                </TouchableOpacity>
              ))}
            </View>

            <View style={styles.modalBtns}>
              <TouchableOpacity style={styles.cancelBtn} onPress={() => setModal(false)} activeOpacity={0.7}>
                <Text style={styles.cancelText}>Cancel</Text>
              </TouchableOpacity>
              <TouchableOpacity style={styles.saveBtn} onPress={handleAdd} activeOpacity={0.8}>
                <Text style={styles.saveText}>Create subject</Text>
              </TouchableOpacity>
            </View>
          </View>
        </View>
      </Modal>
    </View>
  );
}

const styles = StyleSheet.create({
  container:    { flex: 1, backgroundColor: Colors.background },
  header:       { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', paddingHorizontal: Spacing.lg, paddingTop: Spacing['2xl'], paddingBottom: Spacing.base },
  title:        { fontFamily: Typography.displayFont, fontSize: Typography['3xl'], color: Colors.textPrimary, letterSpacing: -0.5 },
  subtitle:     { fontFamily: Typography.bodyFont, fontSize: Typography.sm, color: Colors.textTertiary, marginTop: 2 },
  addBtn:       { width: 44, height: 44, borderRadius: BorderRadius.lg, backgroundColor: Colors.primary, alignItems: 'center', justifyContent: 'center' },
  listContent:  { paddingHorizontal: Spacing.base, paddingBottom: Spacing['5xl'], gap: Spacing.sm },
  empty:        { alignItems: 'center', marginTop: 80, gap: Spacing.sm },
  emptyText:    { fontFamily: Typography.bodyMedium, fontSize: Typography.base, color: Colors.textSecondary },
  emptySub:     { fontFamily: Typography.bodyFont, fontSize: Typography.sm, color: Colors.textTertiary },
  card:         { flexDirection: 'row', alignItems: 'center', backgroundColor: Colors.surface, borderRadius: BorderRadius.lg, borderWidth: 0.5, borderColor: Colors.border, padding: Spacing.base, gap: Spacing.sm, ...Shadow.sm },
  colorDot:     { width: 44, height: 44, borderRadius: BorderRadius.md, alignItems: 'center', justifyContent: 'center' },
  cardBody:     { flex: 1 },
  cardTitle:    { fontFamily: Typography.bodyBold, fontSize: Typography.base, color: Colors.textPrimary },
  cardSub:      { fontFamily: Typography.bodyFont, fontSize: Typography.xs, color: Colors.textTertiary, marginTop: 2 },
  cardRight:    { flexDirection: 'row', alignItems: 'center', gap: Spacing.sm },
  iconBtn:      { padding: 4 },
  overlay:      { flex: 1, backgroundColor: 'rgba(0,0,0,0.35)', justifyContent: 'flex-end' },
  sheet:        { backgroundColor: Colors.surface, borderTopLeftRadius: 24, borderTopRightRadius: 24, padding: Spacing.lg, paddingBottom: Spacing['4xl'] },
  handle:       { width: 36, height: 4, borderRadius: 2, backgroundColor: Colors.gray200, alignSelf: 'center', marginBottom: Spacing.base },
  sheetTitle:   { fontFamily: Typography.displayFont, fontSize: Typography['2xl'], color: Colors.textPrimary, marginBottom: Spacing.base },
  fieldLabel:   { fontFamily: Typography.bodyMedium, fontSize: Typography.sm, color: Colors.textSecondary, marginBottom: Spacing.xs, marginTop: Spacing.sm },
  input:        { height: 48, backgroundColor: Colors.background, borderRadius: BorderRadius.md, borderWidth: 0.5, borderColor: Colors.border, paddingHorizontal: Spacing.base, fontFamily: Typography.bodyFont, fontSize: Typography.base, color: Colors.textPrimary },
  colorRow:     { flexDirection: 'row', gap: Spacing.sm, marginTop: 4 },
  colorChip:    { width: 36, height: 36, borderRadius: 18, alignItems: 'center', justifyContent: 'center', borderWidth: 0.5, borderColor: Colors.border },
  colorChipActive: { borderWidth: 2, borderColor: Colors.primary },
  modalBtns:    { flexDirection: 'row', gap: Spacing.sm, marginTop: Spacing.lg },
  cancelBtn:    { flex: 1, height: 48, borderRadius: BorderRadius.lg, borderWidth: 0.5, borderColor: Colors.border, alignItems: 'center', justifyContent: 'center' },
  cancelText:   { fontFamily: Typography.bodyMedium, fontSize: Typography.base, color: Colors.textSecondary },
  saveBtn:      { flex: 2, height: 48, borderRadius: BorderRadius.lg, backgroundColor: Colors.primary, alignItems: 'center', justifyContent: 'center' },
  saveText:     { fontFamily: Typography.bodyMedium, fontSize: Typography.base, color: '#FFF' },
});