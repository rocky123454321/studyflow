import React, { useState } from 'react';
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  StyleSheet,
  ScrollView,
  StatusBar,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { Colors, Typography, Spacing, BorderRadius, Shadow } from '../../src/styles/theme';

interface Task {
  id: string;
  text: string;
  done: boolean;
  priority: 'high' | 'mid' | 'low';
}

const PRIORITY_COLORS = {
  high: { bg: '#FAECE7', color: '#993C1D', label: 'High' },
  mid:  { bg: '#FAEEDA', color: '#854F0B', label: 'Mid' },
  low:  { bg: '#EAF3DE', color: '#3B6D11', label: 'Low' },
};

export default function TodoScreen() {
  const [tasks, setTasks] = useState<Task[]>([
    { id: '1', text: 'Review Math notes',       done: false, priority: 'high' },
    { id: '2', text: 'Read Chapter 5',          done: false, priority: 'mid' },
    { id: '3', text: 'Submit assignment',       done: true,  priority: 'high' },
    { id: '4', text: 'Watch lecture recording', done: false, priority: 'low' },
  ]);
  const [input, setInput]       = useState('');
  const [priority, setPriority] = useState<Task['priority']>('mid');
  const [filter, setFilter]     = useState<'all' | 'active' | 'done'>('all');

  const addTask = () => {
    if (!input.trim()) return;
    setTasks(prev => [
      { id: Date.now().toString(), text: input.trim(), done: false, priority },
      ...prev,
    ]);
    setInput('');
  };

  const toggleTask = (id: string) => {
    setTasks(prev => prev.map(t => t.id === id ? { ...t, done: !t.done } : t));
  };

  const deleteTask = (id: string) => {
    setTasks(prev => prev.filter(t => t.id !== id));
  };

  const filtered = tasks.filter(t =>
    filter === 'all' ? true : filter === 'active' ? !t.done : t.done
  );

  const doneCount   = tasks.filter(t => t.done).length;
  const activeCount = tasks.filter(t => !t.done).length;

  return (
    <View style={styles.container}>
      <StatusBar barStyle="dark-content" backgroundColor={Colors.background} />

      {/* Header */}
      <View style={styles.header}>
        <Text style={styles.title}>Todo list</Text>
        <Text style={styles.subtitle}>{activeCount} remaining · {doneCount} done</Text>
      </View>

      {/* Input */}
      <View style={styles.inputRow}>
        <TextInput
          style={styles.input}
          placeholder="Add a task..."
          placeholderTextColor={Colors.textTertiary}
          value={input}
          onChangeText={setInput}
          onSubmitEditing={addTask}
          returnKeyType="done"
        />
        <TouchableOpacity style={styles.addBtn} onPress={addTask} activeOpacity={0.8}>
          <Ionicons name="add" size={22} color="#FFFFFF" />
        </TouchableOpacity>
      </View>

      {/* Priority picker */}
      <View style={styles.priorityRow}>
        <Text style={styles.priorityLabel}>Priority:</Text>
        {(['high', 'mid', 'low'] as Task['priority'][]).map(p => (
          <TouchableOpacity
            key={p}
            style={[
              styles.priorityChip,
              { backgroundColor: PRIORITY_COLORS[p].bg },
              priority === p && styles.priorityChipActive,
            ]}
            onPress={() => setPriority(p)}
            activeOpacity={0.7}
          >
            <Text style={[styles.priorityChipText, { color: PRIORITY_COLORS[p].color }]}>
              {PRIORITY_COLORS[p].label}
            </Text>
          </TouchableOpacity>
        ))}
      </View>

      {/* Filter tabs */}
      <View style={styles.filterRow}>
        {(['all', 'active', 'done'] as const).map(f => (
          <TouchableOpacity
            key={f}
            style={[styles.filterTab, filter === f && styles.filterTabActive]}
            onPress={() => setFilter(f)}
            activeOpacity={0.7}
          >
            <Text style={[styles.filterText, filter === f && styles.filterTextActive]}>
              {f.charAt(0).toUpperCase() + f.slice(1)}
            </Text>
          </TouchableOpacity>
        ))}
      </View>

      {/* Task list */}
      <ScrollView
        style={styles.list}
        showsVerticalScrollIndicator={false}
        contentContainerStyle={styles.listContent}
      >
        {filtered.length === 0 && (
          <View style={styles.empty}>
            <Ionicons name="checkmark-done-outline" size={40} color={Colors.textTertiary} />
            <Text style={styles.emptyText}>No tasks here</Text>
          </View>
        )}
        {filtered.map(task => (
          <View key={task.id} style={styles.taskCard}>
            <TouchableOpacity
              style={styles.checkbox}
              onPress={() => toggleTask(task.id)}
              activeOpacity={0.7}
            >
              <Ionicons
                name={task.done ? 'checkmark-circle' : 'ellipse-outline'}
                size={24}
                color={task.done ? Colors.primary : Colors.gray300}
              />
            </TouchableOpacity>

            <View style={styles.taskBody}>
              <Text style={[styles.taskText, task.done && styles.taskTextDone]}>
                {task.text}
              </Text>
              <View style={[styles.badge, { backgroundColor: PRIORITY_COLORS[task.priority].bg }]}>
                <Text style={[styles.badgeText, { color: PRIORITY_COLORS[task.priority].color }]}>
                  {PRIORITY_COLORS[task.priority].label}
                </Text>
              </View>
            </View>

            <TouchableOpacity
              onPress={() => deleteTask(task.id)}
              activeOpacity={0.7}
              style={styles.deleteBtn}
            >
              <Ionicons name="trash-outline" size={18} color={Colors.gray400} />
            </TouchableOpacity>
          </View>
        ))}
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: Colors.background,
  },
  header: {
    paddingHorizontal: Spacing.lg,
    paddingTop: Spacing['2xl'],
    paddingBottom: Spacing.sm,
  },
  title: {
    fontFamily: Typography.displayFont,
    fontSize: Typography['3xl'],
    color: Colors.textPrimary,
    letterSpacing: -0.5,
  },
  subtitle: {
    fontFamily: Typography.bodyFont,
    fontSize: Typography.sm,
    color: Colors.textTertiary,
    marginTop: 2,
  },
  inputRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.sm,
    paddingHorizontal: Spacing.base,
    marginTop: Spacing.base,
  },
  input: {
    flex: 1,
    height: 48,
    backgroundColor: Colors.surface,
    borderRadius: BorderRadius.lg,
    borderWidth: 0.5,
    borderColor: Colors.border,
    paddingHorizontal: Spacing.base,
    fontFamily: Typography.bodyFont,
    fontSize: Typography.base,
    color: Colors.textPrimary,
  },
  addBtn: {
    width: 48,
    height: 48,
    borderRadius: BorderRadius.lg,
    backgroundColor: Colors.primary,
    alignItems: 'center',
    justifyContent: 'center',
  },
  priorityRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.sm,
    paddingHorizontal: Spacing.base,
    marginTop: Spacing.sm,
  },
  priorityLabel: {
    fontFamily: Typography.bodyFont,
    fontSize: Typography.xs,
    color: Colors.textTertiary,
  },
  priorityChip: {
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: BorderRadius.full,
    borderWidth: 0.5,
    borderColor: 'transparent',
  },
  priorityChipActive: {
    borderColor: Colors.border,
  },
  priorityChipText: {
    fontFamily: Typography.bodyMedium,
    fontSize: Typography.xs,
  },
  filterRow: {
    flexDirection: 'row',
    paddingHorizontal: Spacing.base,
    marginTop: Spacing.base,
    gap: Spacing.sm,
  },
  filterTab: {
    paddingHorizontal: Spacing.base,
    paddingVertical: 6,
    borderRadius: BorderRadius.full,
    backgroundColor: Colors.gray100,
  },
  filterTabActive: {
    backgroundColor: Colors.primarySoft,
  },
  filterText: {
    fontFamily: Typography.bodyFont,
    fontSize: Typography.sm,
    color: Colors.textTertiary,
  },
  filterTextActive: {
    fontFamily: Typography.bodyMedium,
    color: Colors.primary,
  },
  list: {
    flex: 1,
    marginTop: Spacing.base,
  },
  listContent: {
    paddingHorizontal: Spacing.base,
    paddingBottom: Spacing['5xl'],
    gap: Spacing.sm,
  },
  empty: {
    alignItems: 'center',
    marginTop: Spacing['4xl'],
    gap: Spacing.sm,
  },
  emptyText: {
    fontFamily: Typography.bodyFont,
    fontSize: Typography.base,
    color: Colors.textTertiary,
  },
  taskCard: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: Colors.surface,
    borderRadius: BorderRadius.lg,
    borderWidth: 0.5,
    borderColor: Colors.border,
    padding: Spacing.base,
    gap: Spacing.sm,
    ...Shadow.sm,
  },
  checkbox: {
    width: 28,
    alignItems: 'center',
  },
  taskBody: {
    flex: 1,
    gap: 4,
  },
  taskText: {
    fontFamily: Typography.bodyFont,
    fontSize: Typography.sm,
    color: Colors.textPrimary,
  },
  taskTextDone: {
    textDecorationLine: 'line-through',
    color: Colors.textTertiary,
  },
  badge: {
    alignSelf: 'flex-start',
    paddingHorizontal: 8,
    paddingVertical: 2,
    borderRadius: BorderRadius.full,
  },
  badgeText: {
    fontFamily: Typography.bodyMedium,
    fontSize: 10,
  },
  deleteBtn: {
    padding: 4,
  },
});