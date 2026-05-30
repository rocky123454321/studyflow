import React, { useState } from 'react';
import {
  View, Text, TouchableOpacity, StyleSheet,
  ScrollView, StatusBar, Modal, TextInput,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useFlashcards } from '../../context/FlashcardContext';
import { Colors, Typography, Spacing, BorderRadius, Shadow } from '../../styles/theme';

interface Props {
  subjectId: string;
  onBack: () => void;
  onSelectLesson: (lessonId: string) => void;
}

export default function LessonListScreen({ subjectId, onBack, onSelectLesson }: Props) {
  const { subjects, addLesson, deleteLesson } = useFlashcards();
  const subject = subjects.find(s => s.id === subjectId);
  const [modal, setModal] = useState(false);
  const [title, setTitle] = useState('');

  if (!subject) return null;

  const handleAdd = () => {
    if (!title.trim()) return;
    addLesson(subjectId, title.trim());
    setTitle('');
    setModal(false);
  };

  return (
    <View style={styles.container}>
      <StatusBar barStyle="dark-content" backgroundColor={Colors.background} />

      <View style={styles.header}>
        <TouchableOpacity onPress={onBack} activeOpacity={0.7} style={styles.backBtn}>
          <Ionicons name="arrow-back" size={22} color={Colors.textPrimary} />
        </TouchableOpacity>
        <View style={styles.headerText}>
          <Text style={styles.title}>{subject.title}</Text>
          <Text style={styles.subtitle}>{subject.lessons.length} lessons</Text>
        </View>
        <TouchableOpacity style={styles.addBtn} onPress={() => setModal(true)} activeOpacity={0.8}>
          <Ionicons name="add" size={24} color="#FFF" />
        </TouchableOpacity>
      </View>

      <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={styles.listContent}>
        {subject.lessons.length === 0 && (
          <View style={styles.empty}>
            <Ionicons name="book-outline" size={44} color={Colors.textTertiary} />
            <Text style={styles.emptyText}>No lessons yet</Text>
            <Text style={styles.emptySub}>Tap + to add a lesson</Text>
          </View>
        )}
        {subject.lessons.map((lesson, idx) => (
          <TouchableOpacity
            key={lesson.id}
            style={styles.card}
            activeOpacity={0.7}
            onPress={() => onSelectLesson(lesson.id)}
          >
            <View style={[styles.numBadge, { backgroundColor: subject.color }]}>
              <Text style={styles.numText}>{idx + 1}</Text>
            </View>
            <View style={styles.cardBody}>
              <Text style={styles.cardTitle}>{lesson.title}</Text>
              <Text style={styles.cardSub}>{lesson.cards.length} cards</Text>
            </View>
            <View style={styles.cardRight}>
              <TouchableOpacity onPress={() => deleteLesson(subjectId, lesson.id)} activeOpacity={0.7} style={styles.iconBtn}>
                <Ionicons name="trash-outline" size={18} color={Colors.gray400} />
              </TouchableOpacity>
              <Ionicons name="chevron-forward" size={18} color={Colors.gray300} />
            </View>
          </TouchableOpacity>
        ))}
      </ScrollView>

      <Modal visible={modal} transparent animationType="slide" onRequestClose={() => setModal(false)}>
        <View style={styles.overlay}>
          <View style={styles.sheet}>
            <View style={styles.handle} />
            <Text style={styles.sheetTitle}>New lesson</Text>
            <Text style={styles.fieldLabel}>Title</Text>
            <TextInput
              style={styles.input}
              placeholder="e.g. Lesson 1 - Quadratic Equations"
              placeholderTextColor={Colors.textTertiary}
              value={title}
              onChangeText={setTitle}
            />
            <View style={styles.modalBtns}>
              <TouchableOpacity style={styles.cancelBtn} onPress={() => setModal(false)} activeOpacity={0.7}>
                <Text style={styles.cancelText}>Cancel</Text>
              </TouchableOpacity>
              <TouchableOpacity style={styles.saveBtn} onPress={handleAdd} activeOpacity={0.8}>
                <Text style={styles.saveText}>Create lesson</Text>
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
  header:       { flexDirection: 'row', alignItems: 'center', gap: Spacing.sm, paddingHorizontal: Spacing.base, paddingTop: Spacing['2xl'], paddingBottom: Spacing.base },
  backBtn:      { width: 40, height: 40, alignItems: 'center', justifyContent: 'center' },
  headerText:   { flex: 1 },
  title:        { fontFamily: Typography.displayFont, fontSize: Typography['2xl'], color: Colors.textPrimary, letterSpacing: -0.5 },
  subtitle:     { fontFamily: Typography.bodyFont, fontSize: Typography.xs, color: Colors.textTertiary },
  addBtn:       { width: 44, height: 44, borderRadius: BorderRadius.lg, backgroundColor: Colors.primary, alignItems: 'center', justifyContent: 'center' },
  listContent:  { paddingHorizontal: Spacing.base, paddingBottom: Spacing['5xl'], gap: Spacing.sm },
  empty:        { alignItems: 'center', marginTop: 80, gap: Spacing.sm },
  emptyText:    { fontFamily: Typography.bodyMedium, fontSize: Typography.base, color: Colors.textSecondary },
  emptySub:     { fontFamily: Typography.bodyFont, fontSize: Typography.sm, color: Colors.textTertiary },
  card:         { flexDirection: 'row', alignItems: 'center', backgroundColor: Colors.surface, borderRadius: BorderRadius.lg, borderWidth: 0.5, borderColor: Colors.border, padding: Spacing.base, gap: Spacing.sm, ...Shadow.sm },
  numBadge:     { width: 36, height: 36, borderRadius: BorderRadius.md, alignItems: 'center', justifyContent: 'center' },
  numText:      { fontFamily: Typography.bodyBold, fontSize: Typography.sm, color: Colors.textPrimary },
  cardBody:     { flex: 1 },
  cardTitle:    { fontFamily: Typography.bodyMedium, fontSize: Typography.sm, color: Colors.textPrimary },
  cardSub:      { fontFamily: Typography.bodyFont, fontSize: Typography.xs, color: Colors.textTertiary, marginTop: 2 },
  cardRight:    { flexDirection: 'row', alignItems: 'center', gap: Spacing.sm },
  iconBtn:      { padding: 4 },
  overlay:      { flex: 1, backgroundColor: 'rgba(0,0,0,0.35)', justifyContent: 'flex-end' },
  sheet:        { backgroundColor: Colors.surface, borderTopLeftRadius: 24, borderTopRightRadius: 24, padding: Spacing.lg, paddingBottom: Spacing['4xl'] },
  handle:       { width: 36, height: 4, borderRadius: 2, backgroundColor: Colors.gray200, alignSelf: 'center', marginBottom: Spacing.base },
  sheetTitle:   { fontFamily: Typography.displayFont, fontSize: Typography['2xl'], color: Colors.textPrimary, marginBottom: Spacing.base },
  fieldLabel:   { fontFamily: Typography.bodyMedium, fontSize: Typography.sm, color: Colors.textSecondary, marginBottom: Spacing.xs },
  input:        { height: 48, backgroundColor: Colors.background, borderRadius: BorderRadius.md, borderWidth: 0.5, borderColor: Colors.border, paddingHorizontal: Spacing.base, fontFamily: Typography.bodyFont, fontSize: Typography.base, color: Colors.textPrimary },
  modalBtns:    { flexDirection: 'row', gap: Spacing.sm, marginTop: Spacing.lg },
  cancelBtn:    { flex: 1, height: 48, borderRadius: BorderRadius.lg, borderWidth: 0.5, borderColor: Colors.border, alignItems: 'center', justifyContent: 'center' },
  cancelText:   { fontFamily: Typography.bodyMedium, fontSize: Typography.base, color: Colors.textSecondary },
  saveBtn:      { flex: 2, height: 48, borderRadius: BorderRadius.lg, backgroundColor: Colors.primary, alignItems: 'center', justifyContent: 'center' },
  saveText:     { fontFamily: Typography.bodyMedium, fontSize: Typography.base, color: '#FFF' },
});