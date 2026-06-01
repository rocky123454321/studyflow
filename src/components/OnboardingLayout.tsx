import React, { useRef, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  Animated,
  Dimensions,
  TouchableOpacity,
  StatusBar,
} from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { Colors, Typography, Spacing, BorderRadius, Shadow } from '../styles/theme';

const { width, height } = Dimensions.get('window');

interface OnboardingLayoutProps {
  currentSlide: number;
  totalSlides: number;
  illustration: React.ReactNode;
  illustrationBg: [string, string];

  title: string;
  subtitle: string;
  onNext: () => void;
  onSkip: () => void;
  isLastSlide?: boolean;
}

export default function OnboardingLayout({
  currentSlide,
  totalSlides,
  illustration,
  illustrationBg,
  title,
  subtitle,
  onNext,
  onSkip,
  isLastSlide = false,
}: OnboardingLayoutProps) {
  const fadeIn = useRef(new Animated.Value(0)).current;
  const slideUp = useRef(new Animated.Value(24)).current;
  const illustrationScale = useRef(new Animated.Value(0.85)).current;

  useEffect(() => {
    Animated.parallel([
      Animated.timing(fadeIn, { toValue: 1, duration: 500, useNativeDriver: true }),
      Animated.spring(slideUp, { toValue: 0, tension: 70, friction: 10, useNativeDriver: true }),
      Animated.spring(illustrationScale, { toValue: 1, tension: 60, friction: 9, useNativeDriver: true }),
    ]).start();
  }, []);

  return (
    <View style={styles.container}>
      <StatusBar barStyle="dark-content" backgroundColor="transparent" translucent />

      {/* Skip button */}
      {!isLastSlide && (
        <TouchableOpacity style={styles.skipButton} onPress={onSkip}>
          <Text style={styles.skipText}>Skip</Text>
        </TouchableOpacity>
      )}

      {/* Illustration area */}
      <Animated.View
        style={[styles.illustrationArea, { transform: [{ scale: illustrationScale }] }]}
      >
        <LinearGradient
          colors={illustrationBg}
          start={{ x: 0, y: 0 }}
          end={{ x: 1, y: 1 }}
          style={styles.illustrationCircle}
        >
          {/* Inner ring */}
          <View style={styles.innerRing}>
            <Text style={styles.illustrationEmoji}>{illustration}</Text>
          </View>
        </LinearGradient>

        {/* Floating accent dots */}
        <View style={[styles.accentDot, styles.dot1]} />
        <View style={[styles.accentDot, styles.dot2]} />
        <View style={[styles.accentDot, styles.dot3]} />
      </Animated.View>

      {/* Content */}
      <Animated.View
        style={[
          styles.content,
          { opacity: fadeIn, transform: [{ translateY: slideUp }] },
        ]}
      >
        {/* Slide indicator */}
        <View style={styles.dotsRow}>
          {Array.from({ length: totalSlides }).map((_, i) => (
            <View
              key={i}
              style={[
                styles.indicatorDot,
                i === currentSlide && styles.indicatorDotActive,
                i < currentSlide && styles.indicatorDotDone,
              ]}
            />
          ))}
        </View>

        <Text style={styles.title}>{title}</Text>
        <Text style={styles.subtitle}>{subtitle}</Text>

        {/* CTA */}
        <TouchableOpacity
          style={styles.nextButton}
          onPress={onNext}
          activeOpacity={0.85}
        >
          <LinearGradient
            colors={[Colors.primary, Colors.blue]}
            start={{ x: 0, y: 0 }}
            end={{ x: 1, y: 0 }}
            style={styles.nextGradient}
          >
            <Text style={styles.nextText}>
              {isLastSlide ? "Get Started" : "Next"}
            </Text>
            <Text style={styles.nextArrow}>{isLastSlide ? "🚀" : "→"}</Text>
          </LinearGradient>
        </TouchableOpacity>

        {!isLastSlide && (
          <TouchableOpacity onPress={onSkip} style={styles.loginLink}>
            <Text style={styles.loginLinkText}>Already have an account? <Text style={styles.loginLinkBold}>Log in</Text></Text>
          </TouchableOpacity>
        )}
      </Animated.View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: Colors.background,
    alignItems: 'center',
  },
  skipButton: {
    position: 'absolute',
    top: 56,
    right: Spacing['2xl'],
    zIndex: 10,
    paddingVertical: Spacing.sm,
    paddingHorizontal: Spacing.md,
  },
  skipText: {
    fontFamily: Typography.bodySemiBold,
    fontSize: Typography.base,
    color: Colors.gray400,
  },
  // Illustration
  illustrationArea: {
    marginTop: 80,
    alignItems: 'center',
    justifyContent: 'center',
  },
  illustrationCircle: {
    width: 240,
    height: 240,
    borderRadius: 120,
    alignItems: 'center',
    justifyContent: 'center',
  },
  innerRing: {
    width: 180,
    height: 180,
    borderRadius: 90,
    backgroundColor: 'rgba(255,255,255,0.6)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  illustrationEmoji: {
    fontSize: 80,
  },
  accentDot: {
    position: 'absolute',
    borderRadius: 99,
    backgroundColor: Colors.primary,
    opacity: 0.25,
  },
  dot1: { width: 16, height: 16, top: 20, right: 10 },
  dot2: { width: 10, height: 10, bottom: 30, left: 15 },
  dot3: { width: 8, height: 8, top: 60, left: 0, backgroundColor: Colors.blue },
  // Content
  content: {
    flex: 1,
    alignItems: 'center',
    paddingHorizontal: Spacing['2xl'],
    paddingTop: Spacing['2xl'],
  },
  dotsRow: {
    flexDirection: 'row',
    gap: 8,
    marginBottom: Spacing['2xl'],
  },
  indicatorDot: {
    width: 8,
    height: 8,
    borderRadius: 4,
    backgroundColor: Colors.gray200,
  },
  indicatorDotActive: {
    width: 24,
    backgroundColor: Colors.primary,
  },
  indicatorDotDone: {
    backgroundColor: Colors.primaryLight,
  },
  title: {
    fontFamily: Typography.displayFont,
    fontSize: Typography['3xl'],
    color: Colors.textPrimary,
    textAlign: 'center',
    lineHeight: 40,
    marginBottom: Spacing.base,
  },
  subtitle: {
    fontFamily: Typography.bodyFont,
    fontSize: Typography.base,
    color: Colors.textSecondary,
    textAlign: 'center',
    lineHeight: 24,
    marginBottom: Spacing['3xl'],
  },
  nextButton: {
    width: '100%',
    borderRadius: BorderRadius.xl,
    overflow: 'hidden',
    ...Shadow.md,
  },
  nextGradient: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: Spacing.lg,
    gap: Spacing.sm,
  },
  nextText: {
    fontFamily: Typography.bodyBold,
    fontSize: Typography.md,
    color: Colors.white,
    letterSpacing: 0.3,
  },
  nextArrow: {
    fontSize: Typography.md,
    color: Colors.white,
  },
  loginLink: {
    marginTop: Spacing.xl,
  },
  loginLinkText: {
    fontFamily: Typography.bodyFont,
    fontSize: Typography.sm,
    color: Colors.textTertiary,
  },
  loginLinkBold: {
    fontFamily: Typography.bodySemiBold,
    color: Colors.primary,
  },
});
