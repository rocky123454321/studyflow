import React, { useState, useEffect, useRef, useCallback } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  StatusBar,
  ScrollView,
  Modal,
  TextInput,
  Vibration,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { router } from 'expo-router';
import { Colors, Typography, Spacing, BorderRadius, Shadow } from '../styles/theme';

// ── Types ──────────────────────────────────────────────
type Mode = 'focus' | 'short' | 'long';

type SessionLog = {
  id: string;
  mode: Mode;
  duration: number; // minutes
  completedAt: string;
};

type Settings = {
  focus: number;
  short: number;
  long: number;
  longAfter: number; // sessions before long break
};

// ── Constants ─────────────────────────────────────────
const MODE_LABELS: Record<Mode, string> = {
  focus: 'Focus',
  short: 'Short Break',
  long: 'Long Break',
};

const MODE_COLORS: Record<Mode, { accent: string; soft: string }> = {
  focus: { accent: '#534AB7', soft: '#EEEDFE' },
  short: { accent: '#0F6E56', soft: '#E1F5EE' },
  long:  { accent: '#185FA5', soft: '#E6F1FB' },
};

const DEFAULT_SETTINGS: Settings = {
  focus: 25,
  short: 5,
  long: 15,
  longAfter: 4,
};

function pad(n: number) {
  return String(n).padStart(2, '0');
}

function formatTime(seconds: number) {
  const m = Math.floor(seconds / 60);
  const s = seconds % 60;
  return `${pad(m)}:${pad(s)}`;
}

function formatLogTime(dateStr: string) {
  return dateStr;
}

// ── Component ─────────────────────────────────────────
export default function Pomodoro() {
  const [settings, setSettings] = useState<Settings>(DEFAULT_SETTINGS);
  const [mode, setMode] = useState<Mode>('focus');
  const [secondsLeft, setSecondsLeft] = useState(DEFAULT_SETTINGS.focus * 60);
  const [running, setRunning] = useState(false);
  const [sessionCount, setSessionCount] = useState(0); // completed focus sessions
  const [log, setLog] = useState<SessionLog[]>([]);
  const [settingsVisible, setSettingsVisible] = useState(false);
  const [draftSettings, setDraftSettings] = useState<Settings>(DEFAULT_SETTINGS);

  const intervalRef = useRef<ReturnType<typeof setInterval> | null>(null);
  const totalSeconds = settings[mode] * 60;
  const progress = 1 - secondsLeft / totalSeconds;
  const { accent, soft } = MODE_COLORS[mode];

  // ── Timer logic ──────────────────────────────────────
  const stopTimer = useCallback(() => {
    if (intervalRef.current) clearInterval(intervalRef.current);
    intervalRef.current = null;
    setRunning(false);
  }, []);

  const completeSession = useCallback(() => {
    stopTimer();
    Vibration.vibrate([0, 300, 100, 300]);

    const now = new Date();
    const timeStr = now.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
    const dateStr = `Today, ${timeStr}`;

    setLog((prev) => [
      { id: Date.now().toString(), mode, duration: settings[mode], completedAt: dateStr },
      ...prev,
    ]);

    if (mode === 'focus') {
      const next = sessionCount + 1;
      setSessionCount(next);
      // auto-suggest break
      if (next % settings.longAfter === 0) {
        switchMode('long', settings);
      } else {
        switchMode('short', settings);
      }
    } else {
      switchMode('focus', settings);
    }
  }, [mode, sessionCount, settings, stopTimer]);

  useEffect(() => {
    if (running) {
      intervalRef.current = setInterval(() => {
        setSecondsLeft((prev) => {
          if (prev <= 1) {
            completeSession();
            return 0;
          }
          return prev - 1;
        });
      }, 1000);
    }
    return () => { if (intervalRef.current) clearInterval(intervalRef.current); };
  }, [running, completeSession]);

  // ── Mode switching ───────────────────────────────────
  function switchMode(newMode: Mode, s: Settings = settings) {
    stopTimer();
    setMode(newMode);
    setSecondsLeft(s[newMode] * 60);
  }

  function toggleTimer() {
    setRunning((r) => !r);
  }

  function resetTimer() {
    stopTimer();
    setSecondsLeft(settings[mode] * 60);
  }

  // ── Settings ─────────────────────────────────────────
  function openSettings() {
    setDraftSettings({ ...settings });
    setSettingsVisible(true);
  }

  function saveSettings() {
    setSettings(draftSettings);
    stopTimer();
    setSecondsLeft(draftSettings[mode] * 60);
    setSettingsVisible(false);
  }

  // ── Ring SVG progress ────────────────────────────────
  const SIZE = 220;
  const STROKE = 8;
  const R = (SIZE - STROKE) / 2;
  const CIRC = 2 * Math.PI * R;
  const dash = CIRC * progress;
  const gap = CIRC - dash;

  // ── Log helpers ──────────────────────────────────────
  const focusSessions = log.filter((l) => l.mode === 'focus').length;
  const totalFocusMin = log.filter((l) => l.mode === 'focus').reduce((a, b) => a + b.duration, 0);

  return (
    <View style={styles.container}>
      <StatusBar barStyle="dark-content" backgroundColor={Colors.background} />

      {/* HEADER */}
      <View style={styles.header}>
        <TouchableOpacity onPress={() => router.back()} style={styles.backBtn} activeOpacity={0.7}>
          <Ionicons name="arrow-back" size={20} color={Colors.textPrimary} />
        </TouchableOpacity>
        <Text style={styles.headerTitle}>Pomodoro</Text>
        <TouchableOpacity style={styles.settingsBtn} onPress={openSettings} activeOpacity={0.7}>
          <Ionicons name="settings-outline" size={20} color={Colors.textPrimary} />
        </TouchableOpacity>
      </View>

      <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={styles.scroll}>

        {/* MODE TABS */}
        <View style={styles.modeTabs}>
          {(['focus', 'short', 'long'] as Mode[]).map((m) => (
            <TouchableOpacity
              key={m}
              style={[styles.modeTab, mode === m && { backgroundColor: MODE_COLORS[m].soft, borderColor: MODE_COLORS[m].accent }]}
              onPress={() => switchMode(m)}
              activeOpacity={0.7}
            >
              <Text style={[styles.modeTabText, mode === m && { color: MODE_COLORS[m].accent }]}>
                {MODE_LABELS[m]}
              </Text>
            </TouchableOpacity>
          ))}
        </View>

        {/* TIMER RING */}
        <View style={styles.ringWrap}>
          {/* SVG ring via border trick */}
          <View style={[styles.ringOuter, { borderColor: soft }]}>
            <View style={[styles.ringInner, { borderColor: accent, borderWidth: STROKE }]}>
              {/* progress arc overlay using absolute positioned arc — pure RN approach */}
            </View>
            {/* Center content */}
            <View style={styles.ringCenter}>
              <Text style={[styles.timerText, { color: accent }]}>{formatTime(secondsLeft)}</Text>
              <Text style={styles.modeLabel}>{MODE_LABELS[mode]}</Text>
              <View style={styles.sessionDots}>
                {Array.from({ length: settings.longAfter }).map((_, i) => (
                  <View
                    key={i}
                    style={[
                      styles.dot,
                      { backgroundColor: i < (sessionCount % settings.longAfter) ? accent : soft },
                    ]}
                  />
                ))}
              </View>
            </View>
          </View>
        </View>

        {/* CONTROLS */}
        <View style={styles.controls}>
          <TouchableOpacity style={styles.controlSecondary} onPress={resetTimer} activeOpacity={0.7}>
            <Ionicons name="refresh" size={20} color={Colors.textTertiary} />
          </TouchableOpacity>
          <TouchableOpacity
            style={[styles.playBtn, { backgroundColor: accent }]}
            onPress={toggleTimer}
            activeOpacity={0.85}
          >
            <Ionicons name={running ? 'pause' : 'play'} size={28} color="#fff" />
          </TouchableOpacity>
          <TouchableOpacity style={styles.controlSecondary} onPress={() => switchMode(mode === 'focus' ? 'short' : 'focus')} activeOpacity={0.7}>
            <Ionicons name="play-skip-forward" size={20} color={Colors.textTertiary} />
          </TouchableOpacity>
        </View>

        {/* TODAY'S SUMMARY */}
        <View style={styles.section}>
          <Text style={styles.sectionLabel}>TODAY'S SUMMARY</Text>
          <View style={styles.summaryRow}>
            <View style={styles.summaryCard}>
              <Text style={styles.summaryValue}>{focusSessions}</Text>
              <Text style={styles.summaryLabel}>Sessions</Text>
            </View>
            <View style={styles.summaryCard}>
              <Text style={styles.summaryValue}>{totalFocusMin}m</Text>
              <Text style={styles.summaryLabel}>Focus time</Text>
            </View>
            <View style={styles.summaryCard}>
              <Text style={styles.summaryValue}>{sessionCount % settings.longAfter}/{settings.longAfter}</Text>
              <Text style={styles.summaryLabel}>Until long break</Text>
            </View>
          </View>
        </View>

        {/* SESSION LOG */}
        <View style={styles.section}>
          <Text style={styles.sectionLabel}>SESSION LOG</Text>
          {log.length === 0 ? (
            <View style={styles.emptyLog}>
              <Text style={styles.emptyLogText}>No sessions yet — start the timer!</Text>
            </View>
          ) : (
            log.map((entry) => {
              const c = MODE_COLORS[entry.mode];
              return (
                <View key={entry.id} style={styles.logItem}>
                  <View style={[styles.logDot, { backgroundColor: c.accent }]} />
                  <View style={{ flex: 1 }}>
                    <Text style={styles.logMode}>{MODE_LABELS[entry.mode]}</Text>
                    <Text style={styles.logTime}>{entry.completedAt}</Text>
                  </View>
                  <Text style={styles.logDuration}>{entry.duration} min</Text>
                </View>
              );
            })
          )}
        </View>

      </ScrollView>

      {/* SETTINGS MODAL */}
      <Modal visible={settingsVisible} animationType="slide" presentationStyle="pageSheet">
        <View style={styles.modal}>
          <View style={styles.modalHeader}>
            <TouchableOpacity onPress={() => setSettingsVisible(false)} activeOpacity={0.7}>
              <Text style={styles.modalCancel}>Cancel</Text>
            </TouchableOpacity>
            <Text style={styles.modalTitle}>Timer Settings</Text>
            <TouchableOpacity onPress={saveSettings} activeOpacity={0.7}>
              <Text style={styles.modalSave}>Save</Text>
            </TouchableOpacity>
          </View>

          <ScrollView style={styles.modalScroll}>
            {([
              { key: 'focus', label: 'Focus duration', sub: 'minutes' },
              { key: 'short', label: 'Short break', sub: 'minutes' },
              { key: 'long',  label: 'Long break',  sub: 'minutes' },
              { key: 'longAfter', label: 'Long break after', sub: 'focus sessions' },
            ] as { key: keyof Settings; label: string; sub: string }[]).map((row) => (
              <View key={row.key} style={styles.settingRow}>
                <View style={{ flex: 1 }}>
                  <Text style={styles.settingLabel}>{row.label}</Text>
                  <Text style={styles.settingSub}>{row.sub}</Text>
                </View>
                <View style={styles.settingCounter}>
                  <TouchableOpacity
                    style={styles.counterBtn}
                    onPress={() => setDraftSettings((p) => ({ ...p, [row.key]: Math.max(1, p[row.key] - 1) }))}
                    activeOpacity={0.7}
                  >
                    <Ionicons name="remove" size={16} color={Colors.textPrimary} />
                  </TouchableOpacity>
                  <Text style={styles.counterValue}>{draftSettings[row.key]}</Text>
                  <TouchableOpacity
                    style={styles.counterBtn}
                    onPress={() => setDraftSettings((p) => ({ ...p, [row.key]: p[row.key] + 1 }))}
                    activeOpacity={0.7}
                  >
                    <Ionicons name="add" size={16} color={Colors.textPrimary} />
                  </TouchableOpacity>
                </View>
              </View>
            ))}
          </ScrollView>
        </View>
      </Modal>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: Colors.background },
  scroll: { paddingBottom: Spacing['5xl'] },

  // header
  header: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', paddingHorizontal: Spacing.base, paddingTop: Spacing['2xl'], paddingBottom: Spacing.base },
  backBtn: { width: 36, height: 36, borderRadius: BorderRadius.md, backgroundColor: Colors.gray100, alignItems: 'center', justifyContent: 'center' },
  headerTitle: { fontFamily: Typography.displayFont, fontSize: Typography['2xl'], color: Colors.textPrimary, letterSpacing: -0.3 },
  settingsBtn: { width: 36, height: 36, borderRadius: BorderRadius.md, backgroundColor: Colors.gray100, alignItems: 'center', justifyContent: 'center' },

  // mode tabs
  modeTabs: { flexDirection: 'row', gap: Spacing.xs, paddingHorizontal: Spacing.base, marginBottom: Spacing.lg },
  modeTab: { flex: 1, paddingVertical: 8, borderRadius: BorderRadius.md, alignItems: 'center', backgroundColor: Colors.gray100, borderWidth: 0.5, borderColor: 'transparent' },
  modeTabText: { fontFamily: Typography.bodyMedium, fontSize: Typography.xs, color: Colors.textTertiary },

  // ring
  ringWrap: { alignItems: 'center', marginVertical: Spacing.lg },
  ringOuter: { width: 220, height: 220, borderRadius: 110, borderWidth: 8, alignItems: 'center', justifyContent: 'center' },
  ringInner: { position: 'absolute', width: 220, height: 220, borderRadius: 110 },
  ringCenter: { alignItems: 'center', gap: 4 },
  timerText: { fontFamily: Typography.displayFont, fontSize: 52, letterSpacing: -2 },
  modeLabel: { fontFamily: Typography.bodyFont, fontSize: Typography.sm, color: Colors.textTertiary },
  sessionDots: { flexDirection: 'row', gap: 6, marginTop: 4 },
  dot: { width: 8, height: 8, borderRadius: 4 },

  // controls
  controls: { flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: Spacing.lg, marginBottom: Spacing.lg },
  playBtn: { width: 68, height: 68, borderRadius: 34, alignItems: 'center', justifyContent: 'center', ...Shadow.sm },
  controlSecondary: { width: 44, height: 44, borderRadius: 22, backgroundColor: Colors.gray100, alignItems: 'center', justifyContent: 'center' },

  // summary
  section: { paddingHorizontal: Spacing.base, marginBottom: Spacing.base },
  sectionLabel: { fontFamily: Typography.bodySemiBold, fontSize: 11, color: Colors.textTertiary, letterSpacing: 0.5, marginBottom: Spacing.sm },
  summaryRow: { flexDirection: 'row', gap: Spacing.sm },
  summaryCard: { flex: 1, backgroundColor: Colors.gray100, borderRadius: BorderRadius.md, padding: Spacing.base, alignItems: 'center' },
  summaryValue: { fontFamily: Typography.bodyBold, fontSize: Typography.xl, color: Colors.textPrimary },
  summaryLabel: { fontFamily: Typography.bodyFont, fontSize: Typography.xs, color: Colors.textTertiary, marginTop: 2, textAlign: 'center' },

  // log
  emptyLog: { paddingVertical: Spacing.base },
  emptyLogText: { fontFamily: Typography.bodyFont, fontSize: Typography.sm, color: Colors.textTertiary },
  logItem: { flexDirection: 'row', alignItems: 'center', gap: Spacing.sm, paddingVertical: 12, borderBottomWidth: 0.5, borderBottomColor: Colors.border },
  logDot: { width: 10, height: 10, borderRadius: 5 },
  logMode: { fontFamily: Typography.bodyMedium, fontSize: Typography.sm, color: Colors.textPrimary },
  logTime: { fontFamily: Typography.bodyFont, fontSize: Typography.xs, color: Colors.textTertiary, marginTop: 1 },
  logDuration: { fontFamily: Typography.bodyMedium, fontSize: Typography.sm, color: Colors.textTertiary },

  // modal
  modal: { flex: 1, backgroundColor: Colors.background },
  modalHeader: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', paddingHorizontal: Spacing.base, paddingTop: Spacing.lg, paddingBottom: Spacing.base, borderBottomWidth: 0.5, borderBottomColor: Colors.border },
  modalCancel: { fontFamily: Typography.bodyFont, fontSize: Typography.sm, color: Colors.textTertiary },
  modalTitle: { fontFamily: Typography.bodyMedium, fontSize: Typography.base, color: Colors.textPrimary },
  modalSave: { fontFamily: Typography.bodyMedium, fontSize: Typography.sm, color: '#534AB7' },
  modalScroll: { flex: 1, paddingHorizontal: Spacing.base },
  settingRow: { flexDirection: 'row', alignItems: 'center', paddingVertical: 16, borderBottomWidth: 0.5, borderBottomColor: Colors.border },
  settingLabel: { fontFamily: Typography.bodyMedium, fontSize: Typography.sm, color: Colors.textPrimary },
  settingSub: { fontFamily: Typography.bodyFont, fontSize: Typography.xs, color: Colors.textTertiary, marginTop: 2 },
  settingCounter: { flexDirection: 'row', alignItems: 'center', gap: Spacing.sm },
  counterBtn: { width: 32, height: 32, borderRadius: BorderRadius.sm, backgroundColor: Colors.gray100, alignItems: 'center', justifyContent: 'center' },
  counterValue: { fontFamily: Typography.bodyBold, fontSize: Typography.base, color: Colors.textPrimary, minWidth: 28, textAlign: 'center' },
});