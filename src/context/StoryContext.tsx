'use client';

import React, { createContext, useContext, useState, ReactNode } from 'react';

interface StoryContextProps {
  activeChapter: number;
  setActiveChapter: React.Dispatch<React.SetStateAction<number>>;
  isUnlocked: boolean;
  setIsUnlocked: React.Dispatch<React.SetStateAction<boolean>>;
  isConsoleOpen: boolean;
  setIsConsoleOpen: React.Dispatch<React.SetStateAction<boolean>>;
  isDialogueOpen: boolean;
  setIsDialogueOpen: React.Dispatch<React.SetStateAction<boolean>>;
  scrollProgress: number;
  setScrollProgress: React.Dispatch<React.SetStateAction<number>>;
  activeAchievement: number;
  setActiveAchievement: React.Dispatch<React.SetStateAction<number>>;
}

const StoryContext = createContext<StoryContextProps | undefined>(undefined);

export const StoryProvider: React.FC<{ children: ReactNode }> = ({ children }) => {
  const [activeChapter, setActiveChapter] = useState<number>(1);
  const [isUnlocked, setIsUnlocked] = useState<boolean>(true);
  const [isConsoleOpen, setIsConsoleOpen] = useState<boolean>(false);
  const [isDialogueOpen, setIsDialogueOpen] = useState<boolean>(false);
  const [scrollProgress, setScrollProgress] = useState<number>(0);
  const [activeAchievement, setActiveAchievement] = useState<number>(0);

  return (
    <StoryContext.Provider
      value={{
        activeChapter,
        setActiveChapter,
        isUnlocked,
        setIsUnlocked,
        isConsoleOpen,
        setIsConsoleOpen,
        isDialogueOpen,
        setIsDialogueOpen,
        scrollProgress,
        setScrollProgress,
        activeAchievement,
        setActiveAchievement
      }}
    >
      {children}
    </StoryContext.Provider>
  );
};

export const useStory = () => {
  const context = useContext(StoryContext);
  if (!context) {
    throw new Error('useStory must be used within a StoryProvider');
  }
  return context;
};
