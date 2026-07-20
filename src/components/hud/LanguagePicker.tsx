'use client';

import React from 'react';
import { useStory } from '@/context/StoryContext';
import { useLanguage, Language } from '@/context/LanguageContext';

export const LanguagePicker: React.FC = () => {
  const { isUnlocked } = useStory();
  const { language, setLanguage } = useLanguage();

  if (!isUnlocked) return null;

  const langs: Language[] = ['EN', 'RU', 'UZ'];

  return (
    <div className="flex items-center space-x-2.5 font-mono text-[9px] select-none">
      {langs.map((lang) => {
        const isCurrent = language === lang;
        return (
          <button
            key={lang}
            onClick={() => setLanguage(lang)}
            className={`transition-all duration-300 border-b pb-0.5 tracking-widest cursor-pointer ${
              isCurrent
                ? 'text-accent border-accent font-semibold glow-accent'
                : 'text-white/40 border-transparent hover:text-white'
            }`}
          >
            {lang}
          </button>
        );
      })}
    </div>
  );
};
