import React, { useEffect, useRef } from 'react';
import LottieView from 'lottie-react-native';
import {
  View,
  Text,
  StyleSheet,
  Animated,
  StatusBar,
  Easing,
} from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { router } from 'expo-router';
import { Colors, Typography, Spacing } from '../styles/theme';

export default function SplashScreen() {
  const logoScale = useRef(new Animated.Value(0.6)).current;
  const logoOpacity = useRef(new Animated.Value(0)).current;
  const nameOpacity = useRef(new Animated.Value(0)).current;
  const nameY = useRef(new Animated.Value(20)).current;
  const contentOpacity = useRef(new Animated.Value(0)).current;
  const bgScale = useRef(new Animated.Value(1.1)).current;

  useEffect(() => {
    Animated.sequence([
      // BG zoom in
      Animated.timing(bgScale, {
        toValue: 1,
        duration: 800,
        easing: Easing.out(Easing.cubic),
        useNativeDriver: true,
      }),
      // Logo entrance
      Animated.parallel([
        Animated.spring(logoScale, {
          toValue: 1,
          tension: 50,
          friction: 7,
          useNativeDriver: true,
        }),
        Animated.timing(logoOpacity, {
          toValue: 1,
          duration: 500,
          useNativeDriver: true,
        }),
      ]),
      // App name slides up
      Animated.parallel([
        Animated.timing(nameOpacity, {
          toValue: 1,
          duration: 400,
          useNativeDriver: true,
        }),
        Animated.spring(nameY, {
          toValue: 0,
          tension: 70,
          friction: 10,
          useNativeDriver: true,
        }),
      ]),
      // Footer fades in
      Animated.timing(contentOpacity, {
        toValue: 1,
        duration: 400,
        useNativeDriver: true,
      }),
    ]).start();

    const timer = setTimeout(() => {
      router.replace('/(onboarding)/slide1');
    }, 9500);

    return () => clearTimeout(timer);
  }, []);

  return (
    <Animated.View style={[styles.bg, { transform: [{ scale: bgScale }] }]}>
      <LinearGradient
        colors={['#EEF2FF', '#E0E7FF', '#C7D2FE']}
        start={{ x: 0, y: 0 }}
        end={{ x: 1, y: 1 }}
        style={styles.container}
      >
        <StatusBar barStyle="dark-content" backgroundColor="transparent" translucent />

        {/* Decorative circles */}
        <View style={styles.circle1} />
        <View style={styles.circle2} />
        <View style={styles.circle3} />

        {/* Logo */}
        <Animated.View
          style={[
            styles.logoContainer,
            { opacity: logoOpacity, transform: [{ scale: logoScale }] },
          ]}
        >
          <LottieView
            source={require('../../assets/animation.json')}
            autoPlay
            loop={false}
            style={styles.lottie}
          />
        </Animated.View>

        {/* App Name */}
        <Animated.Text
          style={[
            styles.appName,
            { opacity: nameOpacity, transform: [{ translateY: nameY }] },
          ]}
        >
          StudyFlow
        </Animated.Text>

        {/* Footer */}
        <Animated.View style={[styles.footerContainer, { opacity: contentOpacity }]}>
          <Text style={styles.tagline}>Learn smarter. Flow further.</Text>
          <LoadingDots />
        </Animated.View>
      </LinearGradient>
    </Animated.View>
  );
}

function LoadingDots() {
  const dot1 = useRef(new Animated.Value(0.25)).current;
  const dot2 = useRef(new Animated.Value(0.25)).current;
  const dot3 = useRef(new Animated.Value(0.25)).current;
  const scale1 = useRef(new Animated.Value(1)).current;
  const scale2 = useRef(new Animated.Value(1)).current;
  const scale3 = useRef(new Animated.Value(1)).current;

  useEffect(() => {
    const pulse = (dot: Animated.Value, scale: Animated.Value, delay: number) => {
      return Animated.loop(
        Animated.sequence([
          Animated.delay(delay),
          Animated.parallel([
            Animated.timing(dot, { toValue: 1, duration: 350, useNativeDriver: true }),
            Animated.spring(scale, { toValue: 1.4, tension: 80, friction: 5, useNativeDriver: true }),
          ]),
          Animated.parallel([
            Animated.timing(dot, { toValue: 0.25, duration: 350, useNativeDriver: true }),
            Animated.spring(scale, { toValue: 1, tension: 80, friction: 5, useNativeDriver: true }),
          ]),
        ])
      );
    };

    Animated.parallel([
      pulse(dot1, scale1, 0),
      pulse(dot2, scale2, 150),
      pulse(dot3, scale3, 300),
    ]).start();
  }, []);

  return (
    <View style={styles.dots}>
      {[
        { dot: dot1, scale: scale1 },
        { dot: dot2, scale: scale2 },
        { dot: dot3, scale: scale3 },
      ].map(({ dot, scale }, i) => (
        <Animated.View
          key={i}
          style={[styles.dot, { opacity: dot, transform: [{ scale }] }]}
        />
      ))}
    </View>
  );
}

const styles = StyleSheet.create({
  bg: {
    flex: 1,
  },
  container: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  circle1: {
    position: 'absolute',
    width: 300,
    height: 300,
    borderRadius: 150,
    backgroundColor: 'rgba(99, 102, 241, 0.08)',
    top: -60,
    right: -80,
  },
  circle2: {
    position: 'absolute',
    width: 200,
    height: 200,
    borderRadius: 100,
    backgroundColor: 'rgba(59, 130, 246, 0.07)',
    bottom: 80,
    left: -60,
  },
  circle3: {
    position: 'absolute',
    width: 120,
    height: 120,
    borderRadius: 60,
    backgroundColor: 'rgba(99, 102, 241, 0.05)',
    bottom: 200,
    right: 20,
  },
  logoContainer: {
    alignItems: 'center',
  },
  lottie: {
    width: 160,
    height: 160,
  },
  appName: {
    fontFamily: Typography.displayFont,
    fontSize: Typography['4xl'],
    color: Colors.textPrimary,
    letterSpacing: -1,
    marginTop: Spacing.sm,
  },
  footerContainer: {
    position: 'absolute',
    bottom: 64,
    alignItems: 'center',
    gap: Spacing.base,
  },
  tagline: {
    fontFamily: Typography.bodyMedium,
    fontSize: Typography.base,
    color: Colors.textSecondary,
    letterSpacing: -0.2,
  },
  dots: {
    flexDirection: 'row',
    gap: 6,
  },
  dot: {
    width: 6,
    height: 6,
    borderRadius: 3,
    backgroundColor: Colors.primary,
  },
});