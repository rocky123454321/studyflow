import React from 'react';
import { View, Text, TouchableOpacity, StyleSheet } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { router, usePathname } from 'expo-router';
import { Colors, Typography, Spacing, BorderRadius, Shadow } from '../styles/theme';

const tabs = [
  { name: 'Home',     icon: 'home-outline',          activeIcon: 'home',          route: '/(app)/home' },
  { name: 'Pomodoro', icon: 'timer-outline',          activeIcon: 'timer',         route: '/(app)/pomodoro' },
  { name: 'Tasks',    icon: 'checkmark-done-outline', activeIcon: 'checkmark-done',route: '/(app)/todo' },
  { name: 'Stats',    icon: 'bar-chart-outline',      activeIcon: 'bar-chart',     route: '/(app)/stats' },
  { name: 'More',     icon: 'grid-outline',           activeIcon: 'grid',          route: '/(app)/more' },
];

export default function Navigation() {
  const pathname = usePathname();

  return (
    <View style={styles.container}>
      <View style={styles.bar}>
        {tabs.map((tab) => {
          const isActive = pathname.startsWith(tab.route);
          return (
            <TouchableOpacity
              key={tab.name}
              style={styles.tab}
              activeOpacity={0.7}
              onPress={() => router.push(tab.route as any)}
            >
              <View style={[styles.iconWrap, isActive && styles.iconWrapActive]}>
                <Ionicons
                  name={(isActive ? tab.activeIcon : tab.icon) as any}
                  size={22}
                  color={isActive ? Colors.primary : Colors.textTertiary}
                />
              </View>
              <Text style={[styles.label, isActive && styles.labelActive]}>
                {tab.name}
              </Text>
            </TouchableOpacity>
          );
        })}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    backgroundColor: Colors.surface,
    borderTopWidth: 0.5,
    borderTopColor: Colors.border,
    paddingBottom: Spacing.base,
    ...Shadow.sm,
  },
  bar: {
    flexDirection: 'row',
    paddingTop: Spacing.sm,
    paddingHorizontal: Spacing.sm,
  },
  tab: {
    flex: 1,
    alignItems: 'center',
    gap: 3,
  },
  iconWrap: {
    width: 44,
    height: 32,
    borderRadius: BorderRadius.md,
    alignItems: 'center',
    justifyContent: 'center',
  },
  iconWrapActive: {
    backgroundColor: Colors.primarySoft,
  },
  label: {
    fontFamily: Typography.bodyFont,
    fontSize: 10,
    color: Colors.textTertiary,
  },
  labelActive: {
    fontFamily: Typography.bodyMedium,
    color: Colors.primary,
  },
});