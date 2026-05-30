import { useState, useCallback } from 'react';

export interface Flashcard {
  id: string;
  question: string;
  answer: string;
}

export interface Lesson {
  id: string;
  title: string;
  cards: Flashcard[];
}

export interface Subject {
  id: string;
  title: string;
  color: string;
  lessons: Lesson[];
}

const SUBJECT_COLORS = [
  '#EEEDFE', '#E1F5EE', '#FAEEDA',
  '#FAECE7', '#FBEAF0', '#E6F1FB',
];

const SUBJECT_TEXT_COLORS = [
  '#534AB7', '#0F6E56', '#854F0B',
  '#993C1D', '#993556', '#185FA5',
];

let subjectIdCounter = 10;
let lessonIdCounter  = 10;
let cardIdCounter    = 10;

const initialSubjects: Subject[] = [
  {
    id: '1',
    title: 'ALGEBRA',
    color: '#EEEDFE',
    lessons: [
      {
        id: 'l1',
        title: 'Lesson 1 - Quadratic Equations',
        cards: [
          { id: 'c1', question: 'What is the quadratic formula?', answer: 'x = (-b ± √(b²-4ac)) / 2a' },
          { id: 'c2', question: 'What is a quadratic equation?', answer: 'An equation of the form ax² + bx + c = 0' },
        ],
      },
      {
        id: 'l2',
        title: 'Lesson 2 - Linear Equations',
        cards: [
          { id: 'c3', question: 'What is slope-intercept form?', answer: 'y = mx + b' },
        ],
      },
    ],
  },
];

export function useFlashcardStore() {
  const [subjects, setSubjects] = useState<Subject[]>(initialSubjects);

  const addSubject = useCallback((title: string, colorIndex: number) => {
    const id = String(++subjectIdCounter);
    setSubjects(prev => [...prev, {
      id,
      title: title.toUpperCase(),
      color: SUBJECT_COLORS[colorIndex % SUBJECT_COLORS.length],
      lessons: [],
    }]);
  }, []);

  const deleteSubject = useCallback((subjectId: string) => {
    setSubjects(prev => prev.filter(s => s.id !== subjectId));
  }, []);

  const addLesson = useCallback((subjectId: string, title: string) => {
    const id = String(++lessonIdCounter);
    setSubjects(prev => prev.map(s =>
      s.id === subjectId
        ? { ...s, lessons: [...s.lessons, { id, title, cards: [] }] }
        : s
    ));
  }, []);

  const deleteLesson = useCallback((subjectId: string, lessonId: string) => {
    setSubjects(prev => prev.map(s =>
      s.id === subjectId
        ? { ...s, lessons: s.lessons.filter(l => l.id !== lessonId) }
        : s
    ));
  }, []);

  const addCard = useCallback((subjectId: string, lessonId: string, question: string, answer: string) => {
    const id = String(++cardIdCounter);
    setSubjects(prev => prev.map(s =>
      s.id === subjectId ? {
        ...s,
        lessons: s.lessons.map(l =>
          l.id === lessonId
            ? { ...l, cards: [...l.cards, { id, question, answer }] }
            : l
        ),
      } : s
    ));
  }, []);

  const addCards = useCallback((subjectId: string, lessonId: string, cards: { question: string; answer: string }[]) => {
    setSubjects(prev => prev.map(s =>
      s.id === subjectId ? {
        ...s,
        lessons: s.lessons.map(l =>
          l.id === lessonId ? {
            ...l,
            cards: [
              ...l.cards,
              ...cards.map(c => ({ id: String(++cardIdCounter), ...c })),
            ],
          } : l
        ),
      } : s
    ));
  }, []);

  const editCard = useCallback((subjectId: string, lessonId: string, cardId: string, question: string, answer: string) => {
    setSubjects(prev => prev.map(s =>
      s.id === subjectId ? {
        ...s,
        lessons: s.lessons.map(l =>
          l.id === lessonId ? {
            ...l,
            cards: l.cards.map(c =>
              c.id === cardId ? { ...c, question, answer } : c
            ),
          } : l
        ),
      } : s
    ));
  }, []);

  const deleteCard = useCallback((subjectId: string, lessonId: string, cardId: string) => {
    setSubjects(prev => prev.map(s =>
      s.id === subjectId ? {
        ...s,
        lessons: s.lessons.map(l =>
          l.id === lessonId
            ? { ...l, cards: l.cards.filter(c => c.id !== cardId) }
            : l
        ),
      } : s
    ));
  }, []);

  const getSubject = useCallback((id: string) => subjects.find(s => s.id === id), [subjects]);
  const getLesson  = useCallback((subjectId: string, lessonId: string) =>
    subjects.find(s => s.id === subjectId)?.lessons.find(l => l.id === lessonId),
  [subjects]);

  return {
    subjects,
    SUBJECT_COLORS,
    SUBJECT_TEXT_COLORS,
    addSubject,
    deleteSubject,
    addLesson,
    deleteLesson,
    addCard,
    addCards,
    editCard,
    deleteCard,
    getSubject,
    getLesson,
  };
}