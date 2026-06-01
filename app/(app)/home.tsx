import React from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  StatusBar,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { router } from 'expo-router';
import { Colors, Typography, Spacing, BorderRadius, Shadow } from '../../src/styles/theme';

const features = [
  { name: 'Pomodoro',     sub: '25 min focus',     icon: 'timer-outline',           bg: '#EEEDFE', color: '#534AB7', route: '/(app)/pomodoro' },
  { name: 'Scheduler',   sub: '3 sessions today',  icon: 'calendar-outline',        bg: '#E6F1FB', color: '#185FA5', route: '/(app)/scheduler' },
  { name: 'Quiz',        sub: '48 cards due',      icon: 'layers-outline',          bg: '#E1F5EE', color: '#0F6E56', route: '/(app)/flashcards' },
  { name: 'Notebook',    sub: '6 notes',           icon: 'book-outline',            bg: '#FAEEDA', color: '#854F0B', route: '/(app)/notebook' },
  { name: 'Todo list',   sub: '8 remaining',       icon: 'checkmark-done-outline',  bg: '#FAECE7', color: '#993C1D', route: '/(app)/todo' },
   { name: 'File import', sub: 'PDF & docs',       icon: 'document-attach-outline', bg: '#EEEDFE', color: '#534AB7', route: '/(app)/files' },
  { name: 'Docs Editor', sub: 'Full featured',     icon: 'document-text-outline',   bg: '#E1F5EE', color: '#0F6E56', route: '/(app)/docs' },
  { name: 'Study stats', sub: 'Weekly report',     icon: 'bar-chart-outline',       bg: '#EAF3DE', color: '#3B6D11', route: '/(app)/stats' },
  { name: 'Habits',      sub: '4 of 5 done',       icon: 'heart-outline',           bg: '#FBEAF0', color: '#993556', route: '/(app)/habits' },
  { name: 'Progress',    sub: '72% this week',     icon: 'trending-up-outline',     bg: '#E6F1FB', color: '#185FA5', route: '/(app)/progress' },
  { name: 'Calculator',  sub: 'Scientific',        icon: 'calculator-outline',      bg: '#F1EFE8', color: '#5F5E5A', route: '/(app)/calculator' },
  
];

export default function HomeScreen() {
  return (
    <View style={styles.container}>
      <StatusBar barStyle="dark-content" backgroundColor={Colors.background} />
      <ScrollView
        showsVerticalScrollIndicator={false}
        contentContainerStyle={styles.scroll}
      >

        {/* ── HEADER ── */}
        <View style={styles.header}>
          <View style={styles.headerLeft}>
            <Text style={styles.greeting}>Good morning</Text>
            <Text style={styles.title}>Ready to study?</Text>
          </View>
          <TouchableOpacity
            onPress={() => router.push('/(app)/profile' as any)}
            activeOpacity={0.75}
          >
            <View style={styles.avatar}>
              <Text style={styles.avatarText}>JD</Text>
            </View>
          </TouchableOpacity>
        </View>

        {/* ── STREAK ── */}
        <View style={styles.streakRow}>
          <Ionicons name="flame-outline" size={13} color={Colors.primaryDark} />
          <Text style={styles.streakText}>7-day streak — keep it going!</Text>
        </View>

        {/* ── STATS ── */}
        <View style={styles.statsRow}>
          <View style={styles.statCard}>
            <Text style={styles.statValue}>2h 14m</Text>
            <Text style={styles.statLabel}>Study time</Text>
          </View>
          <View style={styles.statDivider} />
          <View style={styles.statCard}>
            <Text style={styles.statValue}>12 / 20</Text>
            <Text style={styles.statLabel}>Tasks done</Text>
          </View>
        </View>

        {/* ── TOOLS ── */}
        <View style={styles.section}>
          <Text style={styles.sectionLabel}>TOOLS</Text>
          <View style={styles.grid}>
            {features.map((item) => (
              <TouchableOpacity
                key={item.name}
                style={styles.card}
                activeOpacity={0.7}
                onPress={() => router.push(item.route as any)}
              >
                <View style={[styles.iconBox, { backgroundColor: item.bg }]}>
                  <Ionicons name={item.icon as any} size={22} color={item.color} />
                </View>
                <Text style={styles.cardName}>{item.name}</Text>
                <Text style={styles.cardSub}>{item.sub}</Text>
              </TouchableOpacity>
            ))}
          </View>
        </View>

      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: Colors.background,
  },
  scroll: {
    paddingBottom: Spacing['5xl'],
  },

  // header
  header: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    justifyContent: 'space-between',
    paddingHorizontal: Spacing.lg,
    paddingTop: Spacing['2xl'],
    paddingBottom: Spacing.sm,
  },
  headerLeft: {
    gap: 2,
  },
  greeting: {
    fontFamily: Typography.bodyFont,
    fontSize: Typography.sm,
    color: Colors.textTertiary,
  },
  title: {
    fontFamily: Typography.displayFont,
    fontSize: Typography['3xl'],
    color: Colors.textPrimary,
    letterSpacing: -0.5,
  },
  avatar: {
    width: 38,
    height: 38,
    borderRadius: 19,
    backgroundColor: '#EEEDFE',
    alignItems: 'center',
    justifyContent: 'center',
    marginTop: 4,
  },
  avatarText: {
    fontFamily: Typography.bodyBold,
    fontSize: Typography.sm,
    color: '#534AB7',
  },

  // streak
  streakRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    marginHorizontal: Spacing.lg,
    marginBottom: Spacing.base,
  },
  streakText: {
    fontFamily: Typography.bodyMedium,
    fontSize: Typography.xs,
    color: Colors.primaryDark,
  },

  // stats
  statsRow: {
    flexDirection: 'row',
    marginHorizontal: Spacing.base,
    backgroundColor: Colors.gray100,
    borderRadius: BorderRadius.md,
    paddingVertical: Spacing.base,
    marginBottom: Spacing.base,
  },
  statCard: {
    flex: 1,
    alignItems: 'center',
  },
  statDivider: {
    width: 0.5,
    backgroundColor: Colors.border,
    marginVertical: 2,
  },
  statValue: {
    fontFamily: Typography.bodyBold,
    fontSize: Typography.xl,
    color: Colors.textPrimary,
  },
  statLabel: {
    fontFamily: Typography.bodyFont,
    fontSize: Typography.xs,
    color: Colors.textTertiary,
    marginTop: 2,
  },

  // tools
  section: {
    paddingHorizontal: Spacing.base,
  },
  sectionLabel: {
    fontFamily: Typography.bodySemiBold,
    fontSize: 11,
    color: Colors.textTertiary,
    letterSpacing: 0.5,
    marginBottom: Spacing.sm,
  },
  grid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: Spacing.sm,
  },
  card: {
    width: '47.5%',
    backgroundColor: Colors.surface,
    borderRadius: BorderRadius.lg,
    borderWidth: 0.5,
    borderColor: Colors.border,
    padding: Spacing.base,
    ...Shadow.sm,
  },
  iconBox: {
    width: 40,
    height: 40,
    borderRadius: BorderRadius.md,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: Spacing.sm,
  },
  cardName: {
    fontFamily: Typography.bodyMedium,
    fontSize: Typography.sm,
    color: Colors.textPrimary,
  },
  cardSub: {
    fontFamily: Typography.bodyFont,
    fontSize: Typography.xs,
    color: Colors.textTertiary,
    marginTop: 2,
  },
});