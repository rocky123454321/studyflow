import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import AsyncStorage from '@react-native-async-storage/async-storage';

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

const STORAGE_KEY_SUBJECTS = 'flashcards.subjects.v1';
const STORAGE_KEY_COUNTERS = 'flashcards.counters.v1';

type Counters = {
  subjectIdCounter: number;
  lessonIdCounter: number;
  cardIdCounter: number;
};

function safeParseInt(n: unknown) {
  const x = typeof n === 'string' ? parseInt(n, 10) : typeof n === 'number' ? n : NaN;
  return Number.isFinite(x) ? x : 0;
}

function deriveCountersFromSubjects(subjects: Subject[]): Counters {
  let maxSubject = 1;
  let maxLesson = 0;
  let maxCard = 0;

  for (const s of subjects) {
    const sidNum = safeParseInt(s.id);
    if (sidNum > maxSubject) maxSubject = sidNum;

    for (const l of s.lessons) {
      const lidNum = safeParseInt(String(l.id).replace(/^l/, ''));
      if (lidNum > maxLesson) maxLesson = lidNum;

      for (const c of l.cards) {
        const cidNum = safeParseInt(String(c.id).replace(/^c/, ''));
        if (cidNum > maxCard) maxCard = cidNum;
      }
    }
  }

  return {
    subjectIdCounter: maxSubject,
    lessonIdCounter: maxLesson,
    cardIdCounter: maxCard,
  };
}

export function useFlashcardStore() {
  const [subjects, setSubjects] = useState<Subject[]>(initialSubjects);
  const [hydrated, setHydrated] = useState(false);

  const countersRef = useRef<Counters>({
    subjectIdCounter: 1,
    lessonIdCounter: 0,
    cardIdCounter: 0,
  });

  const initialCounters = useMemo(() => deriveCountersFromSubjects(initialSubjects), []);

  // Hydrate from local storage once
  useEffect(() => {
    let cancelled = false;

    const hydrate = async () => {
      try {
        const [savedSubjectsRaw, savedCountersRaw] = await Promise.all([
          AsyncStorage.getItem(STORAGE_KEY_SUBJECTS),
          AsyncStorage.getItem(STORAGE_KEY_COUNTERS),
        ]);

        if (cancelled) return;

        const loadedSubjects: Subject[] | null = savedSubjectsRaw
          ? (JSON.parse(savedSubjectsRaw) as Subject[])
          : null;

        if (loadedSubjects && Array.isArray(loadedSubjects) && loadedSubjects.length > 0) {
          setSubjects(loadedSubjects);
          const loadedCounters: Counters | null = savedCountersRaw
            ? (JSON.parse(savedCountersRaw) as Counters)
            : null;

          countersRef.current = loadedCounters ?? deriveCountersFromSubjects(loadedSubjects);
        } else {
          // No saved state: use defaults + derived counters
          setSubjects(initialSubjects);
          countersRef.current = initialCounters;
        }
      } catch (e) {
        console.warn('[flashcardStore] hydrate failed', e);
        countersRef.current = initialCounters;
      } finally {
        if (!cancelled) setHydrated(true);
      }
    };

    hydrate();
    return () => {
      cancelled = true;
    };
  }, [initialCounters]);

  // Persist on change (after hydration)
  useEffect(() => {
    if (!hydrated) return;

    const persist = async () => {
      try {
        await AsyncStorage.setItem(STORAGE_KEY_SUBJECTS, JSON.stringify(subjects));
        await AsyncStorage.setItem(
          STORAGE_KEY_COUNTERS,
          JSON.stringify(countersRef.current)
        );
      } catch (e) {
        console.warn('[flashcardStore] persist failed', e);
      }
    };

    persist();
  }, [subjects, hydrated]);

  const addSubject = useCallback((title: string, colorIndex: number) => {
    const id = String(++countersRef.current.subjectIdCounter);
    setSubjects(prev => [
      ...prev,
      {
        id,
        title: title.toUpperCase(),
        color: SUBJECT_COLORS[colorIndex % SUBJECT_COLORS.length],
        lessons: [],
      },
    ]);
  }, []);


  const deleteSubject = useCallback((subjectId: string) => {
    setSubjects(prev => prev.filter(s => s.id !== subjectId));
  }, []);

  const addLesson = useCallback((subjectId: string, title: string) => {
    const id = String(++countersRef.current.lessonIdCounter);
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
    const id = String(++countersRef.current.cardIdCounter);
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


  const addCards = useCallback((
    subjectId: string,
    lessonId: string,
    cards: { question: string; answer: string }[]
  ) => {
    setSubjects(prev =>
      prev.map(s =>
        s.id === subjectId
          ? {
              ...s,
              lessons: s.lessons.map(l =>
                l.id === lessonId
                  ? {
                      ...l,
                      cards: [
                        ...l.cards,
                        ...cards.map(c => ({
                          id: String(++countersRef.current.cardIdCounter),
                          ...c,
                        })),
                      ],
                    }
                  : l
              ),
            }
          : s
      )
    );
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

