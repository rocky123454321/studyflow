import React, { createContext, useContext, ReactNode } from 'react';
import { useFlashcardStore } from '../stores/flashcardStore';

type StoreType = ReturnType<typeof useFlashcardStore>;
const FlashcardContext = createContext<StoreType | null>(null);

export function FlashcardProvider({ children }: { children: ReactNode }) {
  const store = useFlashcardStore();
  return (
    <FlashcardContext.Provider value={store}>
      {children}
    </FlashcardContext.Provider>
  );
}

export function useFlashcards() {
  const ctx = useContext(FlashcardContext);
  if (!ctx) throw new Error('useFlashcards must be used within FlashcardProvider');
  return ctx;
}