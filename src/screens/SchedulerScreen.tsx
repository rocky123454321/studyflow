import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  StyleSheet,
  ScrollView,
  StatusBar,
  Modal,
  TextInput,
  Platform,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import * as FileSystem from 'expo-file-system';
import { Colors, Typography, Spacing, BorderRadius, Shadow } from '../../src/styles/theme';

// ── Storage ───────────────────────────────────────────
const DIR = FileSystem.documentDirectory + 'scheduler/';

async function persist(key: string, value: unknown) {
  try {
    const info = await FileSystem.getInfoAsync(DIR);
    if (!info.exists) await FileSystem.makeDirectoryAsync(DIR, { intermediates: true });
    await FileSystem.writeAsStringAsync(DIR + key + '.json', JSON.stringify(value));
  } catch (e) { console.warn('[persist]', e); }
}

async function restore<T>(key: string, fallback: T): Promise<T> {
  try {
    const path = DIR + key + '.json';
    const info = await FileSystem.getInfoAsync(path);
    if (!info.exists) return fallback;
    const raw = await FileSystem.readAsStringAsync(path);
    return JSON.parse(raw) as T;
  } catch (e) { return fallback; }
}

// ── Types ─────────────────────────────────────────────
interface ClassItem {
  id: string;
  subject: string;
  startTime: string;
  endTime: string;
  date: string; // "YYYY-MM-DD"
  notifyBefore: number | null; // minutes before, null = no notify
}

const NOTIFY_OPTIONS: { label: string; value: number | null }[] = [
  { label: 'None',      value: null },
  { label: '5 min',     value: 5    },
  { label: '15 min',    value: 15   },
  { label: '30 min',    value: 30   },
  { label: '1 hour',    value: 60   },
  { label: '2 hours',   value: 120  },
];

const SUBJECT_COLORS: Record<string, { bg: string; color: string }> = {
  Math:     { bg: '#EEEDFE', color: '#534AB7' },
  Science:  { bg: '#E1F5EE', color: '#0F6E56' },
  English:  { bg: '#FAEEDA', color: '#854F0B' },
  History:  { bg: '#FAECE7', color: '#993C1D' },
  Filipino: { bg: '#FBEAF0', color: '#993556' },
  Other:    { bg: '#F1EFE8', color: '#5F5E5A' },
};

const DAYS_SHORT = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
const MONTHS = ['January','February','March','April','May','June','July','August','September','October','November','December'];

function toKey(date: Date) {
  return `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2,'0')}-${String(date.getDate()).padStart(2,'0')}`;
}


function addDays(date: Date, n: number) {
  const d = new Date(date);
  d.setDate(d.getDate() + n);
  return d;
}

// ── TimePicker ────────────────────────────────────────
function buildTimeString(h: number, m: number, ampm: 'AM' | 'PM') {
  return `${h}:${String(m).padStart(2, '0')} ${ampm}`;
}

function TimePicker({ value, onChange }: { value: string; onChange: (v: string) => void }) {
  const [hour,   setHour]   = useState(7);
  const [minute, setMinute] = useState(0);
  const [ampm,   setAmpm]   = useState<'AM' | 'PM'>('AM');

  useEffect(() => {
    onChange(buildTimeString(hour, minute, ampm));
  }, [hour, minute, ampm]);

  return (
    <View style={tpStyles.wrap}>
      {/* Hour */}
      <View style={tpStyles.col}>
        <TouchableOpacity onPress={() => setHour(h => h === 12 ? 1 : h + 1)} style={tpStyles.arrowBtn} activeOpacity={0.7}>
          <Ionicons name="chevron-up" size={16} color="#534AB7" />
        </TouchableOpacity>
        <Text style={tpStyles.val}>{String(hour).padStart(2,'0')}</Text>
        <TouchableOpacity onPress={() => setHour(h => h === 1 ? 12 : h - 1)} style={tpStyles.arrowBtn} activeOpacity={0.7}>
          <Ionicons name="chevron-down" size={16} color="#534AB7" />
        </TouchableOpacity>
      </View>

      <Text style={tpStyles.sep}>:</Text>

      {/* Minute */}
      <View style={tpStyles.col}>
        <TouchableOpacity onPress={() => setMinute(m => (m + 5) % 60)} style={tpStyles.arrowBtn} activeOpacity={0.7}>
          <Ionicons name="chevron-up" size={16} color="#534AB7" />
        </TouchableOpacity>
        <Text style={tpStyles.val}>{String(minute).padStart(2,'0')}</Text>
        <TouchableOpacity onPress={() => setMinute(m => m === 0 ? 55 : m - 5)} style={tpStyles.arrowBtn} activeOpacity={0.7}>
          <Ionicons name="chevron-down" size={16} color="#534AB7" />
        </TouchableOpacity>
      </View>

      {/* AM/PM */}
      <TouchableOpacity
        style={tpStyles.ampmBtn}
        onPress={() => setAmpm(a => a === 'AM' ? 'PM' : 'AM')}
        activeOpacity={0.7}
      >
        <Text style={tpStyles.ampmText}>{ampm}</Text>
      </TouchableOpacity>
    </View>
  );
}

const tpStyles = StyleSheet.create({
  wrap:     { flexDirection: 'row', alignItems: 'center', backgroundColor: '#F5F5F7', borderRadius: 10, borderWidth: 0.5, borderColor: '#E0E0E0', paddingHorizontal: 8, paddingVertical: 6, gap: 4 },
  col:      { alignItems: 'center', gap: 2 },
  arrowBtn: { width: 24, height: 20, alignItems: 'center', justifyContent: 'center' },
  val:      { fontFamily: Typography.bodyBold, fontSize: 18, color: '#1A1A2E', minWidth: 28, textAlign: 'center' },
  sep:      { fontFamily: Typography.bodyBold, fontSize: 18, color: '#1A1A2E', marginBottom: 2 },
  ampmBtn:  { marginLeft: 4, backgroundColor: '#EEEDFE', borderRadius: 6, paddingHorizontal: 8, paddingVertical: 10 },
  ampmText: { fontFamily: Typography.bodyBold, fontSize: 12, color: '#534AB7' },
});


export default function SchedulerScreen() {
  const [classes,  setClasses]  = useState<ClassItem[]>([]);
  const [hydrated, setHydrated] = useState(false);

  const today = new Date();
  today.setHours(0,0,0,0);

  // Week view: track start of displayed week

  // Month view: track displayed month
  const [monthDate, setMonthDate] = useState<Date>(new Date(today.getFullYear(), today.getMonth(), 1));
  // Selected day (any view)
  const [selectedDate, setSelectedDate] = useState<Date>(today);

  // Modal
  const [modalVisible, setModalVisible] = useState(false);
  const [schedSubject,    setSchedSubject]    = useState('');
  const [schedStartTime,  setSchedStartTime]  = useState('7:00 AM');
  const [schedEndTime,    setSchedEndTime]    = useState('8:00 AM');
  const [schedNotify,     setSchedNotify]     = useState<number | null>(null);

  // Load
  useEffect(() => {
    restore<ClassItem[]>('classes', []).then(c => { setClasses(c); setHydrated(true); });
  }, []);

  // Persist
  useEffect(() => {
    if (!hydrated) return;
    persist('classes', classes);
  }, [classes, hydrated]);


  // ── Month nav ─────────────────────────────────────
  function prevMonth() { setMonthDate(d => new Date(d.getFullYear(), d.getMonth() - 1, 1)); }
  function nextMonth() { setMonthDate(d => new Date(d.getFullYear(), d.getMonth() + 1, 1)); }

  // ── Month grid ────────────────────────────────────
  function buildMonthGrid() {
    const year  = monthDate.getFullYear();
    const month = monthDate.getMonth();
    const first = new Date(year, month, 1);
    const last  = new Date(year, month + 1, 0);
    const cells: (Date | null)[] = [];
    for (let i = 0; i < first.getDay(); i++) cells.push(null);
    for (let d = 1; d <= last.getDate(); d++) cells.push(new Date(year, month, d));
    while (cells.length % 7 !== 0) cells.push(null);
    return cells;
  }

  // ── Week days ─────────────────────────────────────

  // ── Selected day classes ──────────────────────────
  const selectedKey    = toKey(selectedDate);
  const selectedClasses = classes.filter(c => c.date === selectedKey).sort((a, b) => a.startTime.localeCompare(b.startTime));

  // ── Handlers ──────────────────────────────────────
  function openModal() {
    setSchedSubject(''); setSchedStartTime('7:00 AM'); setSchedEndTime('8:00 AM'); setSchedNotify(null);
    setModalVisible(true);
  }

  function saveClass() {
    if (!schedSubject.trim() || !schedStartTime.trim() || !schedEndTime.trim()) return;
    setClasses(prev => [
      ...prev,
      { id: Date.now().toString(), subject: schedSubject.trim(), startTime: schedStartTime.trim(), endTime: schedEndTime.trim(), date: selectedKey, notifyBefore: schedNotify },
    ]);
    setModalVisible(false);
  }

  function deleteClass(id: string) {
    setClasses(prev => prev.filter(c => c.id !== id));
  }

  // ── Helpers ───────────────────────────────────────
  function isSameDay(a: Date, b: Date) {
    return a.getFullYear() === b.getFullYear() && a.getMonth() === b.getMonth() && a.getDate() === b.getDate();
  }

  function hasClasses(date: Date) {
    return classes.some(c => c.date === toKey(date));
  }

  const monthGrid = buildMonthGrid();

  return (
    <View style={styles.container}>
      <StatusBar barStyle="dark-content" backgroundColor={Colors.background} />

      {/* HEADER */}
      <View style={styles.header}>
        <View>
          <Text style={styles.title}>Scheduler</Text>
          <Text style={styles.subtitle}>
            {selectedDate.toLocaleDateString('en-PH', { weekday: 'long', month: 'long', day: 'numeric', year: 'numeric' })}
          </Text>
        </View>
        <TouchableOpacity style={styles.addBtn} onPress={openModal} activeOpacity={0.8}>
          <Ionicons name="add" size={22} color="#fff" />
        </TouchableOpacity>
      </View>



      <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={styles.scroll}>

        {/* ── MONTH VIEW ── */}
        <View style={styles.calendarCard}>
            {/* nav */}
            <View style={styles.calNavRow}>
              <TouchableOpacity onPress={prevMonth} style={styles.navBtn} activeOpacity={0.7}>
                <Ionicons name="chevron-back" size={18} color={Colors.textPrimary} />
              </TouchableOpacity>
              <Text style={styles.calNavLabel}>{MONTHS[monthDate.getMonth()]} {monthDate.getFullYear()}</Text>
              <TouchableOpacity onPress={nextMonth} style={styles.navBtn} activeOpacity={0.7}>
                <Ionicons name="chevron-forward" size={18} color={Colors.textPrimary} />
              </TouchableOpacity>
            </View>

            {/* day headers */}
            <View style={styles.monthDayHeaders}>
              {DAYS_SHORT.map(d => (
                <Text key={d} style={styles.monthDayHeader}>{d.slice(0,1)}</Text>
              ))}
            </View>

            {/* grid */}
            <View style={styles.monthGrid}>
              {monthGrid.map((day, i) => {
                if (!day) return <View key={i} style={styles.monthCell} />;
                const isToday    = isSameDay(day, today);
                const isSelected = isSameDay(day, selectedDate);
                const hasDot     = hasClasses(day);
                return (
                  <TouchableOpacity
                    key={i}
                    style={[styles.monthCell, isSelected && styles.monthCellActive]}
                    onPress={() => { setSelectedDate(day); setMonthDate(new Date(day.getFullYear(), day.getMonth(), 1)); }}
                    activeOpacity={0.7}
                  >
                    <Text style={[
                      styles.monthCellNum,
                      isToday && styles.monthCellNumToday,
                      isSelected && styles.monthCellNumActive,
                    ]}>
                      {day.getDate()}
                    </Text>
                    {hasDot && <View style={[styles.dot, isSelected && styles.dotActive]} />}
                  </TouchableOpacity>
                );
              })}
            </View>
        </View>

        {/* ── CLASSES FOR SELECTED DAY ── */}
        <View style={styles.classesSection}>
          <View style={styles.classesSectionHeader}>
            <Text style={styles.sectionLabel}>
              {selectedDate.toLocaleDateString('en-PH', { weekday: 'short', month: 'short', day: 'numeric' }).toUpperCase()}
            </Text>
            <Text style={styles.classCount}>{selectedClasses.length} {selectedClasses.length === 1 ? 'class' : 'classes'}</Text>
          </View>

          {selectedClasses.length === 0 ? (
            <View style={styles.empty}>
              <Ionicons name="calendar-outline" size={32} color={Colors.textTertiary} />
              <Text style={styles.emptyText}>No classes this day</Text>
              <TouchableOpacity onPress={openModal} activeOpacity={0.7}>
                <Text style={styles.emptyAdd}>+ Add a class</Text>
              </TouchableOpacity>
            </View>
          ) : (
            selectedClasses.map(item => {
              const sc = SUBJECT_COLORS[item.subject] ?? SUBJECT_COLORS.Other;
              return (
                <View key={item.id} style={styles.classCard}>
                  <View style={[styles.classAccent, { backgroundColor: sc.color }]} />
                  <View style={[styles.classIconBox, { backgroundColor: sc.bg }]}>
                    <Ionicons name="book-outline" size={16} color={sc.color} />
                  </View>
                  <View style={styles.classInfo}>
                    <Text style={styles.classSubject}>{item.subject}</Text>
                    <Text style={styles.classTime}>{item.startTime} – {item.endTime}</Text>
                    {item.notifyBefore != null && (
                      <View style={styles.notifyBadge}>
                        <Ionicons name="notifications-outline" size={10} color="#534AB7" />
                        <Text style={styles.notifyBadgeText}>
                          {item.notifyBefore < 60
                            ? `${item.notifyBefore} min before`
                            : `${item.notifyBefore / 60} hr before`}
                        </Text>
                      </View>
                    )}
                  </View>
                  <TouchableOpacity onPress={() => deleteClass(item.id)} activeOpacity={0.6} style={styles.deleteBtn}>
                    <Ionicons name="close-circle" size={18} color={Colors.gray300} />
                  </TouchableOpacity>
                </View>
              );
            })
          )}
        </View>
      </ScrollView>

 
      <Modal visible={modalVisible} animationType="slide" transparent onRequestClose={() => setModalVisible(false)}>
        <View style={styles.modalOverlay}>
          <View style={styles.modalSheet}>
            <View style={styles.modalHandle} />
            <Text style={styles.modalTitle}>Add Schedules</Text>
            <Text style={styles.modalDate}>
              {selectedDate.toLocaleDateString('en-PH', { weekday: 'long', month: 'long', day: 'numeric', year: 'numeric' })}
            </Text>

            <Text style={styles.fieldLabel}>Title</Text>
            <TextInput
              style={styles.textInput}
              placeholder="e.g. Advanced Calculus"
              placeholderTextColor={Colors.gray400}
              value={schedSubject}
              onChangeText={setSchedSubject}
            />

            <View style={styles.inputSplitRow}>
              {/* Start Time */}
              <View style={{ flex: 1 }}>
                <Text style={styles.fieldLabel}>Start Time</Text>
                <TimePicker
                  value={schedStartTime}
                  onChange={setSchedStartTime}
                />
              </View>
              {/* End Time */}
              <View style={{ flex: 1 }}>
                <Text style={styles.fieldLabel}>End Time</Text>
                <TimePicker
                  value={schedEndTime}
                  onChange={setSchedEndTime}
                />
              </View>
            </View>

            <Text style={styles.fieldLabel}>Notify me before</Text>
            <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.notifyRow}>
              {NOTIFY_OPTIONS.map(opt => (
                <TouchableOpacity
                  key={String(opt.value)}
                  style={[styles.notifyChip, schedNotify === opt.value && styles.notifyChipActive]}
                  onPress={() => setSchedNotify(opt.value)}
                  activeOpacity={0.7}
                >
                  {opt.value != null && (
                    <Ionicons
                      name="notifications-outline"
                      size={12}
                      color={schedNotify === opt.value ? '#534AB7' : Colors.textTertiary}
                    />
                  )}
                  <Text style={[styles.notifyChipText, schedNotify === opt.value && styles.notifyChipTextActive]}>
                    {opt.label}
                  </Text>
                </TouchableOpacity>
              ))}
            </ScrollView>

            <View style={styles.modalBtns}>
              <TouchableOpacity style={styles.cancelBtn} onPress={() => setModalVisible(false)} activeOpacity={0.7}>
                <Text style={styles.cancelText}>Cancel</Text>
              </TouchableOpacity>
              <TouchableOpacity
                style={[styles.saveBtn, !schedSubject.trim() && { opacity: 0.4 }]}
                disabled={!schedSubject.trim()}
                onPress={saveClass} activeOpacity={0.8}
              >
                <Text style={styles.saveText}>Save</Text>
              </TouchableOpacity>
            </View>
          </View>
        </View>
      </Modal>
    </View>
  );
}

const styles = StyleSheet.create({
  container:  { flex: 1, backgroundColor: Colors.background },
  scroll:     { paddingBottom: 100 },

  // header
  header:   { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', paddingHorizontal: Spacing.lg, paddingTop: Platform.OS === 'ios' ? 60 : Spacing['3xl'], paddingBottom: Spacing.sm },
  title:    { fontFamily: Typography.bodyBold, fontSize: Typography['2xl'], color: Colors.textPrimary, letterSpacing: -0.6 },
  subtitle: { fontFamily: Typography.bodyFont, fontSize: Typography.xs, color: Colors.textTertiary, marginTop: 2 },
  addBtn:   { width: 38, height: 38, borderRadius: BorderRadius.md, backgroundColor: Colors.textPrimary, alignItems: 'center', justifyContent: 'center', ...Shadow.sm },

  // toggle
  viewToggle:          { flexDirection: 'row', marginHorizontal: Spacing.lg, marginBottom: Spacing.base, backgroundColor: Colors.gray100, borderRadius: BorderRadius.md, padding: 3 },
  toggleBtn:           { flex: 1, paddingVertical: 7, alignItems: 'center', borderRadius: BorderRadius.sm },
  toggleBtnActive:     { backgroundColor: Colors.white, ...Shadow.sm },
  toggleBtnText:       { fontFamily: Typography.bodyMedium, fontSize: Typography.sm, color: Colors.textTertiary },
  toggleBtnTextActive: { color: Colors.textPrimary },

  // calendar card
  calendarCard: { marginHorizontal: Spacing.lg, backgroundColor: Colors.white, borderRadius: BorderRadius.lg, borderWidth: 0.5, borderColor: Colors.border, padding: Spacing.base, marginBottom: Spacing.base, ...Shadow.sm },

  // nav row
  calNavRow:  { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', marginBottom: Spacing.base },
  navBtn:     { width: 32, height: 32, borderRadius: BorderRadius.sm, backgroundColor: Colors.gray100, alignItems: 'center', justifyContent: 'center' },
  calNavLabel:{ fontFamily: Typography.bodyMedium, fontSize: Typography.sm, color: Colors.textPrimary },

  // week view
  weekRow:           { flexDirection: 'row', justifyContent: 'space-between' },
  weekDayCell:       { flex: 1, alignItems: 'center', paddingVertical: 8, borderRadius: BorderRadius.md, gap: 4 },
  weekDayCellActive: { backgroundColor: Colors.textPrimary },
  weekDayName:       { fontFamily: Typography.bodyFont, fontSize: 10, color: Colors.textTertiary, textTransform: 'uppercase' },
  weekDayNameActive: { color: 'rgba(255,255,255,0.7)' },
  weekDayNum:        { fontFamily: Typography.bodySemiBold, fontSize: Typography.base, color: Colors.textPrimary },
  weekDayNumToday:   { color: '#534AB7' },
  weekDayNumActive:  { color: Colors.white },

  // month view
  monthDayHeaders: { flexDirection: 'row', marginBottom: 4 },
  monthDayHeader:  { flex: 1, textAlign: 'center', fontFamily: Typography.bodySemiBold, fontSize: 10, color: Colors.textTertiary, textTransform: 'uppercase', paddingVertical: 4 },
  monthGrid:       { flexDirection: 'row', flexWrap: 'wrap' },
  monthCell:       { width: '14.28%', aspectRatio: 1, alignItems: 'center', justifyContent: 'center', borderRadius: BorderRadius.sm },
  monthCellActive: { backgroundColor: Colors.textPrimary },
  monthCellNum:        { fontFamily: Typography.bodyFont, fontSize: Typography.sm, color: Colors.textPrimary },
  monthCellNumToday:   { fontFamily: Typography.bodyBold, color: '#534AB7' },
  monthCellNumActive:  { color: Colors.white },

  // shared dot
  dot:       { width: 4, height: 4, borderRadius: 2, backgroundColor: '#534AB7' },
  dotActive: { backgroundColor: 'rgba(255,255,255,0.8)' },

  // classes section
  classesSection:       { paddingHorizontal: Spacing.lg },
  classesSectionHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: Spacing.sm },
  sectionLabel:         { fontFamily: Typography.bodySemiBold, fontSize: 11, color: Colors.textTertiary, letterSpacing: 0.5 },
  classCount:           { fontFamily: Typography.bodyFont, fontSize: Typography.xs, color: Colors.textTertiary },

  classCard:    { flexDirection: 'row', alignItems: 'center', backgroundColor: Colors.white, borderRadius: BorderRadius.md, borderWidth: 0.5, borderColor: Colors.border, padding: Spacing.sm, marginBottom: Spacing.sm, gap: Spacing.sm, overflow: 'hidden', ...Shadow.sm },
  classAccent:  { position: 'absolute', left: 0, top: 0, bottom: 0, width: 3 },
  classIconBox: { width: 36, height: 36, borderRadius: BorderRadius.sm, alignItems: 'center', justifyContent: 'center', marginLeft: 6 },
  classInfo:    { flex: 1 },
  classSubject: { fontFamily: Typography.bodyMedium, fontSize: Typography.sm, color: Colors.textPrimary },
  classTime:    { fontFamily: Typography.bodyFont, fontSize: Typography.xs, color: Colors.textTertiary, marginTop: 1 },
  deleteBtn:    { padding: 4 },

  // empty
  empty:     { alignItems: 'center', paddingVertical: Spacing.xl, gap: 8 },
  emptyText: { fontFamily: Typography.bodyFont, fontSize: Typography.sm, color: Colors.textTertiary },
  emptyAdd:  { fontFamily: Typography.bodyMedium, fontSize: Typography.sm, color: '#534AB7' },

  // modal
  modalOverlay: { flex: 1, backgroundColor: 'rgba(0,0,0,0.3)', justifyContent: 'flex-end' },
  modalSheet:   { backgroundColor: Colors.white, borderTopLeftRadius: BorderRadius.xl, borderTopRightRadius: BorderRadius.xl, padding: Spacing.lg, paddingBottom: Spacing['4xl'] },
  modalHandle:  { width: 32, height: 4, borderRadius: 2, backgroundColor: Colors.gray200, alignSelf: 'center', marginBottom: Spacing.base },
  modalTitle:   { fontFamily: Typography.bodyBold, fontSize: Typography.xl, color: Colors.textPrimary, letterSpacing: -0.4 },
  modalDate:    { fontFamily: Typography.bodyFont, fontSize: Typography.sm, color: Colors.textTertiary, marginBottom: Spacing.base },
  fieldLabel:   { fontFamily: Typography.bodySemiBold, fontSize: Typography.xs, color: Colors.textSecondary, marginBottom: Spacing.xs, marginTop: Spacing.sm, textTransform: 'uppercase', letterSpacing: 0.5 },
  textInput:    { height: 48, backgroundColor: Colors.background, borderRadius: BorderRadius.sm, borderWidth: 1, borderColor: Colors.border, paddingHorizontal: Spacing.base, fontFamily: Typography.bodyFont, fontSize: Typography.base, color: Colors.textPrimary },
  inputSplitRow:{ flexDirection: 'row', gap: Spacing.base },
  modalBtns:    { flexDirection: 'row', gap: Spacing.sm, marginTop: Spacing.xl },
  cancelBtn:    { flex: 1, height: 48, borderRadius: BorderRadius.sm, borderWidth: 1, borderColor: Colors.border, alignItems: 'center', justifyContent: 'center' },
  cancelText:   { fontFamily: Typography.bodyMedium, fontSize: Typography.base, color: Colors.textSecondary },
  notifyBadge:     { flexDirection: 'row', alignItems: 'center', gap: 3, marginTop: 3, alignSelf: 'flex-start' },
  notifyBadgeText: { fontFamily: Typography.bodyFont, fontSize: 10, color: '#534AB7' },
  notifyRow:       { gap: Spacing.xs, paddingVertical: 4 },
  notifyChip:      { flexDirection: 'row', alignItems: 'center', gap: 4, paddingHorizontal: 12, paddingVertical: 7, borderRadius: 999, backgroundColor: Colors.gray100, borderWidth: 0.5, borderColor: 'transparent' },
  notifyChipActive:     { backgroundColor: '#EEEDFE', borderColor: '#534AB7' },
  notifyChipText:       { fontFamily: Typography.bodyMedium, fontSize: Typography.xs, color: Colors.textTertiary },
  notifyChipTextActive: { color: '#534AB7' },
  saveBtn:      { flex: 2, height: 48, borderRadius: BorderRadius.sm, backgroundColor: Colors.textPrimary, alignItems: 'center', justifyContent: 'center' },
  saveText:     { fontFamily: Typography.bodyMedium, fontSize: Typography.base, color: Colors.textInverse },
});