import React, { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  TextInput,
  StatusBar,
  Modal,
  KeyboardAvoidingView,
  Platform,
  FlatList,
  ScrollView,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { router } from 'expo-router';
import { Colors, Typography, Spacing, BorderRadius, Shadow } from '../styles/theme';

type Note = {
  id: string;
  title: string;
  body: string;
  updatedAt: string;
};

export default function Notebook() {
  const [notes, setNotes] = useState<Note[]>([]);
  const [search, setSearch] = useState('');
  const [modalVisible, setModalVisible] = useState(false);
  const [editingNote, setEditingNote] = useState<Note | null>(null);
  const [draftTitle, setDraftTitle] = useState('');
  const [draftBody, setDraftBody] = useState('');

  const filtered = notes.filter((n) =>
    n.title.toLowerCase().includes(search.toLowerCase()) ||
    n.body.toLowerCase().includes(search.toLowerCase())
  );

  function openNew() {
    setEditingNote(null);
    setDraftTitle('');
    setDraftBody('');
    setModalVisible(true);
  }

  function openEdit(note: Note) {
    setEditingNote(note);
    setDraftTitle(note.title);
    setDraftBody(note.body);
    setModalVisible(true);
  }

  function saveNote() {
    if (!draftTitle.trim()) return;
    if (editingNote) {
      setNotes((prev) =>
        prev.map((n) =>
          n.id === editingNote.id
            ? { ...n, title: draftTitle, body: draftBody, updatedAt: 'Just now' }
            : n
        )
      );
    } else {
      setNotes((prev) => [
        { id: Date.now().toString(), title: draftTitle, body: draftBody, updatedAt: 'Just now' },
        ...prev,
      ]);
    }
    setModalVisible(false);
  }

  function deleteNote(id: string) {
    setNotes((prev) => prev.filter((n) => n.id !== id));
    setModalVisible(false);
  }

  return (
    <View style={styles.container}>
      <StatusBar barStyle="dark-content" backgroundColor={Colors.background} />

      {/* HEADER */}
      <View style={styles.header}>
        <TouchableOpacity onPress={() => router.back()} style={styles.backBtn} activeOpacity={0.7}>
          <Ionicons name="arrow-back" size={20} color={Colors.textPrimary} />
        </TouchableOpacity>
        <View>
          <Text style={styles.title}>Notebook</Text>
          <Text style={styles.subtitle}>{notes.length} notes</Text>
        </View>
        <TouchableOpacity style={styles.addBtn} onPress={openNew} activeOpacity={0.8}>
          <Ionicons name="add" size={22} color="#fff" />
        </TouchableOpacity>
      </View>

      {/* SEARCH */}
      <View style={styles.searchWrap}>
        <Ionicons name="search-outline" size={16} color={Colors.textTertiary} />
        <TextInput
          style={styles.searchInput}
          placeholder="Search notes..."
          placeholderTextColor={Colors.textTertiary}
          value={search}
          onChangeText={setSearch}
        />
        {search.length > 0 && (
          <TouchableOpacity onPress={() => setSearch('')} activeOpacity={0.7}>
            <Ionicons name="close-circle" size={16} color={Colors.textTertiary} />
          </TouchableOpacity>
        )}
      </View>

      {/* NOTES LIST */}
      <FlatList
        data={filtered}
        keyExtractor={(item) => item.id}
        contentContainerStyle={styles.list}
        showsVerticalScrollIndicator={false}
        ListEmptyComponent={
          <View style={styles.empty}>
            <Ionicons name="document-outline" size={36} color={Colors.textTertiary} />
            <Text style={styles.emptyText}>No notes yet</Text>
          </View>
        }
        renderItem={({ item }) => (
          <TouchableOpacity style={styles.noteCard} activeOpacity={0.7} onPress={() => openEdit(item)}>
            <Text style={styles.noteTitle} numberOfLines={1}>{item.title}</Text>
            <Text style={styles.noteBody} numberOfLines={2}>{item.body}</Text>
            <Text style={styles.noteDate}>{item.updatedAt}</Text>
          </TouchableOpacity>
        )}
      />

      {/* EDITOR MODAL */}
      <Modal visible={modalVisible} animationType="slide" presentationStyle="pageSheet">
        <KeyboardAvoidingView
          style={styles.modal}
          behavior={Platform.OS === 'ios' ? 'padding' : undefined}
        >
          <View style={styles.modalHeader}>
            <TouchableOpacity onPress={() => setModalVisible(false)} activeOpacity={0.7}>
              <Text style={styles.modalCancel}>Cancel</Text>
            </TouchableOpacity>
            <Text style={styles.modalTitle}>{editingNote ? 'Edit Note' : 'New Note'}</Text>
            <TouchableOpacity onPress={saveNote} activeOpacity={0.7}>
              <Text style={[styles.modalSave, !draftTitle.trim() && { opacity: 0.35 }]}>Save</Text>
            </TouchableOpacity>
          </View>

          <ScrollView style={styles.modalScroll} keyboardShouldPersistTaps="handled">
            <TextInput
              style={styles.editorTitle}
              placeholder="Title"
              placeholderTextColor={Colors.textTertiary}
              value={draftTitle}
              onChangeText={setDraftTitle}
            />
            <View style={styles.editorDivider} />
            <TextInput
              style={styles.editorBody}
              placeholder="Start writing..."
              placeholderTextColor={Colors.textTertiary}
              value={draftBody}
              onChangeText={setDraftBody}
              multiline
              textAlignVertical="top"
            />
          </ScrollView>

          {editingNote && (
            <TouchableOpacity
              style={styles.deleteBtn}
              onPress={() => deleteNote(editingNote.id)}
              activeOpacity={0.7}
            >
              <Ionicons name="trash-outline" size={16} color="#993C1D" />
              <Text style={styles.deleteBtnText}>Delete note</Text>
            </TouchableOpacity>
          )}
        </KeyboardAvoidingView>
      </Modal>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: Colors.background },
  header: { flexDirection: 'row', alignItems: 'center', paddingHorizontal: Spacing.base, paddingTop: Spacing['2xl'], paddingBottom: Spacing.base, gap: Spacing.sm },
  backBtn: { width: 36, height: 36, borderRadius: BorderRadius.md, backgroundColor: Colors.gray100, alignItems: 'center', justifyContent: 'center' },
  title: { fontFamily: Typography.displayFont, fontSize: Typography['2xl'], color: Colors.textPrimary, letterSpacing: -0.3 },
  subtitle: { fontFamily: Typography.bodyFont, fontSize: Typography.xs, color: Colors.textTertiary },
  addBtn: { marginLeft: 'auto', width: 36, height: 36, borderRadius: BorderRadius.md, backgroundColor: '#534AB7', alignItems: 'center', justifyContent: 'center' },
  searchWrap: { flexDirection: 'row', alignItems: 'center', backgroundColor: Colors.gray100, borderRadius: BorderRadius.md, marginHorizontal: Spacing.base, paddingHorizontal: Spacing.sm, paddingVertical: 9, gap: 8, marginBottom: Spacing.sm },
  searchInput: { flex: 1, fontFamily: Typography.bodyFont, fontSize: Typography.sm, color: Colors.textPrimary, padding: 0 },
  list: { paddingHorizontal: Spacing.base, paddingBottom: Spacing['5xl'], gap: Spacing.sm },
  noteCard: { backgroundColor: Colors.surface, borderRadius: BorderRadius.lg, borderWidth: 0.5, borderColor: Colors.border, padding: Spacing.base, ...Shadow.sm },
  noteTitle: { fontFamily: Typography.bodyMedium, fontSize: Typography.base, color: Colors.textPrimary, marginBottom: 4 },
  noteBody: { fontFamily: Typography.bodyFont, fontSize: Typography.sm, color: Colors.textTertiary, lineHeight: 18, marginBottom: 8 },
  noteDate: { fontFamily: Typography.bodyFont, fontSize: 11, color: Colors.textTertiary },
  empty: { alignItems: 'center', justifyContent: 'center', paddingTop: 80, gap: 10 },
  emptyText: { fontFamily: Typography.bodyFont, fontSize: Typography.sm, color: Colors.textTertiary },
  modal: { flex: 1, backgroundColor: Colors.background },
  modalHeader: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', paddingHorizontal: Spacing.base, paddingTop: Spacing.lg, paddingBottom: Spacing.base, borderBottomWidth: 0.5, borderBottomColor: Colors.border },
  modalCancel: { fontFamily: Typography.bodyFont, fontSize: Typography.sm, color: Colors.textTertiary },
  modalTitle: { fontFamily: Typography.bodyMedium, fontSize: Typography.base, color: Colors.textPrimary },
  modalSave: { fontFamily: Typography.bodyMedium, fontSize: Typography.sm, color: '#534AB7' },
  modalScroll: { flex: 1, paddingHorizontal: Spacing.base },
  editorTitle: { fontFamily: Typography.displayFont, fontSize: Typography['2xl'], color: Colors.textPrimary, paddingVertical: Spacing.sm, letterSpacing: -0.3 },
  editorDivider: { height: 0.5, backgroundColor: Colors.border, marginBottom: Spacing.sm },
  editorBody: { fontFamily: Typography.bodyFont, fontSize: Typography.base, color: Colors.textPrimary, lineHeight: 24, minHeight: 300 },
  deleteBtn: { flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 6, paddingVertical: Spacing.base, marginHorizontal: Spacing.base, marginBottom: Spacing.lg, borderRadius: BorderRadius.md, backgroundColor: '#FAECE7' },
  deleteBtnText: { fontFamily: Typography.bodyMedium, fontSize: Typography.sm, color: '#993C1D' },
});