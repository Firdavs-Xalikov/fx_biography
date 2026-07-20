'use client';

import React, { useState, useRef, useEffect } from 'react';
import { useStory } from '@/context/StoryContext';
import { useLanguage } from '@/context/LanguageContext';
import { useDiaryCommands, ConsoleOutputLine } from '@/hooks/useDiaryCommands';
import { motion, AnimatePresence } from 'framer-motion';
import { Terminal, X, CornerDownLeft } from 'lucide-react';

export const LogConsole: React.FC = () => {
  const { isConsoleOpen, setIsConsoleOpen } = useStory();
  const { t } = useLanguage();
  const { handleCommand } = useDiaryCommands();

  const [inputVal, setInputVal] = useState('');
  const [history, setHistory] = useState<ConsoleOutputLine[]>([
    { text: 'FX ARCHIVAL JOURNAL INTERFACE v2.1 (TYPE: help)', type: 'system' }
  ]);

  const outputRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (isConsoleOpen) {
      setTimeout(() => inputRef.current?.focus(), 100);
    }
  }, [isConsoleOpen]);

  useEffect(() => {
    if (outputRef.current) {
      outputRef.current.scrollTop = outputRef.current.scrollHeight;
    }
  }, [history]);

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      // Toggle console shell modal on Command/Ctrl + K
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        setIsConsoleOpen((prev) => !prev);
      }
      if (e.key === 'Escape' && isConsoleOpen) {
        setIsConsoleOpen(false);
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isConsoleOpen, setIsConsoleOpen]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const cmd = inputVal.trim();
    if (!cmd) return;

    if (cmd.toLowerCase() === 'clear') {
      setHistory([]);
      setInputVal('');
      return;
    }

    const res = handleCommand(cmd);
    setHistory((prev) => [...prev, ...res]);
    setInputVal('');
  };

  return (
    <>
      {/* Floating Toggle Button */}
      <button
        onClick={() => setIsConsoleOpen(!isConsoleOpen)}
        className="fixed top-6 left-6 md:left-10 z-40 flex items-center space-x-2 px-3 py-1.5 border border-white/20 hover:border-accent hover:text-accent font-mono text-[9px] tracking-[0.2em] bg-black/60 backdrop-blur-md transition-all duration-300 cursor-pointer"
      >
        <Terminal className="w-3.5 h-3.5" />
        <span className="hidden sm:inline">JOURNAL CONSOLE</span>
      </button>

      {/* Slide down Terminal Overlay */}
      <AnimatePresence>
        {isConsoleOpen && (
          <motion.div
            initial={{ y: '-100%' }}
            animate={{ y: 0 }}
            exit={{ y: '-100%' }}
            transition={{ type: 'spring', damping: 25, stiffness: 180 }}
            className="fixed top-0 left-0 right-0 h-[60vh] z-50 bg-black/95 border-b border-accent/20 font-mono text-xs px-6 py-8 flex flex-col justify-between shadow-[0_10px_45px_rgba(0,0,0,0.85)] scanlines"
          >
            {/* Backdrop Grid */}
            <div className="absolute inset-0 digital-grid opacity-15 pointer-events-none" />

            {/* Header */}
            <div className="relative z-10 flex items-center justify-between border-b border-white/10 pb-4 mb-4 select-none">
              <div className="flex items-center space-x-2">
                <Terminal className="w-4 h-4 text-accent animate-pulse" />
                <span className="text-[10px] text-accent font-bold tracking-[0.25em]">{t.console.trigger}</span>
              </div>
              <button
                onClick={() => setIsConsoleOpen(false)}
                className="text-white/40 hover:text-accent transition-colors cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            {/* Output screen */}
            <div
              ref={outputRef}
              className="relative z-10 flex-1 overflow-y-auto space-y-2 mb-6 pr-2 scrollbar-thin scrollbar-thumb-accent/20"
            >
              {history.map((line, idx) => {
                let colorClass = 'text-white';
                if (line.type === 'input') colorClass = 'text-accent/80';
                if (line.type === 'error') colorClass = 'text-red-400 font-semibold';
                if (line.type === 'system') colorClass = 'text-accent font-semibold';
                if (line.type === 'output') colorClass = 'text-white/80';

                return (
                  <div key={idx} className={`whitespace-pre-wrap leading-relaxed ${colorClass}`}>
                    {line.text}
                  </div>
                );
              })}
            </div>

            {/* Input Form */}
            <form
              onSubmit={handleSubmit}
              className="relative z-10 flex items-center border border-white/10 bg-black/40 px-3 py-2 focus-within:border-accent/40"
            >
              <span className="text-accent mr-2.5">archive-shell:~$</span>
              <input
                ref={inputRef}
                type="text"
                value={inputVal}
                onChange={(e) => setInputVal(e.target.value)}
                placeholder={t.console.placeholder}
                className="flex-1 bg-transparent border-none outline-none text-white placeholder-white/30"
                autoComplete="off"
                autoCorrect="off"
                autoCapitalize="off"
                spellCheck={false}
              />
              <button
                type="submit"
                className="text-white/40 hover:text-accent cursor-pointer"
                aria-label="Submit command"
              >
                <CornerDownLeft className="w-4 h-4" />
              </button>
            </form>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
};
