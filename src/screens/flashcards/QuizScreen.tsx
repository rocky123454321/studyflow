import React, { useState, useRef } from 'react';
import {
  View, Text, TouchableOpacity, StyleSheet,
  StatusBar, Animated, ScrollView,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useFlashcards } from '../../context/FlashcardContext';
import { Colors, Typography, Spacing, BorderRadius, Shadow } from '../../styles/theme';

interface Props {
  subjectId: string;
  lessonId: string;
  onBack: () => void;
}

type QuizMode = 'multiple' | 'flip';

function shuffle<T>(arr: T[]): T[] {
  return [...arr].sort(() => Math.random() - 0.5);
}

function generateChoices(cards: { question: string; answer: string }[], correctIdx: number) {
  const correct = cards[correctIdx].answer;
  const others  = shuffle(cards.filter((_, i) => i !== correctIdx)).slice(0, 3).map(c => c.answer);
  return shuffle([correct, ...others]);
}

export default function QuizScreen({ subjectId, lessonId, onBack }: Props) {
  const { subjects } = useFlashcards();
  const subject = subjects.find(s => s.id === subjectId);
  const lesson  = subject?.lessons.find(l => l.id === lessonId);

  const [mode, setMode]           = useState<QuizMode>('multiple');
  const [quizCards]               = useState(() => shuffle(lesson?.cards ?? []));
  const [current, setCurrent]     = useState(0);
  const [selected, setSelected]   = useState<string | null>(null);
  const [flipped, setFlipped]     = useState(false);
  const [score, setScore]         = useState(0);
  const [done, setDone]           = useState(false);
  const [answers, setAnswers]     = useState<boolean[]>([]);
  const [choices]                 = useState(() =>
    quizCards.map((_, i) => generateChoices(quizCards, i))
  );

  const flipAnim = useRef(new Animated.Value(0)).current;
  const slideAnim = useRef(new Animated.Value(0)).current;

  const flipCard = () => {
    Animated.spring(flipAnim, {
      toValue: flipped ? 0 : 1,
      tension: 60,
      friction: 8,
      useNativeDriver: true,
    }).start();
    setFlipped(!flipped);
  };

  const frontRotate = flipAnim.interpolate({ inputRange: [0, 1], outputRange: ['0deg', '180deg'] });
  const backRotate  = flipAnim.interpolate({ inputRange: [0, 1], outputRange: ['180deg', '360deg'] });

  const nextCard = (correct: boolean) => {
    const newAnswers = [...answers, correct];
    setAnswers(newAnswers);
    if (correct) setScore(s => s + 1);

    Animated.sequence([
      Animated.timing(slideAnim, { toValue: -50, duration: 150, useNativeDriver: true }),
      Animated.timing(slideAnim, { toValue: 0,   duration: 0,   useNativeDriver: true }),
    ]).start();

    if (current + 1 >= quizCards.length) {
      setDone(true);
    } else {
      setSelected(null);
      setFlipped(false);
      flipAnim.setValue(0);
      setCurrent(c => c + 1);
    }
  };

  const handleChoice = (choice: string) => {
    if (selected) return;
    setSelected(choice);
    const correct = choice === quizCards[current].answer;
    setTimeout(() => nextCard(correct), 800);
  };

  const restart = () => {
    setDone(false);
    setCurrent(0);
    setSelected(null);
    setFlipped(false);
    setScore(0);
    setAnswers([]);
    flipAnim.setValue(0);
  };

  if (!lesson || quizCards.length < 2) return null;

  const pct = Math.round((score / quizCards.length) * 100);

  // Result screen
  if (done) {
    return (
      <View style={styles.container}>
        <StatusBar barStyle="dark-content" backgroundColor={Colors.background} />
        <View style={styles.header}>
          <TouchableOpacity onPress={onBack} activeOpacity={0.7} style={styles.backBtn}>
            <Ionicons name="arrow-back" size={22} color={Colors.textPrimary} />
          </TouchableOpacity>
          <Text style={styles.headerTitle}>Quiz results</Text>
          <View style={{ width: 40 }} />
        </View>

        <ScrollView contentContainerStyle={styles.resultContent}>
          <View style={styles.scoreCircle}>
            <Text style={styles.scorePct}>{pct}%</Text>
            <Text style={styles.scoreLabel}>{score} / {quizCards.length} correct</Text>
          </View>

          <Text style={styles.resultMsg}>
            {pct >= 80 ? '🎉 Excellent work!' : pct >= 60 ? '👍 Good job!' : '📚 Keep studying!'}
          </Text>

          <View style={styles.answerList}>
            {quizCards.map((card, i) => (
              <View key={card.id} style={styles.answerRow}>
                <Ionicons
                  name={answers[i] ? 'checkmark-circle' : 'close-circle'}
                  size={20}
                  color={answers[i] ? Colors.success : Colors.error}
                />
                <View style={{ flex: 1 }}>
                  <Text style={styles.answerQ}>{card.question}</Text>
                  <Text style={styles.answerA}>{card.answer}</Text>
                </View>
              </View>
            ))}
          </View>

          <TouchableOpacity style={styles.restartBtn} onPress={restart} activeOpacity={0.8}>
            <Ionicons name="refresh-outline" size={18} color="#FFF" />
            <Text style={styles.restartText}>Retake quiz</Text>
          </TouchableOpacity>
          <TouchableOpacity style={styles.backBtnFull} onPress={onBack} activeOpacity={0.8}>
            <Text style={styles.backBtnText}>Back to cards</Text>
          </TouchableOpacity>
        </ScrollView>
      </View>
    );
  }

  const card = quizCards[current];

  return (
    <View style={styles.container}>
      <StatusBar barStyle="dark-content" backgroundColor={Colors.background} />

      {/* Header */}
      <View style={styles.header}>
        <TouchableOpacity onPress={onBack} activeOpacity={0.7} style={styles.backBtn}>
          <Ionicons name="arrow-back" size={22} color={Colors.textPrimary} />
        </TouchableOpacity>
        <Text style={styles.headerTitle}>Quiz</Text>
        <Text style={styles.progress}>{current + 1} / {quizCards.length}</Text>
      </View>

      {/* Progress bar */}
      <View style={styles.progressBar}>
        <View style={[styles.progressFill, { width: `${((current) / quizCards.length) * 100}%` }]} />
      </View>

      {/* Mode toggle */}
      <View style={styles.modeRow}>
        <TouchableOpacity
          style={[styles.modeBtn, mode === 'multiple' && styles.modeBtnActive]}
          onPress={() => setMode('multiple')}
          activeOpacity={0.7}
        >
          <Text style={[styles.modeBtnText, mode === 'multiple' && styles.modeBtnTextActive]}>
            Multiple choice
          </Text>
        </TouchableOpacity>
        <TouchableOpacity
          style={[styles.modeBtn, mode === 'flip' && styles.modeBtnActive]}
          onPress={() => { setMode('flip'); setFlipped(false); flipAnim.setValue(0); }}
          activeOpacity={0.7}
        >
          <Text style={[styles.modeBtnText, mode === 'flip' && styles.modeBtnTextActive]}>
            Flip card
          </Text>
        </TouchableOpacity>
      </View>

      <Animated.View style={{ transform: [{ translateX: slideAnim }], flex: 1 }}>
        {/* Multiple choice */}
        {mode === 'multiple' && (
          <View style={styles.quizContent}>
            <View style={styles.questionCard}>
              <Text style={styles.questionLabel}>Question</Text>
              <Text style={styles.questionText}>{card.question}</Text>
            </View>

            <View style={styles.choicesGrid}>
              {choices[current].map((choice, i) => {
                const isSelected = selected === choice;
                const isCorrect  = choice === card.answer;
                let bg = Colors.surface;
                let border = Colors.border;
                let textColor = Colors.textPrimary;

                if (selected) {
                  if (isCorrect)       { bg = Colors.successSoft; border = Colors.success; textColor = '#0F6E56'; }
                  else if (isSelected) { bg = Colors.errorSoft;   border = Colors.error;   textColor = Colors.error; }
                }

                return (
                  <TouchableOpacity
                    key={i}
                    style={[styles.choiceBtn, { backgroundColor: bg, borderColor: border }]}
                    onPress={() => handleChoice(choice)}
                    activeOpacity={0.7}
                    disabled={!!selected}
                  >
                    <Text style={[styles.choiceText, { color: textColor }]}>{choice}</Text>
                    {selected && isCorrect && <Ionicons name="checkmark-circle" size={18} color={Colors.success} />}
                    {selected && isSelected && !isCorrect && <Ionicons name="close-circle" size={18} color={Colors.error} />}
                  </TouchableOpacity>
                );
              })}
            </View>
          </View>
        )}

        {/* Flip card */}
        {mode === 'flip' && (
          <View style={styles.flipContent}>
            <TouchableOpacity onPress={flipCard} activeOpacity={0.9} style={styles.flipWrapper}>
              {/* Front */}
              <Animated.View style={[styles.flipCard, styles.flipFront, { transform: [{ rotateY: frontRotate }] }]}>
                <Text style={styles.flipSide}>Question</Text>
                <Text style={styles.flipText}>{card.question}</Text>
                <Text style={styles.flipHint}>Tap to reveal answer</Text>
              </Animated.View>
              {/* Back */}
              <Animated.View style={[styles.flipCard, styles.flipBack, { transform: [{ rotateY: backRotate }] }]}>
                <Text style={[styles.flipSide, { color: Colors.primary }]}>Answer</Text>
                <Text style={styles.flipText}>{card.answer}</Text>
              </Animated.View>
            </TouchableOpacity>

            {flipped && (
              <View style={styles.flipActions}>
                <TouchableOpacity style={styles.wrongBtn} onPress={() => nextCard(false)} activeOpacity={0.8}>
                  <Ionicons name="close" size={22} color={Colors.error} />
                  <Text style={styles.wrongText}>Wrong</Text>
                </TouchableOpacity>
                <TouchableOpacity style={styles.correctBtn} onPress={() => nextCard(true)} activeOpacity={0.8}>
                  <Ionicons name="checkmark" size={22} color={Colors.success} />
                  <Text style={styles.correctText}>Correct</Text>
                </TouchableOpacity>
              </View>
            )}
          </View>
        )}
      </Animated.View>
    </View>
  );
}

const styles = StyleSheet.create({
  container:        { flex: 1, backgroundColor: Colors.background },
  header:           { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', paddingHorizontal: Spacing.base, paddingTop: Spacing['2xl'], paddingBottom: Spacing.sm },
  backBtn:          { width: 40, height: 40, alignItems: 'center', justifyContent: 'center' },
  headerTitle:      { fontFamily: Typography.bodyBold, fontSize: Typography.base, color: Colors.textPrimary },
  progress:         { fontFamily: Typography.bodyMedium, fontSize: Typography.sm, color: Colors.textTertiary, width: 40, textAlign: 'right' },
  progressBar:      { height: 3, backgroundColor: Colors.gray100, marginHorizontal: Spacing.base, borderRadius: 2, overflow: 'hidden' },
  progressFill:     { height: '100%', backgroundColor: Colors.primary, borderRadius: 2 },
  modeRow:          { flexDirection: 'row', gap: Spacing.sm, paddingHorizontal: Spacing.base, marginTop: Spacing.base },
  modeBtn:          { flex: 1, paddingVertical: 8, borderRadius: BorderRadius.md, backgroundColor: Colors.gray100, alignItems: 'center' },
  modeBtnActive:    { backgroundColor: Colors.primarySoft },
  modeBtnText:      { fontFamily: Typography.bodyFont, fontSize: Typography.sm, color: Colors.textTertiary },
  modeBtnTextActive:{ fontFamily: Typography.bodyMedium, color: Colors.primary },
  quizContent:      { flex: 1, padding: Spacing.base, gap: Spacing.base },
  questionCard:     { backgroundColor: Colors.surface, borderRadius: BorderRadius.xl, borderWidth: 0.5, borderColor: Colors.border, padding: Spacing.lg, gap: Spacing.sm, ...Shadow.md },
  questionLabel:    { fontFamily: Typography.bodyMedium, fontSize: Typography.xs, color: Colors.textTertiary, textTransform: 'uppercase', letterSpacing: 0.5 },
  questionText:     { fontFamily: Typography.bodyMedium, fontSize: Typography.md, color: Colors.textPrimary, lineHeight: 28 },
  choicesGrid:      { gap: Spacing.sm },
  choiceBtn:        { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', padding: Spacing.base, borderRadius: BorderRadius.lg, borderWidth: 0.5, ...Shadow.sm },
  choiceText:       { flex: 1, fontFamily: Typography.bodyFont, fontSize: Typography.sm },
  flipContent:      { flex: 1, padding: Spacing.base, gap: Spacing.lg },
  flipWrapper:      { flex: 1 },
  flipCard:         { position: 'absolute', width: '100%', height: '100%', backgroundColor: Colors.surface, borderRadius: BorderRadius.xl, borderWidth: 0.5, borderColor: Colors.border, alignItems: 'center', justifyContent: 'center', padding: Spacing.xl, gap: Spacing.base, backfaceVisibility: 'hidden', ...Shadow.md },
  flipFront:        { backgroundColor: Colors.surface },
  flipBack:         { backgroundColor: Colors.primarySoft },
  flipSide:         { fontFamily: Typography.bodyMedium, fontSize: Typography.xs, color: Colors.textTertiary, textTransform: 'uppercase', letterSpacing: 0.5 },
  flipText:         { fontFamily: Typography.bodyMedium, fontSize: Typography.lg, color: Colors.textPrimary, textAlign: 'center', lineHeight: 30 },
  flipHint:         { fontFamily: Typography.bodyFont, fontSize: Typography.xs, color: Colors.textTertiary, position: 'absolute', bottom: Spacing.lg },
  flipActions:      { flexDirection: 'row', gap: Spacing.sm },
  wrongBtn:         { flex: 1, flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 6, height: 52, borderRadius: BorderRadius.lg, backgroundColor: Colors.errorSoft, borderWidth: 0.5, borderColor: Colors.error },
  wrongText:        { fontFamily: Typography.bodyMedium, fontSize: Typography.base, color: Colors.error },
  correctBtn:       { flex: 1, flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 6, height: 52, borderRadius: BorderRadius.lg, backgroundColor: Colors.successSoft, borderWidth: 0.5, borderColor: Colors.success },
  correctText:      { fontFamily: Typography.bodyMedium, fontSize: Typography.base, color: Colors.success },
  resultContent:    { padding: Spacing.lg, gap: Spacing.base, paddingBottom: Spacing['5xl'] },
  scoreCircle:      { alignSelf: 'center', width: 140, height: 140, borderRadius: 70, backgroundColor: Colors.primarySoft, alignItems: 'center', justifyContent: 'center', marginVertical: Spacing.lg },
  scorePct:         { fontFamily: Typography.displayFont, fontSize: Typography['4xl'], color: Colors.primary },
  scoreLabel:       { fontFamily: Typography.bodyFont, fontSize: Typography.xs, color: Colors.textTertiary },
  resultMsg:        { fontFamily: Typography.bodyMedium, fontSize: Typography.lg, color: Colors.textPrimary, textAlign: 'center' },
  answerList:       { gap: Spacing.sm },
  answerRow:        { flexDirection: 'row', gap: Spacing.sm, backgroundColor: Colors.surface, borderRadius: BorderRadius.md, padding: Spacing.sm, borderWidth: 0.5, borderColor: Colors.border },
  answerQ:          { fontFamily: Typography.bodyMedium, fontSize: Typography.xs, color: Colors.textPrimary },
  answerA:          { fontFamily: Typography.bodyFont, fontSize: Typography.xs, color: Colors.textTertiary },
  restartBtn:       { flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 6, height: 52, borderRadius: BorderRadius.lg, backgroundColor: Colors.primary },
  restartText:      { fontFamily: Typography.bodyMedium, fontSize: Typography.base, color: '#FFF' },
  backBtnFull:      { height: 52, borderRadius: BorderRadius.lg, alignItems: 'center', justifyContent: 'center', borderWidth: 0.5, borderColor: Colors.border },
  backBtnText:      { fontFamily: Typography.bodyMedium, fontSize: Typography.base, color: Colors.textSecondary },
});