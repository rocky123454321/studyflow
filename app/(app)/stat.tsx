import React, { useState } from 'react';
import {
  View,
  Text,
  ScrollView,
  StyleSheet,
  Dimensions,
  TouchableOpacity,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { Colors, Typography, Spacing, BorderRadius, Shadow } from '../../src/styles/theme';

const { width } = Dimensions.get('window');

const DAYS = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'];

type DayStat = {
  pomodoroMinutes: number;
  tasksCompleted: number;
};

type Tab = 'pomodoro' | 'tasks';

const MOCK_WEEK: DayStat[] = [
  { pomodoroMinutes: 50,  tasksCompleted: 3 },
  { pomodoroMinutes: 75,  tasksCompleted: 5 },
  { pomodoroMinutes: 25,  tasksCompleted: 2 },
  { pomodoroMinutes: 100, tasksCompleted: 7 },
  { pomodoroMinutes: 60,  tasksCompleted: 4 },
  { pomodoroMinutes: 30,  tasksCompleted: 1 },
  { pomodoroMinutes: 80,  tasksCompleted: 6 },
];

export default function StatsScreen() {
  const [activeTab, setActiveTab] = useState<Tab>('pomodoro');
  const weekStats = MOCK_WEEK;

  const todayIndex = new Date().getDay() === 0 ? 6 : new Date().getDay() - 1;
  const today = weekStats[todayIndex];

  const totalMinutes = weekStats.reduce((s, d) => s + d.pomodoroMinutes, 0);
  const totalTasks   = weekStats.reduce((s, d) => s + d.tasksCompleted, 0);
  const avgMinutes   = Math.round(totalMinutes / 7);

  const maxPomodoro  = Math.max(...weekStats.map((d) => d.pomodoroMinutes), 1);
  const maxTasks     = Math.max(...weekStats.map((d) => d.tasksCompleted), 1);

  const BAR_MAX_HEIGHT = 100;

  const getBarHeight = (val: number, max: number) =>
    Math.max((val / max) * BAR_MAX_HEIGHT, 4);

  const formatMinutes = (mins: number) => {
    const h = Math.floor(mins / 60);
    const m = mins % 60;
    if (h === 0) return `${m}m`;
    return m === 0 ? `${h}h` : `${h}h ${m}m`;
  };

  const getStreak = () => {
    let streak = 0;
    for (let i = todayIndex; i >= 0; i--) {
      if (weekStats[i].pomodoroMinutes > 0) streak++;
      else break;
    }
    return streak;
  };

  const bestDayIndex = weekStats.reduce(
    (best, d, i) => (d.pomodoroMinutes > weekStats[best].pomodoroMinutes ? i : best), 0
  );

  return (
    <SafeAreaView style={styles.container} edges={['top']}>
      <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={{ paddingBottom: 40 }}>

        {/* Header */}
        <View style={styles.header}>
          <Text style={styles.headerTitle}>Stats</Text>
          <Text style={styles.headerSub}>This week's progress</Text>
        </View>

        {/* Summary Cards */}
        <View style={styles.cardRow}>
          <View style={styles.summaryCard}>
            <Ionicons name="time-outline" size={18} color={Colors.primary} />
            <Text style={styles.summaryValue}>{formatMinutes(totalMinutes)}</Text>
            <Text style={styles.summaryLabel}>Total focus</Text>
          </View>
          <View style={styles.summaryCard}>
            <Ionicons name="checkmark-circle-outline" size={18} color={Colors.primary} />
            <Text style={styles.summaryValue}>{totalTasks}</Text>
            <Text style={styles.summaryLabel}>Tasks done</Text>
          </View>
          <View style={styles.summaryCard}>
            <Ionicons name="flame-outline" size={18} color={Colors.primary} />
            <Text style={styles.summaryValue}>{getStreak()}d</Text>
            <Text style={styles.summaryLabel}>Streak</Text>
          </View>
        </View>

        {/* Today Card */}
        <View style={styles.todayCard}>
          <View style={styles.todayLeft}>
            <Text style={styles.todayLabel}>TODAY</Text>
            <Text style={styles.todayValue}>{formatMinutes(today.pomodoroMinutes)}</Text>
            <Text style={styles.todaySub}>
              {Math.floor(today.pomodoroMinutes / 25)} sessions · {today.tasksCompleted} tasks
            </Text>
          </View>
          <View style={styles.progressRing}>
            <Text style={styles.progressPercent}>
              {Math.min(Math.round((today.pomodoroMinutes / 120) * 100), 100)}%
            </Text>
            <Text style={styles.progressGoal}>of 2h goal</Text>
          </View>
        </View>

        {/* Chart Card */}
        <View style={styles.chartCard}>
          {/* Toggle */}
          <View style={styles.toggleRow}>
            {(['pomodoro', 'tasks'] as Tab[]).map((t) => (
              <TouchableOpacity
                key={t}
                style={[styles.toggleBtn, activeTab === t && styles.toggleBtnActive]}
                onPress={() => setActiveTab(t)}
              >
                <Text style={[styles.toggleText, activeTab === t && styles.toggleTextActive]}>
                  {t === 'pomodoro' ? 'Focus time' : 'Tasks'}
                </Text>
              </TouchableOpacity>
            ))}
          </View>

          {/* Bars */}
          <View style={styles.barsRow}>
            {weekStats.map((day, i) => {
              const val = activeTab === 'pomodoro' ? day.pomodoroMinutes : day.tasksCompleted;
              const max = activeTab === 'pomodoro' ? maxPomodoro : maxTasks;
              const h   = getBarHeight(val, max);
              const isToday = i === todayIndex;
              return (
                <View key={i} style={styles.barCol}>
                  <Text style={styles.barValue}>
                    {activeTab === 'pomodoro' ? formatMinutes(val) : val}
                  </Text>
                  <View style={styles.barTrack}>
                    <View style={[styles.bar, { height: h }, isToday && styles.barActive]} />
                  </View>
                  <Text style={[styles.barDay, isToday && styles.barDayActive]}>
                    {DAYS[i]}
                  </Text>
                </View>
              );
            })}
          </View>

          <View style={styles.chartFooter}>
            <Text style={styles.chartFooterText}>
              Weekly avg:{' '}
              <Text style={styles.chartFooterBold}>
                {activeTab === 'pomodoro'
                  ? formatMinutes(avgMinutes)
                  : `${Math.round(totalTasks / 7)} tasks`}
              </Text>
            </Text>
          </View>
        </View>

        {/* Breakdown */}
        <View style={styles.sectionCard}>
          <Text style={styles.sectionTitle}>Weekly breakdown</Text>
          {weekStats.map((day, i) => (
            <View key={i} style={[styles.breakRow, i === weekStats.length - 1 && { borderBottomWidth: 0 }]}>
              <Text style={[styles.breakDay, i === todayIndex && styles.breakDayActive]}>
                {DAYS[i]}{i === todayIndex ? '  (today)' : ''}
              </Text>
              <View style={styles.breakBadges}>
                <View style={styles.badge}>
                  <Ionicons name="time-outline" size={11} color={Colors.primary} />
                  <Text style={styles.badgeText}>{formatMinutes(day.pomodoroMinutes)}</Text>
                </View>
                <View style={styles.badge}>
                  <Ionicons name="checkmark-outline" size={11} color={Colors.primary} />
                  <Text style={styles.badgeText}>{day.tasksCompleted}</Text>
                </View>
              </View>
            </View>
          ))}
        </View>

        {/* Best Day */}
        <View style={styles.bestCard}>
          <View style={styles.bestIcon}>
            <Ionicons name="trophy-outline" size={18} color={Colors.primary} />
          </View>
          <View>
            <Text style={styles.bestTitle}>Best day this week</Text>
            <Text style={styles.bestSub}>
              {DAYS[bestDayIndex]} — {formatMinutes(weekStats[bestDayIndex].pomodoroMinutes)} of focus
            </Text>
          </View>
        </View>

      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: Colors.background,
  },
  header: {
    paddingHorizontal: Spacing.base,
    paddingTop: Spacing.base,
    paddingBottom: Spacing.sm,
  },
  headerTitle: {
    fontFamily: Typography.displayFont,
    fontSize: Typography['3xl'],
    color: Colors.textPrimary,
  },
  headerSub: {
    fontFamily: Typography.bodyFont,
    fontSize: Typography.xs,
    color: Colors.textTertiary,
    marginTop: 2,
  },

  // Summary Cards
  cardRow: {
    flexDirection: 'row',
    paddingHorizontal: Spacing.base,
    gap: Spacing.sm,
    marginBottom: Spacing.sm,
  },
  summaryCard: {
    flex: 1,
    backgroundColor: Colors.surface,
    borderRadius: BorderRadius.lg,
    borderWidth: 0.5,
    borderColor: Colors.border,
    padding: Spacing.sm,
    alignItems: 'center',
    gap: 4,
    ...Shadow.sm,
  },
  summaryValue: {
    fontFamily: Typography.bodySemiBold,
    fontSize: Typography.md,
    color: Colors.textPrimary,
  },
  summaryLabel: {
    fontFamily: Typography.bodyFont,
    fontSize: 10,
    color: Colors.textTertiary,
  },

  // Today
  todayCard: {
    marginHorizontal: Spacing.base,
    marginBottom: Spacing.sm,
    backgroundColor: Colors.primarySoft,
    borderRadius: BorderRadius.lg,
    padding: Spacing.base,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  todayLeft: { gap: 4 },
  todayLabel: {
    fontFamily: Typography.bodySemiBold,
    fontSize: 10,
    color: Colors.primary,
    letterSpacing: 1,
  },
  todayValue: {
    fontFamily: Typography.displayFont,
    fontSize: Typography['2xl'],
    color: Colors.textPrimary,
  },
  todaySub: {
    fontFamily: Typography.bodyFont,
    fontSize: Typography.xs,
    color: Colors.textSecondary,
  },
  progressRing: {
    width: 68,
    height: 68,
    borderRadius: 34,
    borderWidth: 2.5,
    borderColor: Colors.primary,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: Colors.surface,
  },
  progressPercent: {
    fontFamily: Typography.bodySemiBold,
    fontSize: Typography.sm,
    color: Colors.primary,
  },
  progressGoal: {
    fontFamily: Typography.bodyFont,
    fontSize: 9,
    color: Colors.textTertiary,
  },

  // Chart
  chartCard: {
    marginHorizontal: Spacing.base,
    marginBottom: Spacing.sm,
    backgroundColor: Colors.surface,
    borderRadius: BorderRadius.lg,
    borderWidth: 0.5,
    borderColor: Colors.border,
    padding: Spacing.base,
    ...Shadow.sm,
  },
  toggleRow: {
    flexDirection: 'row',
    backgroundColor: Colors.background,
    borderRadius: BorderRadius.md,
    padding: 3,
    marginBottom: Spacing.base,
  },
  toggleBtn: {
    flex: 1,
    paddingVertical: 6,
    borderRadius: BorderRadius.sm,
    alignItems: 'center',
  },
  toggleBtnActive: {
    backgroundColor: Colors.surface,
    borderWidth: 0.5,
    borderColor: Colors.border,
  },
  toggleText: {
    fontFamily: Typography.bodyFont,
    fontSize: Typography.xs,
    color: Colors.textTertiary,
  },
  toggleTextActive: {
    fontFamily: Typography.bodyMedium,
    color: Colors.textPrimary,
  },
  barsRow: {
    flexDirection: 'row',
    alignItems: 'flex-end',
    justifyContent: 'space-between',
    marginBottom: Spacing.sm,
  },
  barCol: {
    flex: 1,
    alignItems: 'center',
    gap: 4,
  },
  barValue: {
    fontFamily: Typography.bodyFont,
    fontSize: 8,
    color: Colors.textTertiary,
  },
  barTrack: {
    width: 18,
    height: 100,
    backgroundColor: Colors.gray100,
    borderRadius: 4,
    justifyContent: 'flex-end',
    overflow: 'hidden',
  },
  bar: {
    width: '100%',
    backgroundColor: Colors.primarySoft,
    borderRadius: 4,
  },
  barActive: {
    backgroundColor: Colors.primary,
  },
  barDay: {
    fontFamily: Typography.bodyFont,
    fontSize: 10,
    color: Colors.textTertiary,
  },
  barDayActive: {
    fontFamily: Typography.bodyMedium,
    color: Colors.primary,
  },
  chartFooter: {
    borderTopWidth: 0.5,
    borderTopColor: Colors.border,
    paddingTop: Spacing.sm,
  },
  chartFooterText: {
    fontFamily: Typography.bodyFont,
    fontSize: Typography.xs,
    color: Colors.textTertiary,
  },
  chartFooterBold: {
    fontFamily: Typography.bodyMedium,
    color: Colors.textPrimary,
  },

  // Breakdown
  sectionCard: {
    marginHorizontal: Spacing.base,
    marginBottom: Spacing.sm,
    backgroundColor: Colors.surface,
    borderRadius: BorderRadius.lg,
    borderWidth: 0.5,
    borderColor: Colors.border,
    padding: Spacing.base,
    ...Shadow.sm,
  },
  sectionTitle: {
    fontFamily: Typography.bodyMedium,
    fontSize: Typography.sm,
    color: Colors.textPrimary,
    marginBottom: Spacing.sm,
  },
  breakRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingVertical: Spacing.sm,
    borderBottomWidth: 0.5,
    borderBottomColor: Colors.border,
  },
  breakDay: {
    fontFamily: Typography.bodyFont,
    fontSize: Typography.sm,
    color: Colors.textSecondary,
  },
  breakDayActive: {
    fontFamily: Typography.bodyMedium,
    color: Colors.primary,
  },
  breakBadges: {
    flexDirection: 'row',
    gap: Spacing.xs,
  },
  badge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 3,
    backgroundColor: Colors.primarySoft,
    borderRadius: BorderRadius.sm,
    paddingHorizontal: 6,
    paddingVertical: 3,
  },
  badgeText: {
    fontFamily: Typography.bodyFont,
    fontSize: 11,
    color: Colors.primary,
  },

  // Best Day
  bestCard: {
    marginHorizontal: Spacing.base,
    backgroundColor: Colors.surface,
    borderRadius: BorderRadius.lg,
    borderWidth: 0.5,
    borderColor: Colors.border,
    padding: Spacing.base,
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.sm,
    ...Shadow.sm,
  },
  bestIcon: {
    width: 36,
    height: 36,
    borderRadius: BorderRadius.md,
    backgroundColor: Colors.primarySoft,
    alignItems: 'center',
    justifyContent: 'center',
  },
  bestTitle: {
    fontFamily: Typography.bodyMedium,
    fontSize: Typography.sm,
    color: Colors.textPrimary,
  },
  bestSub: {
    fontFamily: Typography.bodyFont,
    fontSize: Typography.xs,
    color: Colors.textSecondary,
    marginTop: 2,
  },
});