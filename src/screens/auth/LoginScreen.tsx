import React, { useState, useRef, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  Animated,
  TextInput,
  TouchableOpacity,
  KeyboardAvoidingView,
  Platform,
  ScrollView,
  StatusBar,
} from 'react-native';
import { router } from 'expo-router';
import { Colors, Typography, Spacing, BorderRadius, Shadow } from '../../styles/theme';

export default function LoginScreen() {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [focusedField, setFocusedField] = useState<string | null>(null);

  const fadeIn = useRef(new Animated.Value(0)).current;
  const slideUp = useRef(new Animated.Value(16)).current;

  useEffect(() => {
    Animated.parallel([
      Animated.timing(fadeIn, { toValue: 1, duration: 500, useNativeDriver: true }),
      Animated.spring(slideUp, { toValue: 0, tension: 50, friction: 9, useNativeDriver: true }),
    ]).start();
  }, []);

  const handleLogin = () => {
    router.replace('/(app)/home');
  };

  return (
    <KeyboardAvoidingView
      style={styles.keyboardView}
      behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
    >
      <StatusBar barStyle="dark-content" backgroundColor="transparent" translucent />
      
      <ScrollView
        style={styles.scroll}
        contentContainerStyle={styles.container}
        keyboardShouldPersistTaps="handled"
        showsVerticalScrollIndicator={false}
      >
        <Animated.View
          style={[styles.content, { opacity: fadeIn, transform: [{ translateY: slideUp }] }]}
        >
          {/* Header Area */}
          <View style={styles.header}>
            <View style={styles.logoMini}>
              <Text style={styles.logoEmoji}>📚</Text>
            </View>
            <Text style={styles.welcomeBack}>Welcome back</Text>
            <Text style={styles.subtitle}>Log in to continue your study streak</Text>
          </View>

          {/* Social Row */}
          <View style={styles.socialRow}>
            <SocialButton icon="🌐" label="Continue with Google" onPress={() => {}} />
          </View>

          {/* Elegant Text Divider */}
          <View style={styles.divider}>
            <View style={styles.dividerLine} />
            <Text style={styles.dividerText}>or continue with email</Text>
            <View style={styles.dividerLine} />
          </View>

          {/* Input Fields Form */}
          <View style={styles.form}>
            <InputField
              label="Email address"
              value={email}
              onChangeText={setEmail}
              placeholder="you@email.com"
              keyboardType="email-address"
              autoCapitalize="none"
              isFocused={focusedField === 'email'}
              onFocus={() => setFocusedField('email')}
              onBlur={() => setFocusedField(null)}
            />

            <InputField
              label="Password"
              value={password}
              onChangeText={setPassword}
              placeholder="Enter your password"
              secureTextEntry={!showPassword}
              isFocused={focusedField === 'password'}
              onFocus={() => setFocusedField('password')}
              onBlur={() => setFocusedField(null)}
              rightAction={
                <TouchableOpacity onPress={() => setShowPassword(!showPassword)} activeOpacity={0.7}>
                  <Text style={styles.showHide}>{showPassword ? 'Hide' : 'Show'}</Text>
                </TouchableOpacity>
              }
            />

            <TouchableOpacity style={styles.forgotPassword} activeOpacity={0.7}>
              <Text style={styles.forgotText}>Forgot password?</Text>
            </TouchableOpacity>
          </View>

          {/* Solid Geometric Action CTA Button */}
          <TouchableOpacity
            style={styles.loginButton}
            onPress={handleLogin}
            activeOpacity={0.85}
          >
            <Text style={styles.loginText}>Log In</Text>
          </TouchableOpacity>

          {/* Structural Sign Up Footer Link */}
          <TouchableOpacity
            onPress={() => router.push('/(auth)/signup')}
            style={styles.signupLink}
            activeOpacity={0.7}
          >
            <Text style={styles.signupText}>
              Don't have an account?{' '}
              <Text style={styles.signupBold}>Sign up free</Text>
            </Text>
          </TouchableOpacity>
        </Animated.View>
      </ScrollView>
    </KeyboardAvoidingView>
  );
}

// ─── Sub-components ────────────────────────────────────────────────

function SocialButton({ icon, label, onPress }: { icon: string; label: string; onPress: () => void }) {
  return (
    <TouchableOpacity style={socialStyles.button} onPress={onPress} activeOpacity={0.85}>
      <Text style={socialStyles.icon}>{icon}</Text>
      <Text style={socialStyles.label}>{label}</Text>
    </TouchableOpacity>
  );
}

const socialStyles = StyleSheet.create({
  button: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    height: 50,
    borderRadius: BorderRadius.md,
    borderWidth: 1,
    borderColor: Colors.border,
    backgroundColor: Colors.white,
    gap: Spacing.sm,
    ...Shadow.sm,
  },
  icon: { fontSize: 18 },
  label: {
    fontFamily: Typography.bodySemiBold,
    fontSize: Typography.base,
    color: Colors.textPrimary,
    letterSpacing: -0.1,
  },
});

interface InputFieldProps {
  label: string;
  value: string;
  onChangeText: (text: string) => void;
  placeholder: string;
  keyboardType?: any;
  autoCapitalize?: any;
  secureTextEntry?: boolean;
  isFocused: boolean;
  onFocus: () => void;
  onBlur: () => void;
  rightAction?: React.ReactNode;
}

function InputField({
  label,
  value,
  onChangeText,
  placeholder,
  keyboardType,
  autoCapitalize,
  secureTextEntry,
  isFocused,
  onFocus,
  onBlur,
  rightAction,
}: InputFieldProps) {
  return (
    <View style={inputStyles.wrapper}>
      <Text style={inputStyles.label}>{label}</Text>
      <View
        style={[
          inputStyles.inputContainer,
          isFocused && inputStyles.inputFocused,
        ]}
      >
        <TextInput
          style={inputStyles.input}
          value={value}
          onChangeText={onChangeText}
          placeholder={placeholder}
          placeholderTextColor={Colors.gray400}
          keyboardType={keyboardType}
          autoCapitalize={autoCapitalize}
          secureTextEntry={secureTextEntry}
          onFocus={onFocus}
          onBlur={onBlur}
        />
        {rightAction}
      </View>
    </View>
  );
}

const inputStyles = StyleSheet.create({
  wrapper: {
    marginBottom: Spacing.base,
  },
  label: {
    fontFamily: Typography.bodySemiBold,
    fontSize: Typography.xs,
    color: Colors.textSecondary,
    marginBottom: Spacing.sm,
    textTransform: 'uppercase',
    letterSpacing: 0.8,
  },
  inputContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    borderWidth: 1,
    borderColor: Colors.border,
    borderRadius: BorderRadius.md,
    backgroundColor: Colors.white,
    paddingHorizontal: Spacing.base,
    height: 52,
    ...Shadow.sm,
  },
  inputFocused: {
    borderColor: Colors.textPrimary, // True Vercel black accent line interaction focus
  },
  input: {
    flex: 1,
    fontFamily: Typography.bodyFont,
    fontSize: Typography.base,
    color: Colors.textPrimary,
    height: '100%',
  },
});

// ─── Main styles ────────────────────────────────────────────────────

const styles = StyleSheet.create({
  keyboardView: { flex: 1, backgroundColor: Colors.background },
  scroll: { flex: 1 },
  container: { flexGrow: 1, justifyContent: 'center' },
  content: {
    paddingHorizontal: Spacing['2xl'],
    paddingTop: Spacing['5xl'],
    paddingBottom: Spacing['4xl'],
  },
  header: { alignItems: 'center', marginBottom: Spacing['2xl'] },
  logoMini: {
    width: 60,
    height: 60,
    borderRadius: BorderRadius.md,
    backgroundColor: Colors.white,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: Spacing.lg,
    borderWidth: 1,
    borderColor: Colors.border,
    ...Shadow.sm,
  },
  logoEmoji: { fontSize: 28 },
  welcomeBack: {
    fontFamily: Typography.bodyBold, // Mas modern kaysa serif setup para sa active apps log interfaces
    fontSize: Typography['2xl'],
    color: Colors.textPrimary,
    marginBottom: Spacing.xs,
    letterSpacing: -0.6,
  },
  subtitle: {
    fontFamily: Typography.bodyFont,
    fontSize: Typography.base,
    color: Colors.textSecondary,
    textAlign: 'center',
    letterSpacing: -0.1,
  },
  socialRow: { flexDirection: 'row', marginBottom: Spacing.xl },
  divider: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: Spacing.xl,
    gap: Spacing.md,
  },
  dividerLine: { flex: 1, height: 1, backgroundColor: Colors.border },
  dividerText: {
    fontFamily: Typography.bodyFont,
    fontSize: Typography.sm,
    color: Colors.textTertiary,
    textTransform: 'lowercase',
  },
  form: { marginBottom: Spacing.md },
  showHide: {
    fontFamily: Typography.bodyMedium,
    fontSize: Typography.sm,
    color: Colors.textSecondary,
  },
  forgotPassword: { alignSelf: 'flex-end', marginTop: Spacing.xs, marginBottom: Spacing.base },
  forgotText: {
    fontFamily: Typography.bodyMedium,
    fontSize: Typography.sm,
    color: Colors.textSecondary,
  },
  loginButton: {
    height: 52,
    backgroundColor: Colors.textPrimary, // Timeless solid deep grey/black action container block
    borderRadius: BorderRadius.md,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: Spacing.xl,
    ...Shadow.sm,
  },
  loginText: {
    fontFamily: Typography.bodySemiBold,
    fontSize: Typography.base,
    color: Colors.textInverse,
    letterSpacing: -0.1,
  },
  signupLink: { alignItems: 'center' },
  signupText: {
    fontFamily: Typography.bodyFont,
    fontSize: Typography.base,
    color: Colors.textSecondary,
    letterSpacing: -0.1,
  },
  signupBold: {
    fontFamily: Typography.bodySemiBold,
    color: Colors.primary, // Ginamit ang malinis na indigo para sa redirect action trigger points
  },
});