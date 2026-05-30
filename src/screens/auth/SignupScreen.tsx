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

export default function SignupScreen() {
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [focusedField, setFocusedField] = useState<string | null>(null);
  const [agreedToTerms, setAgreedToTerms] = useState(false);

  const fadeIn = useRef(new Animated.Value(0)).current;
  const slideUp = useRef(new Animated.Value(16)).current;

  useEffect(() => {
    Animated.parallel([
      Animated.timing(fadeIn, { toValue: 1, duration: 500, useNativeDriver: true }),
      Animated.spring(slideUp, { toValue: 0, tension: 50, friction: 9, useNativeDriver: true }),
    ]).start();
  }, []);

  const handleSignup = () => {
    router.replace('/(app)/home');
  };

  const fields = [
    { key: 'name', label: 'Full Name', value: name, setter: setName, placeholder: 'Juan dela Cruz', type: 'default' },
    { key: 'email', label: 'Email Address', value: email, setter: setEmail, placeholder: 'juan@email.com', type: 'email-address' },
    { key: 'password', label: 'Password', value: password, setter: setPassword, placeholder: 'Create a strong password', type: 'default', secure: true },
  ];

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
        <Animated.View style={[styles.content, { opacity: fadeIn, transform: [{ translateY: slideUp }] }]}>
          
          {/* Header Action Block */}
          <View style={styles.header}>
            <TouchableOpacity style={styles.backBtn} onPress={() => router.back()} activeOpacity={0.7}>
              <Text style={styles.backText}>← Back</Text>
            </TouchableOpacity>
            <Text style={styles.title}>Create account</Text>
            <Text style={styles.subtitle}>Start your free StudyFlow journey</Text>
          </View>

          {/* Minimalist Tab/Step Progress Bar */}
          <View style={styles.stepRow}>
            {['Account', 'Profile', 'Ready'].map((step, i) => {
              const isActive = i === 0;
              return (
                <React.Fragment key={step}>
                  <View style={styles.stepItem}>
                    <View style={[styles.stepCircle, isActive && styles.stepCircleActive]}>
                      <Text style={[styles.stepNumber, isActive && styles.stepNumberActive]}>
                        {i + 1}
                      </Text>
                    </View>
                    <Text style={[styles.stepLabel, isActive && styles.stepLabelActive]}>{step}</Text>
                  </View>
                  {i < 2 && <View style={styles.stepLine} />}
                </React.Fragment>
              );
            })}
          </View>

          {/* Form Processing Block */}
          <View style={styles.form}>
            {fields.map((field) => (
              <View key={field.key} style={styles.inputWrapper}>
                <Text style={styles.inputLabel}>{field.label}</Text>
                <View
                  style={[
                    styles.inputContainer,
                    focusedField === field.key && styles.inputFocused,
                  ]}
                >
                  <TextInput
                    style={styles.input}
                    value={field.value}
                    onChangeText={field.setter}
                    placeholder={field.placeholder}
                    placeholderTextColor={Colors.gray400}
                    keyboardType={field.type as any}
                    secureTextEntry={field.secure && !showPassword}
                    autoCapitalize={field.key === 'name' ? 'words' : 'none'}
                    onFocus={() => setFocusedField(field.key)}
                    onBlur={() => setFocusedField(null)}
                  />
                  {field.secure && (
                    <TouchableOpacity onPress={() => setShowPassword(!showPassword)} activeOpacity={0.7}>
                      <Text style={styles.showHide}>{showPassword ? 'Hide' : 'Show'}</Text>
                    </TouchableOpacity>
                  )}
                </View>
              </View>
            ))}

            {/* Micro Indicator: Password strength */}
            {password.length > 0 && (
              <PasswordStrength password={password} />
            )}

            {/* Legal Terms Acknowledgement */}
            <TouchableOpacity
              style={styles.termsRow}
              onPress={() => setAgreedToTerms(!agreedToTerms)}
              activeOpacity={0.8}
            >
              <View style={[styles.checkbox, agreedToTerms && styles.checkboxChecked]}>
                {agreedToTerms && <Text style={styles.checkmark}>✓</Text>}
              </View>
              <Text style={styles.termsText}>
                I agree to the <Text style={styles.termsLink}>Terms of Service</Text> and <Text style={styles.termsLink}>Privacy Policy</Text>
              </Text>
            </TouchableOpacity>
          </View>

          {/* Premium Geometric Action Control */}
          <TouchableOpacity
            style={[styles.signupButton, !agreedToTerms && styles.signupButtonDisabled]}
            onPress={handleSignup}
            disabled={!agreedToTerms}
            activeOpacity={0.85}
          >
            <Text style={[styles.signupButtonText, !agreedToTerms && styles.signupButtonTextDisabled]}>
              Create Account
            </Text>
          </TouchableOpacity>

          {/* Fallback Intent Redirect */}
          <TouchableOpacity onPress={() => router.push('/(auth)/login')} style={styles.loginLink} activeOpacity={0.7}>
            <Text style={styles.loginLinkText}>
              Already have an account? <Text style={styles.loginLinkBold}>Log in</Text>
            </Text>
          </TouchableOpacity>
        </Animated.View>
      </ScrollView>
    </KeyboardAvoidingView>
  );
}

function PasswordStrength({ password }: { password: string }) {
  const getStrength = () => {
    let score = 0;
    if (password.length >= 8) score++;
    if (/[A-Z]/.test(password)) score++;
    if (/[0-9]/.test(password)) score++;
    if (/[^A-Za-z0-9]/.test(password)) score++;
    return score;
  };

  const score = getStrength();
  const labels = ['', 'Weak', 'Fair', 'Good', 'Strong'];
  const colors = ['', Colors.error, Colors.warning, Colors.blue, Colors.success];

  return (
    <View style={strengthStyles.container}>
      <View style={strengthStyles.bars}>
        {[1, 2, 3, 4].map((i) => (
          <View
            key={i}
            style={[
              strengthStyles.bar,
              { backgroundColor: i <= score ? colors[score] : Colors.gray100 },
            ]}
          />
        ))}
      </View>
      <Text style={[strengthStyles.label, { color: colors[score] }]}>
        {labels[score]}
      </Text>
    </View>
  );
}

const strengthStyles = StyleSheet.create({
  container: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.sm,
    marginBottom: Spacing.base,
    marginTop: -Spacing.xs,
  },
  bars: { flex: 1, flexDirection: 'row', gap: 4 },
  bar: { flex: 1, height: 3, borderRadius: 1.5 },
  label: { fontFamily: Typography.bodyMedium, fontSize: 11, width: 44, textAlign: 'right' },
});

// ─── Main styles ────────────────────────────────────────────────────

const styles = StyleSheet.create({
  keyboardView: { flex: 1, backgroundColor: Colors.background },
  scroll: { flex: 1 },
  container: { flexGrow: 1 },
  content: { 
    flex: 1, 
    paddingHorizontal: Spacing['2xl'], 
    paddingTop: Spacing['5xl'], 
    paddingBottom: Spacing['4xl'] 
  },
  header: { marginBottom: Spacing.xl },
  backBtn: { marginBottom: Spacing.base, alignSelf: 'flex-start' },
  backText: { fontFamily: Typography.bodyMedium, fontSize: Typography.base, color: Colors.textSecondary },
  title: { 
    fontFamily: Typography.bodyBold, 
    fontSize: Typography['2xl'], 
    color: Colors.textPrimary, 
    marginBottom: Spacing.xs,
    letterSpacing: -0.6 
  },
  subtitle: { fontFamily: Typography.bodyFont, fontSize: Typography.base, color: Colors.textSecondary, letterSpacing: -0.1 },
  
  // Clean Segmented Steps
  stepRow: { flexDirection: 'row', alignItems: 'center', marginBottom: Spacing.xl },
  stepItem: { alignItems: 'center', gap: 4 },
  stepLine: { flex: 1, height: 1, backgroundColor: Colors.border, marginHorizontal: Spacing.sm, marginTop: -12 },
  stepCircle: {
    width: 28, height: 28, borderRadius: BorderRadius.full,
    backgroundColor: Colors.gray100, alignItems: 'center', justifyContent: 'center',
    borderWidth: 1, borderColor: Colors.border,
  },
  stepCircleActive: { backgroundColor: Colors.textPrimary, borderColor: Colors.textPrimary },
  stepNumber: { fontFamily: Typography.bodySemiBold, fontSize: Typography.xs, color: Colors.gray500 },
  stepNumberActive: { color: Colors.textInverse },
  stepLabel: { fontFamily: Typography.bodyFont, fontSize: 11, color: Colors.textTertiary },
  stepLabelActive: { fontFamily: Typography.bodyMedium, color: Colors.textPrimary },
  
  // Form Structure
  form: { marginBottom: Spacing.lg },
  inputWrapper: { marginBottom: Spacing.base },
  inputLabel: {
    fontFamily: Typography.bodySemiBold, fontSize: Typography.xs,
    color: Colors.textSecondary, marginBottom: Spacing.sm,
    textTransform: 'uppercase', letterSpacing: 0.8,
  },
  inputContainer: {
    flexDirection: 'row', alignItems: 'center',
    borderWidth: 1, borderColor: Colors.border,
    borderRadius: BorderRadius.md, backgroundColor: Colors.white,
    paddingHorizontal: Spacing.base, height: 52, ...Shadow.sm,
  },
  inputFocused: { borderColor: Colors.textPrimary },
  input: {
    flex: 1, fontFamily: Typography.bodyFont, fontSize: Typography.base,
    color: Colors.textPrimary, height: '100%',
  },
  showHide: { fontFamily: Typography.bodyMedium, fontSize: Typography.sm, color: Colors.textSecondary },
  
  // Checkbox Block
  termsRow: { flexDirection: 'row', alignItems: 'flex-start', gap: Spacing.sm, marginTop: Spacing.sm },
  checkbox: {
    width: 18, height: 18, borderRadius: BorderRadius.sm, borderWidth: 1,
    borderColor: Colors.border, alignItems: 'center', justifyContent: 'center',
    marginTop: 1, flexShrink: 0, backgroundColor: Colors.white,
  },
  checkboxChecked: { backgroundColor: Colors.textPrimary, borderColor: Colors.textPrimary },
  checkmark: { color: Colors.textInverse, fontSize: 11, fontFamily: Typography.bodyBold, marginTop: -1 },
  termsText: { flex: 1, fontFamily: Typography.bodyFont, fontSize: Typography.sm, color: Colors.textSecondary, lineHeight: 20, letterSpacing: -0.1 },
  termsLink: { fontFamily: Typography.bodyMedium, color: Colors.textPrimary, textDecorationLine: 'underline' },
  
  // CTA Action Layout
  signupButton: { 
    height: 52, 
    borderRadius: BorderRadius.md, 
    backgroundColor: Colors.textPrimary, 
    alignItems: 'center', 
    justifyContent: 'center', 
    marginBottom: Spacing.xl, 
    ...Shadow.sm 
  },
  signupButtonDisabled: { 
    backgroundColor: Colors.gray100, 
    borderColor: Colors.border, 
    borderWidth: 1,
    shadowOpacity: 0, 
    elevation: 0 
  },
  signupButtonText: { fontFamily: Typography.bodySemiBold, fontSize: Typography.base, color: Colors.textInverse, letterSpacing: -0.1 },
  signupButtonTextDisabled: { color: Colors.gray400 },
  loginLink: { alignItems: 'center' },
  loginLinkText: { fontFamily: Typography.bodyFont, fontSize: Typography.base, color: Colors.textSecondary, letterSpacing: -0.1 },
  loginLinkBold: { fontFamily: Typography.bodySemiBold, color: Colors.primary },
});