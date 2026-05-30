import React, { useRef, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  Animated,
  Dimensions,
  TouchableOpacity,
} from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { router } from 'expo-router';
// 1. I-import ang LottieView component
import LottieView from 'lottie-react-native'; 
import { Colors, Typography, Spacing, BorderRadius, Shadow } from '../../styles/theme';
import OnboardingLayout from '../../components/OnboardingLayout';

export default function OnboardingSlide1() {
  return (
    <OnboardingLayout
      currentSlide={0}
      totalSlides={3}
      // 2. Palitan ng LottieView ang illustration prop at i-require ang iyong JSON asset
      illustration={
        <LottieView
          source={require('../../../assets/plan.json')} // I-adjust ang path depende kung nasaan ang assets folder mo
          autoPlay
          loop
          style={styles.lottieAnimation}
        />
      }
      illustrationBg={['#EEF2FF', '#C7D2FE']}
      title="Plan your study sessions"
      subtitle="Build a smart weekly schedule that fits your life — set subjects, time blocks, and let StudyFlow keep you on track."
      onNext={() => router.push('/(onboarding)/slide2')}
      onSkip={() => router.replace('/(auth)/login')}
    />
  );
}

// 3. Magdagdag ng size style para sa animation para sakto ang laki nito sa screen
const styles = StyleSheet.create({
  lottieAnimation: {
    width: 500,
    height: 500,
    alignSelf: 'center',
  },
});