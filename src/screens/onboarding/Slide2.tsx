import React from 'react';
import { router } from 'expo-router';
// 1. I-import ang Ionicons mula sa expo-vector-icons
import { Ionicons } from '@expo/vector-icons';
import { Colors } from '../../styles/theme';
import OnboardingLayout from '../../components/OnboardingLayout';

export default function OnboardingSlide2() {
  return (
    <OnboardingLayout
      currentSlide={1}
      totalSlides={3}
      // 2. Ipasa ang Icon Component sa halip na emoji string
      illustration={
        <Ionicons 
          name="hardware-chip-outline" 
          size={80} 
          color={Colors.primary || '#3B82F6'} 
        />
      }
      illustrationBg={['#EFF6FF', '#BFDBFE']}
      title="Master topics with AI"
      subtitle="Generate quizzes, summarize your notes, and get a personalized study plan — all powered by AI that adapts to how you learn."
      onNext={() => router.push('/(onboarding)/slide3')}
      onSkip={() => router.replace('/(auth)/login')}
    />
  );
}