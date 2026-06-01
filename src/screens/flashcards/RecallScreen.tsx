import React, { useState, useRef } from 'react';
import {
  View, Text, TouchableOpacity, StyleSheet,
  StatusBar, TextInput, ScrollView, Animated,
  KeyboardAvoidingView, Platform,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useFlashcards } from '../../context/FlashcardContext';
import { Colors, Typography, Spacing, BorderRadius, Shadow } from '../../styles/theme';

interface Props {
  subjectId: string;
  lessonId: string;
  onBack: () => void;
}

function shuffle<T>(arr: T[]): T[] {
  return [...arr].sort(() => Math.random() - 0.5);
}

function normalize(str: string) {
  return str.toLowerCase().trim().replace(/\s+/g, ' ');
}

export default function RecallScreen({ subjectId, lessonId, onBack }: Props) {
  const { subjects } = useFlashcards();
  const subject = subjects.find(s => s.id === subjectId);
  const lesson  = subject?.lessons.find(l => l.id === lessonId);

  const [cards]           = useState(() => shuffle(lesson?.cards ?? []));
  const [current, setCurrent] = useState(0);
  const [input, setInput]     = useState('');
  const [submitted, setSubmitted] = useState(false);
  const [isCorrect, setIsCorrect] = useState(false);
  const [score, setScore]     = useState(0);
  const [answers, setAnswers] = useState<{ correct: boolean; userAnswer: string }[]>([]);
  const [done, setDone]       = useState(false);

  const shakeAnim = useRef(new Animated.Value(0)).current;
  const fadeAnim  = useRef(new Animated.Value(0)).current;

  const shake = () => {
    Animated.sequence([
      Animated.timing(shakeAnim, { toValue: 10,  duration: 50, useNativeDriver: true }),
      Animated.timing(shakeAnim, { toValue: -10, duration: 50, useNativeDriver: true }),
      Animated.timing(shakeAnim, { toValue: 6,   duration: 50, useNativeDriver: true }),
      Animated.timing(shakeAnim, { toValue: 0,   duration: 50, useNativeDriver: true }),
    ]).start();
  };

  const fadeIn = () => {
    fadeAnim.setValue(0);
    Animated.timing(fadeAnim, { toValue: 1, duration: 300, useNativeDriver: true }).start();
  };

  const handleSubmit = () => {
    if (!input.trim()) return;
    const correct = normalize(input) === normalize(cards[current].answer);
    setIsCorrect(correct);
    setSubmitted(true);
    if (correct) setScore(s => s + 1);
    else shake();
    fadeIn();
  };

  const handleNext = () => {
    setAnswers(prev => [...prev, { correct: isCorrect, userAnswer: input }]);
    if (current + 1 >= cards.length) {
      setDone(true);
    } else {
      setCurrent(c => c + 1);
      setInput('');
      setSubmitted(false);
      setIsCorrect(false);
    }
  };

  const restart = () => {
    setCurrent(0);
    setInput('');
    setSubmitted(false);
    setIsCorrect(false);
    setScore(0);
    setAnswers([]);
    setDone(false);
  };

  if (!lesson || cards.length === 0) return null;

  const pct = Math.round((score / cards.length) * 100);

  // Result screen
  if (done) {
    return (
      <View style={styles.container}>
        <StatusBar barStyle="dark-content" backgroundColor={Colors.background} />
        <View style={styles.header}>
          <TouchableOpacity onPress={onBack} activeOpacity={0.7} style={styles.backBtn}>
            <Ionicons name="arrow-back" size={22} color={Colors.textPrimary} />
          </TouchableOpacity>
          <Text style={styles.headerTitle}>Recall results</Text>
          <View style={{ width: 40 }} />
        </View>

        <ScrollView contentContainerStyle={styles.resultContent}>
          <View style={styles.scoreCircle}>
            <Text style={styles.scorePct}>{pct}%</Text>
            <Text style={styles.scoreLabel}>{score} / {cards.length} correct</Text>
          </View>

          <Text style={styles.resultMsg}>
            {pct >= 80 ? '🎉 Excellent recall!' : pct >= 60 ? '👍 Good effort!' : '📚 Keep reviewing!'}
          </Text>

          <View style={styles.answerList}>
            {cards.map((card, i) => (
              <View key={card.id} style={[styles.answerRow, { borderColor: answers[i]?.correct ? Colors.success : Colors.error }]}>
                <Ionicons
                  name={answers[i]?.correct ? 'checkmark-circle' : 'close-circle'}
                  size={20}
                  color={answers[i]?.correct ? Colors.success : Colors.error}
                />
                <View style={{ flex: 1, gap: 4 }}>
                  <Text style={styles.answerQ}>{card.question}</Text>
                  {!answers[i]?.correct && (
                    <Text style={styles.userAnswerText}>
                      Your answer: {answers[i]?.userAnswer}
                    </Text>
                  )}
                  <Text style={styles.correctAnswerText}>
                    ✓ {card.answer}
                  </Text>
                </View>
              </View>
            ))}
          </View>

          <TouchableOpacity style={styles.restartBtn} onPress={restart} activeOpacity={0.8}>
            <Ionicons name="refresh-outline" size={18} color="#FFF" />
            <Text style={styles.restartText}>Try again</Text>
          </TouchableOpacity>
          <TouchableOpacity style={styles.backBtnFull} onPress={onBack} activeOpacity={0.8}>
            <Text style={styles.backBtnText}>Back to cards</Text>
          </TouchableOpacity>
        </ScrollView>
      </View>
    );
  }

  const card = cards[current];

  return (
    <KeyboardAvoidingView
      style={{ flex: 1 }}
      behavior={Platform.OS === 'ios' ? 'padding' : undefined}
    >
      <View style={styles.container}>
        <StatusBar barStyle="dark-content" backgroundColor={Colors.background} />

        {/* Header */}
        <View style={styles.header}>
          <TouchableOpacity onPress={onBack} activeOpacity={0.7} style={styles.backBtn}>
            <Ionicons name="arrow-back" size={22} color={Colors.textPrimary} />
          </TouchableOpacity>
          <Text style={styles.headerTitle}>Recall</Text>
          <Text style={styles.progress}>{current + 1} / {cards.length}</Text>
        </View>

        {/* Progress bar */}
        <View style={styles.progressBar}>
          <View style={[styles.progressFill, { width: `${(current / cards.length) * 100}%` }]} />
        </View>

        <ScrollView
          contentContainerStyle={styles.content}
          keyboardShouldPersistTaps="handled"
        >
          {/* Score */}
          <View style={styles.scoreRow}>
            <View style={styles.scoreBadge}>
              <Ionicons name="checkmark-circle" size={14} color={Colors.success} />
              <Text style={styles.scoreBadgeText}>{score} correct</Text>
            </View>
            <View style={[styles.scoreBadge, { backgroundColor: Colors.errorSoft }]}>
              <Ionicons name="close-circle" size={14} color={Colors.error} />
              <Text style={[styles.scoreBadgeText, { color: Colors.error }]}>
                {current - score} wrong
              </Text>
            </View>
          </View>

          {/* Question card */}
          <View style={styles.questionCard}>
            <Text style={styles.questionLabel}>Recall the answer</Text>
            <Text style={styles.questionText}>{card.question}</Text>
          </View>

          {/* Input */}
          <Animated.View style={{ transform: [{ translateX: shakeAnim }] }}>
            <TextInput
              style={[
                styles.answerInput,
                submitted && isCorrect  && styles.answerInputCorrect,
                submitted && !isCorrect && styles.answerInputWrong,
              ]}
              placeholder="Type your answer here..."
              placeholderTextColor={Colors.textTertiary}
              value={input}
              onChangeText={setInput}
              editable={!submitted}
              multiline
              returnKeyType="done"
              onSubmitEditing={!submitted ? handleSubmit : undefined}
            />
          </Animated.View>

          {/* Feedback */}
          {submitted && (
            <Animated.View style={[
              styles.feedback,
              { opacity: fadeAnim, backgroundColor: isCorrect ? Colors.successSoft : Colors.errorSoft }
            ]}>
              <Ionicons
                name={isCorrect ? 'checkmark-circle' : 'close-circle'}
                size={20}
                color={isCorrect ? Colors.success : Colors.error}
              />
              <View style={{ flex: 1, gap: 2 }}>
                <Text style={[styles.feedbackTitle, { color: isCorrect ? Colors.success : Colors.error }]}>
                  {isCorrect ? 'Correct!' : 'Not quite...'}
                </Text>
                {!isCorrect && (
                  <Text style={styles.feedbackAnswer}>
                    Correct answer: {card.answer}
                  </Text>
                )}
              </View>
            </Animated.View>
          )}

          {/* Buttons */}
          {!submitted ? (
            <TouchableOpacity
              style={[styles.submitBtn, !input.trim() && styles.submitBtnDisabled]}
              onPress={handleSubmit}
              activeOpacity={0.8}
              disabled={!input.trim()}
            >
              <Text style={styles.submitText}>Submit answer</Text>
            </TouchableOpacity>
          ) : (
            <TouchableOpacity style={styles.nextBtn} onPress={handleNext} activeOpacity={0.8}>
              <Text style={styles.nextText}>
                {current + 1 >= cards.length ? 'See results' : 'Next question'}
              </Text>
              <Ionicons name="arrow-forward" size={18} color="#FFF" />
            </TouchableOpacity>
          )}
        </ScrollView>
      </View>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  container:          { flex: 1, backgroundColor: Colors.background },
  header:             { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', paddingHorizontal: Spacing.base, paddingTop: Spacing['2xl'], paddingBottom: Spacing.sm },
  backBtn:            { width: 40, height: 40, alignItems: 'center', justifyContent: 'center' },
  headerTitle:        { fontFamily: Typography.bodyBold, fontSize: Typography.base, color: Colors.textPrimary },
  progress:           { fontFamily: Typography.bodyMedium, fontSize: Typography.sm, color: Colors.textTertiary, width: 40, textAlign: 'right' },
  progressBar:        { height: 3, backgroundColor: Colors.gray100, marginHorizontal: Spacing.base, borderRadius: 2, overflow: 'hidden' },
  progressFill:       { height: '100%', backgroundColor: Colors.primary, borderRadius: 2 },
  content:            { padding: Spacing.base, gap: Spacing.base, paddingBottom: Spacing['5xl'] },
  scoreRow:           { flexDirection: 'row', gap: Spacing.sm },
  scoreBadge:         { flexDirection: 'row', alignItems: 'center', gap: 4, paddingHorizontal: Spacing.sm, paddingVertical: 4, borderRadius: BorderRadius.full, backgroundColor: Colors.successSoft },
  scoreBadgeText:     { fontFamily: Typography.bodyMedium, fontSize: Typography.xs, color: Colors.success },
  questionCard:       { backgroundColor: Colors.surface, borderRadius: BorderRadius.xl, borderWidth: 0.5, borderColor: Colors.border, padding: Spacing.lg, gap: Spacing.sm, ...Shadow.md },
  questionLabel:      { fontFamily: Typography.bodyMedium, fontSize: Typography.xs, color: Colors.textTertiary, textTransform: 'uppercase', letterSpacing: 0.5 },
  questionText:       { fontFamily: Typography.bodyMedium, fontSize: Typography.md, color: Colors.textPrimary, lineHeight: 28 },
  answerInput:        { backgroundColor: Colors.surface, borderRadius: BorderRadius.lg, borderWidth: 0.5, borderColor: Colors.border, paddingHorizontal: Spacing.base, paddingVertical: Spacing.base, fontFamily: Typography.bodyFont, fontSize: Typography.base, color: Colors.textPrimary, minHeight: 80, textAlignVertical: 'top', ...Shadow.sm },
  answerInputCorrect: { borderColor: Colors.success, backgroundColor: Colors.successSoft },
  answerInputWrong:   { borderColor: Colors.error,   backgroundColor: Colors.errorSoft },
  feedback:           { flexDirection: 'row', alignItems: 'flex-start', gap: Spacing.sm, padding: Spacing.base, borderRadius: BorderRadius.lg },
  feedbackTitle:      { fontFamily: Typography.bodyBold, fontSize: Typography.sm },
  feedbackAnswer:     { fontFamily: Typography.bodyFont, fontSize: Typography.sm, color: Colors.textSecondary },
  submitBtn:          { height: 52, borderRadius: BorderRadius.lg, backgroundColor: Colors.primary, alignItems: 'center', justifyContent: 'center' },
  submitBtnDisabled:  { opacity: 0.4 },
  submitText:         { fontFamily: Typography.bodyMedium, fontSize: Typography.base, color: '#FFF' },
  nextBtn:            { flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 6, height: 52, borderRadius: BorderRadius.lg, backgroundColor: Colors.primary },
  nextText:           { fontFamily: Typography.bodyMedium, fontSize: Typography.base, color: '#FFF' },
  resultContent:      { padding: Spacing.lg, gap: Spacing.base, paddingBottom: Spacing['5xl'] },
  scoreCircle:        { alignSelf: 'center', width: 140, height: 140, borderRadius: 70, backgroundColor: Colors.primarySoft, alignItems: 'center', justifyContent: 'center', marginVertical: Spacing.lg },
  scorePct:           { fontFamily: Typography.displayFont, fontSize: Typography['4xl'], color: Colors.primary },
  scoreLabel:         { fontFamily: Typography.bodyFont, fontSize: Typography.xs, color: Colors.textTertiary },
  resultMsg:          { fontFamily: Typography.bodyMedium, fontSize: Typography.lg, color: Colors.textPrimary, textAlign: 'center' },
  answerList:         { gap: Spacing.sm },
  answerRow:          { flexDirection: 'row', gap: Spacing.sm, backgroundColor: Colors.surface, borderRadius: BorderRadius.md, padding: Spacing.sm, borderWidth: 0.5 },
  answerQ:            { fontFamily: Typography.bodyMedium, fontSize: Typography.xs, color: Colors.textPrimary },
  userAnswerText:     { fontFamily: Typography.bodyFont, fontSize: Typography.xs, color: Colors.error },
  correctAnswerText:  { fontFamily: Typography.bodyFont, fontSize: Typography.xs, color: Colors.success },
  restartBtn:         { flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 6, height: 52, borderRadius: BorderRadius.lg, backgroundColor: Colors.primary },
  restartText:        { fontFamily: Typography.bodyMedium, fontSize: Typography.base, color: '#FFF' },
  backBtnFull:        { height: 52, borderRadius: BorderRadius.lg, alignItems: 'center', justifyContent: 'center', borderWidth: 0.5, borderColor: Colors.border },
  backBtnText:        { fontFamily: Typography.bodyMedium, fontSize: Typography.base, color: Colors.textSecondary },
});