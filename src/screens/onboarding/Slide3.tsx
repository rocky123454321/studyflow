import React from 'react';
import { StyleSheet } from 'react-native';
import { router } from 'expo-router';
import LottieView from 'lottie-react-native';
import { Colors } from '../../styles/theme';
import OnboardingLayout from '../../components/OnboardingLayout';

export default function OnboardingSlide3() {
  return (
    <OnboardingLayout
      currentSlide={2}
      totalSlides={3}
      illustration={
        <LottieView
          source={require('../../../assets/tropy.json')}
          autoPlay
          loop
          // 1. Idagdag ito para mapilitan ang animation na mag-expand sa loob ng container nito
          resizeMode="cover" 
          style={styles.lottieAnimation}
        />
      }
      illustrationBg={['#FFFBEB', '#FDE68A']}
      title="Stay motivated every day"
      subtitle="Earn XP, keep your streak alive, and compete with study groups. Learning is better when it feels like a game."
      onNext={() => router.replace('/(auth)/login')}
      onSkip={() => router.replace('/(auth)/login')}
      isLastSlide
    />
  );
}

const styles = StyleSheet.create({
  lottieAnimation: {
    // 2. Ginawa nating '100%' para sakupin niya ang buong square ng illustration wrapper mo
    width: '100%',  
    height: '100%', 
    alignSelf: 'center',
  },
});