import React, { useState } from 'react';
import {
  View,
  Text,
  ScrollView,
  TouchableOpacity,
  StyleSheet,
  Switch,
  StatusBar,
  Platform,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { Colors, Typography, Spacing, BorderRadius, Shadow } from '../../src/styles/theme';

// ─── Types ────────────────────────────────────────────────────────────────────

interface StatCardProps {
  value: string;
  label: string;
  accent?: string;
}

interface MenuItemProps {
  iconName: keyof typeof Ionicons.glyphMap;
  label: string;
  value?: string;
  onPress?: () => void;
  showChevron?: boolean;
  isDanger?: boolean;
}

interface SectionHeaderProps {
  title: string;
}

// ─── Sub-Components ───────────────────────────────────────────────────────────

const StatCard: React.FC<StatCardProps> = ({ value, label, accent }) => (
  <View style={styles.statCard}>
    <Text style={[styles.statValue, accent ? { color: accent } : null]}>{value}</Text>
    <Text style={styles.statLabel}>{label}</Text>
  </View>
);

const SectionHeader: React.FC<SectionHeaderProps> = ({ title }) => (
  <Text style={styles.sectionHeader}>{title}</Text>
);

const MenuItem: React.FC<MenuItemProps> = ({
  iconName,
  label,
  value,
  onPress,
  showChevron = true,
  isDanger = false,
}) => (
  <TouchableOpacity style={styles.menuItem} onPress={onPress} activeOpacity={0.6}>
    <View style={[styles.menuIconWrap, isDanger && styles.menuIconWrapDanger]}>
      <Ionicons
        name={iconName}
        size={18}
        color={isDanger ? Colors.error : Colors.textSecondary}
      />
    </View>
    <Text style={[styles.menuLabel, isDanger && styles.menuLabelDanger]}>{label}</Text>
    <View style={styles.menuRight}>
      {value ? <Text style={styles.menuValue}>{value}</Text> : null}
      {showChevron && (
        <Ionicons
          name="chevron-forward"
          size={16}
          color={isDanger ? Colors.error : Colors.gray300}
        />
      )}
    </View>
  </TouchableOpacity>
);

// ─── Main Screen ──────────────────────────────────────────────────────────────

const ProfileScreen: React.FC = () => {
  const [notificationsEnabled, setNotificationsEnabled] = useState(true);
  const [darkModeEnabled, setDarkModeEnabled] = useState(false);

  return (
    <View style={styles.root}>
      <StatusBar barStyle="dark-content" backgroundColor={Colors.background} />

      <ScrollView
        style={styles.scroll}
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
      >
        {/* ── Top Nav ─────────────────────────────────────────── */}
        <View style={styles.topNav}>
          <Text style={styles.topNavTitle}>Profile</Text>
          <TouchableOpacity style={styles.settingsBtn} activeOpacity={0.7}>
            <Ionicons name="settings-outline" size={18} color={Colors.textSecondary} />
          </TouchableOpacity>
        </View>

        {/* ── Hero Card ───────────────────────────────────────── */}
        <View style={styles.heroCard}>
          <View style={styles.avatarWrap}>
            <View style={styles.avatarRing}>
              <View style={styles.avatarInner}>
                <Text style={styles.avatarInitials}>AJ</Text>
              </View>
            </View>
            <TouchableOpacity style={styles.avatarEditBtn} activeOpacity={0.8}>
              <Ionicons name="pencil" size={10} color={Colors.textInverse} />
            </TouchableOpacity>
          </View>

          <Text style={styles.userName}>Alex Johnson</Text>
          <Text style={styles.userHandle}>@alexj · Grade 11</Text>

          <View style={styles.premiumBadge}>
            <Ionicons name="star" size={11} color={Colors.primary} />
            <Text style={styles.premiumText}>StudyFlow Premium</Text>
          </View>

          <Text style={styles.userBio}>
            Focused on STEM. Loves caffeine, calculus, and clean notes.
          </Text>
        </View>

        {/* ── Stats Row ───────────────────────────────────────── */}
        <View style={styles.statsRow}>
          <StatCard value="142" label="Sessions" accent={Colors.primary} />
          <View style={styles.statDivider} />
          <StatCard value="38h" label="Study Time" accent={Colors.blue} />
          <View style={styles.statDivider} />
          <StatCard value="12" label="Streak" accent={Colors.success} />
          <View style={styles.statDivider} />
          <StatCard value="94%" label="Accuracy" />
        </View>

        {/* ── Streak Banner ───────────────────────────────────── */}
        <View style={styles.streakBanner}>
          <View style={styles.streakLeft}>
            <Ionicons name="flame" size={20} color={Colors.warning} />
            <View>
              <Text style={styles.streakTitle}>12-Day Streak</Text>
              <Text style={styles.streakSub}>3 more days to a new record!</Text>
            </View>
          </View>
          <View style={styles.streakPill}>
            <Text style={styles.streakPillText}>+5 XP</Text>
          </View>
        </View>

        {/* ── Study Preferences ───────────────────────────────── */}
        <SectionHeader title="Study Preferences" />
        <View style={styles.menuCard}>
          <MenuItem iconName="flag-outline" label="Learning Goals" value="STEM Focus" />
          <View style={styles.menuDivider} />
          <MenuItem iconName="book-outline" label="Subjects" value="5 Active" />
          <View style={styles.menuDivider} />
          <MenuItem iconName="time-outline" label="Daily Target" value="2h / day" />
          <View style={styles.menuDivider} />
          <MenuItem iconName="bulb-outline" label="Study Mode" value="Deep Focus" />
        </View>

        {/* ── App Settings ────────────────────────────────────── */}
        <SectionHeader title="App Settings" />
        <View style={styles.menuCard}>

          <View style={styles.menuItem}>
            <View style={styles.menuIconWrap}>
              <Ionicons name="notifications-outline" size={18} color={Colors.textSecondary} />
            </View>
            <Text style={styles.menuLabel}>Notifications</Text>
            <Switch
              value={notificationsEnabled}
              onValueChange={setNotificationsEnabled}
              trackColor={{ false: Colors.gray200, true: Colors.primaryLight }}
              thumbColor={notificationsEnabled ? Colors.primary : Colors.gray400}
              ios_backgroundColor={Colors.gray200}
            />
          </View>

          <View style={styles.menuDivider} />

          <View style={styles.menuItem}>
            <View style={styles.menuIconWrap}>
              <Ionicons name="moon-outline" size={18} color={Colors.textSecondary} />
            </View>
            <Text style={styles.menuLabel}>Dark Mode</Text>
            <Switch
              value={darkModeEnabled}
              onValueChange={setDarkModeEnabled}
              trackColor={{ false: Colors.gray200, true: Colors.primaryLight }}
              thumbColor={darkModeEnabled ? Colors.primary : Colors.gray400}
              ios_backgroundColor={Colors.gray200}
            />
          </View>

          <View style={styles.menuDivider} />
          <MenuItem iconName="language-outline" label="Language" value="English" />
          <View style={styles.menuDivider} />
          <MenuItem iconName="lock-closed-outline" label="Privacy & Security" />
          <View style={styles.menuDivider} />
          <MenuItem
            iconName="log-out-outline"
            label="Sign Out"
            showChevron={false}
            isDanger
          />
        </View>

        {/* ── Footer ──────────────────────────────────────────── */}
        <View style={styles.footer}>
          <Text style={styles.footerVersion}>StudyFlow v2.4.1</Text>
          <View style={styles.footerLinks}>
            <TouchableOpacity><Text style={styles.footerLink}>Terms</Text></TouchableOpacity>
            <Text style={styles.footerDot}>·</Text>
            <TouchableOpacity><Text style={styles.footerLink}>Privacy</Text></TouchableOpacity>
            <Text style={styles.footerDot}>·</Text>
            <TouchableOpacity><Text style={styles.footerLink}>Help</Text></TouchableOpacity>
          </View>
        </View>

      </ScrollView>
    </View>
  );
};

// ─── Styles ───────────────────────────────────────────────────────────────────

const styles = StyleSheet.create({
  root: {
    flex: 1,
    backgroundColor: Colors.background,
  },
  scroll: {
    flex: 1,
  },
  scrollContent: {
    paddingBottom: Spacing['4xl'],
  },

  // Top Nav
  topNav: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: Spacing.base,
    paddingTop: Platform.OS === 'ios' ? 56 : Spacing['2xl'],
    paddingBottom: Spacing.base,
    backgroundColor: Colors.background,
  },
  topNavTitle: {
    fontSize: Typography['2xl'],
    fontFamily: Typography.displayFont,
    color: Colors.textPrimary,
    letterSpacing: -0.5,
  },
  settingsBtn: {
    width: 38,
    height: 38,
    borderRadius: BorderRadius.full,
    backgroundColor: Colors.surface,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1,
    borderColor: Colors.border,
    ...Shadow.sm,
  },

  // Hero Card
  heroCard: {
    marginHorizontal: Spacing.base,
    marginBottom: Spacing.md,
    backgroundColor: Colors.surface,
    borderRadius: BorderRadius['2xl'],
    borderWidth: 1,
    borderColor: Colors.border,
    paddingTop: Spacing['2xl'],
    paddingBottom: Spacing.xl,
    paddingHorizontal: Spacing.xl,
    alignItems: 'center',
    ...Shadow.md,
  },

  // Avatar
  avatarWrap: {
    position: 'relative',
    marginBottom: Spacing.base,
  },
  avatarRing: {
    width: 92,
    height: 92,
    borderRadius: BorderRadius.full,
    borderWidth: 2.5,
    borderColor: Colors.primary,
    padding: 3,
    alignItems: 'center',
    justifyContent: 'center',
  },
  avatarInner: {
    flex: 1,
    width: '100%',
    borderRadius: BorderRadius.full,
    backgroundColor: Colors.primarySoft,
    alignItems: 'center',
    justifyContent: 'center',
  },
  avatarInitials: {
    fontSize: Typography.xl,
    fontFamily: Typography.bodySemiBold,
    color: Colors.primary,
  },
  avatarEditBtn: {
    position: 'absolute',
    bottom: 0,
    right: -2,
    width: 26,
    height: 26,
    borderRadius: BorderRadius.full,
    backgroundColor: Colors.primary,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 2,
    borderColor: Colors.surface,
  },

  // User info
  userName: {
    fontSize: Typography['2xl'],
    fontFamily: Typography.displayFont,
    color: Colors.textPrimary,
    letterSpacing: -0.3,
    marginBottom: 2,
  },
  userHandle: {
    fontSize: Typography.sm,
    fontFamily: Typography.bodyFont,
    color: Colors.textTertiary,
    marginBottom: Spacing.sm,
  },
  premiumBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: Colors.primarySoft,
    borderRadius: BorderRadius.full,
    paddingHorizontal: Spacing.md,
    paddingVertical: 4,
    marginBottom: Spacing.sm,
    gap: 4,
  },
  premiumText: {
    fontSize: 12,
    fontFamily: Typography.bodySemiBold,
    color: Colors.primary,
    letterSpacing: 0.2,
  },
  userBio: {
    fontSize: Typography.sm,
    fontFamily: Typography.bodyFont,
    color: Colors.textSecondary,
    textAlign: 'center',
    lineHeight: 20,
    marginTop: 4,
  },

  // Stats
  statsRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginHorizontal: Spacing.base,
    marginBottom: Spacing.md,
    backgroundColor: Colors.surface,
    borderRadius: BorderRadius.xl,
    borderWidth: 1,
    borderColor: Colors.border,
    paddingVertical: Spacing.base,
    ...Shadow.sm,
  },
  statCard: {
    flex: 1,
    alignItems: 'center',
  },
  statValue: {
    fontSize: Typography.lg,
    fontFamily: Typography.bodyBold,
    color: Colors.textPrimary,
    letterSpacing: -0.3,
  },
  statLabel: {
    fontSize: 11,
    fontFamily: Typography.bodyFont,
    color: Colors.textTertiary,
    marginTop: 2,
    letterSpacing: 0.2,
  },
  statDivider: {
    width: 1,
    height: 32,
    backgroundColor: Colors.border,
  },

  // Streak Banner
  streakBanner: {
    marginHorizontal: Spacing.base,
    marginBottom: Spacing.md,
    backgroundColor: Colors.warningSoft,
    borderRadius: BorderRadius.xl,
    borderWidth: 1,
    borderColor: '#FDE68A',
    paddingHorizontal: Spacing.base,
    paddingVertical: Spacing.md,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  streakLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.sm,
  },
  streakTitle: {
    fontSize: Typography.base,
    fontFamily: Typography.bodySemiBold,
    color: Colors.textPrimary,
    marginBottom: 2,
  },
  streakSub: {
    fontSize: Typography.xs,
    fontFamily: Typography.bodyFont,
    color: Colors.textSecondary,
  },
  streakPill: {
    backgroundColor: Colors.warning,
    borderRadius: BorderRadius.full,
    paddingHorizontal: Spacing.md,
    paddingVertical: Spacing.xs,
  },
  streakPillText: {
    fontSize: Typography.xs,
    fontFamily: Typography.bodyBold,
    color: Colors.textInverse,
  },

  // Section Headers
  sectionHeader: {
    fontSize: Typography.xs,
    fontFamily: Typography.bodySemiBold,
    color: Colors.textTertiary,
    letterSpacing: 0.8,
    textTransform: 'uppercase',
    marginHorizontal: Spacing.base,
    marginBottom: Spacing.sm,
    marginTop: Spacing.base,
  },

  // Menu Card
  menuCard: {
    marginHorizontal: Spacing.base,
    backgroundColor: Colors.surface,
    borderRadius: BorderRadius.xl,
    borderWidth: 1,
    borderColor: Colors.border,
    overflow: 'hidden',
    ...Shadow.sm,
  },
  menuItem: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: Spacing.base,
    paddingVertical: 14,
    gap: Spacing.md,
  },
  menuIconWrap: {
    width: 34,
    height: 34,
    borderRadius: BorderRadius.md,
    backgroundColor: Colors.gray100,
    alignItems: 'center',
    justifyContent: 'center',
  },
  menuIconWrapDanger: {
    backgroundColor: Colors.errorSoft,
  },
  menuLabel: {
    flex: 1,
    fontSize: Typography.base,
    fontFamily: Typography.bodyMedium,
    color: Colors.textPrimary,
  },
  menuLabelDanger: {
    color: Colors.error,
  },
  menuRight: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
  },
  menuValue: {
    fontSize: Typography.sm,
    fontFamily: Typography.bodyFont,
    color: Colors.textTertiary,
  },
  menuDivider: {
    height: 1,
    backgroundColor: Colors.borderLight,
    marginLeft: 62,
  },

  // Footer
  footer: {
    alignItems: 'center',
    paddingVertical: Spacing['2xl'],
    gap: Spacing.sm,
  },
  footerVersion: {
    fontSize: Typography.xs,
    fontFamily: Typography.bodyFont,
    color: Colors.textTertiary,
  },
  footerLinks: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.sm,
  },
  footerLink: {
    fontSize: Typography.xs,
    fontFamily: Typography.bodyFont,
    color: Colors.textTertiary,
    textDecorationLine: 'underline',
  },
  footerDot: {
    fontSize: Typography.xs,
    color: Colors.gray300,
  },
});

export default ProfileScreen;