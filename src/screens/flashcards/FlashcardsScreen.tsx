import React, { useState } from 'react';
import { FlashcardProvider } from '../../context/FlashcardContext';
import SubjectListScreen from './SubjectListScreen';
import LessonListScreen from './LessonListScreen';
import CardListScreen from './CardListScreen';
import QuizScreen from './QuizScreen';
import RecallScreen from './RecallScreen';

type Screen =
  | { name: 'subjects' }
  | { name: 'lessons';  subjectId: string }
  | { name: 'cards';    subjectId: string; lessonId: string }
  | { name: 'quiz';     subjectId: string; lessonId: string }
  | { name: 'recall';   subjectId: string; lessonId: string };

function FlashcardsNavigator() {
  const [screen, setScreen] = useState<Screen>({ name: 'subjects' });

  if (screen.name === 'subjects') {
    return (
      <SubjectListScreen
        onSelectSubject={(subjectId) =>
          setScreen({ name: 'lessons', subjectId })
        }
      />
    );
  }

  if (screen.name === 'lessons') {
    return (
      <LessonListScreen
        subjectId={screen.subjectId}
        onBack={() => setScreen({ name: 'subjects' })}
        onSelectLesson={(lessonId) =>
          setScreen({ name: 'cards', subjectId: screen.subjectId, lessonId })
        }
      />
    );
  }

  if (screen.name === 'cards') {
    return (
      <CardListScreen
        subjectId={screen.subjectId}
        lessonId={screen.lessonId}
        onBack={() =>
          setScreen({ name: 'lessons', subjectId: screen.subjectId })
        }
        onStartQuiz={() =>
          setScreen({ name: 'quiz', subjectId: screen.subjectId, lessonId: screen.lessonId })
        }
        onStartRecall={() =>
          setScreen({ name: 'recall', subjectId: screen.subjectId, lessonId: screen.lessonId })
        }
      />
    );
  }

  if (screen.name === 'quiz') {
    return (
      <QuizScreen
        subjectId={screen.subjectId}
        lessonId={screen.lessonId}
        onBack={() =>
          setScreen({ name: 'cards', subjectId: screen.subjectId, lessonId: screen.lessonId })
        }
      />
    );
  }

  if (screen.name === 'recall') {
    return (
      <RecallScreen
        subjectId={screen.subjectId}
        lessonId={screen.lessonId}
        onBack={() =>
          setScreen({ name: 'cards', subjectId: screen.subjectId, lessonId: screen.lessonId })
        }
      />
    );
  }

  return null;
}

export default function FlashcardsScreen() {
  return (
    <FlashcardProvider>
      <FlashcardsNavigator />
    </FlashcardProvider>
  );
}