'use client';

// Trigger Vercel rebuild to apply Next.js framework settings

import React, { useEffect, useState } from 'react';
import { useStory } from '@/context/StoryContext';
import { useLanguage } from '@/context/LanguageContext';
import { FullscreenCanvas } from '@/components/canvas/FullscreenCanvas';
import { LanguagePicker } from '@/components/hud/LanguagePicker';
import { LogConsole } from '@/components/hud/LogConsole';
import { DialogueCore } from '@/components/hud/DialogueCore';
import { CustomCursor } from '@/components/hud/CustomCursor';
import { Terminal, MessageSquareCode, Shield, Award, TrendingUp, Cpu, Network, ArrowDown, Sparkles } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';

export default function Home() {
  const { t } = useLanguage();
  const {
    isConsoleOpen,
    setIsConsoleOpen,
    isDialogueOpen,
    setIsDialogueOpen,
    activeAchievement,
    setActiveAchievement
  } = useStory();
  
  const [mounted, setMounted] = useState(false);
  const [activeChapter, setActiveChapter] = useState(1);
  const [isBooting, setIsBooting] = useState(true);
  const [bootProgress, setBootProgress] = useState(0);
  const [bootLogs, setBootLogs] = useState<string[]>([]);

  // Artificial booting sequence
  useEffect(() => {
    const timer = setTimeout(() => setMounted(true), 0);
    
    let interval: NodeJS.Timeout | undefined;
    if (isBooting) {
      const logs = [
        'INITIALIZING CYBER CORE...',
        'CONNECTING NEURAL PATHWAYS...',
        'ESTABLISHING ENCRYPTED DATAFRAMES...',
        'OPTIMIZING COMPILING SHADERS...',
        'SYNCHRONIZING ZERO-G ENVIRONMENT...',
        'BOOT PROCESS COMPLETED SECURELY.'
      ];
      
      let currentProgress = 0;
      let logIndex = 0;
      
      interval = setInterval(() => {
        currentProgress += Math.floor(Math.random() * 8) + 4;
        if (currentProgress >= 100) {
          currentProgress = 100;
          if (interval) clearInterval(interval);
          setTimeout(() => setIsBooting(false), 600);
        }
        setBootProgress(currentProgress);
        
        // Add log messages based on progress
        const logIdx = Math.floor((currentProgress / 100) * logs.length);
        if (logIdx > logIndex && logs[logIndex]) {
          setBootLogs((prev) => [...prev, logs[logIndex]]);
          logIndex = logIdx;
        }
      }, 80);
    }
    
    return () => {
      clearTimeout(timer);
      if (interval) clearInterval(interval);
    };
  }, [isBooting]);

  useEffect(() => {
    if (!mounted || isBooting) return;

    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            const id = entry.target.id;
            const index = parseInt(id.replace('chapter-', ''), 10);
            if (!isNaN(index)) {
              setActiveChapter(index);
            }
          }
        });
      },
      { threshold: 0.4 } // Slightly lower threshold for faster transition triggers
    );

    for (let i = 1; i <= 8; i++) {
      const el = document.getElementById(`chapter-${i}`);
      if (el) observer.observe(el);
    }

    return () => observer.disconnect();
  }, [mounted, isBooting]);

  if (!mounted) return null;

  return (
    <main className="min-h-screen bg-black text-white font-sans selection:bg-accent selection:text-black relative overflow-x-hidden">
      {/* Booting Terminal Loading Overlay */}
      <AnimatePresence>
        {isBooting && (
          <motion.div
            initial={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.6, ease: 'easeInOut' }}
            className="fixed inset-0 bg-[#02040a] z-50 flex flex-col justify-center items-center font-mono p-6"
          >
            <div className="max-w-md w-full space-y-6">
              <div className="flex items-center space-x-2 text-accent">
                <Terminal className="w-5 h-5 animate-pulse" />
                <span className="text-[10px] tracking-[0.3em] font-bold">SYSTEM BOOT CHECK</span>
              </div>
              
              {/* Boot Log Terminal Screen */}
              <div className="bg-black/80 border border-white/5 p-4 rounded-lg h-40 overflow-y-auto text-[10px] text-white/40 space-y-1">
                {bootLogs.map((log, idx) => (
                  <div key={idx} className="flex items-center space-x-1.5">
                    <span className="text-accent">&gt;</span>
                    <span>{log}</span>
                  </div>
                ))}
                <div className="w-1.5 h-3 bg-accent animate-pulse inline-block" />
              </div>
              
              {/* Progress bar */}
              <div className="space-y-1.5">
                <div className="flex justify-between text-[10px] text-white/50">
                  <span>LOADING PROCEDURAL WORLD...</span>
                  <span className="text-accent font-bold">{bootProgress}%</span>
                </div>
                <div className="h-1 bg-white/5 w-full rounded-full overflow-hidden border border-white/5">
                  <motion.div
                    className="h-full bg-accent"
                    style={{ width: `${bootProgress}%` }}
                    transition={{ ease: 'easeOut' }}
                  />
                </div>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Magnetic Trailing Custom Cursor */}
      <CustomCursor />

      {/* Floating HUD Language Picker & Drawer Toggles */}
      <div className="fixed top-6 right-6 md:right-12 z-40 flex items-center space-x-3">
        <LanguagePicker />
        <button
          onClick={() => setIsConsoleOpen(!isConsoleOpen)}
          className="p-2.5 rounded-full border border-white/10 bg-navy/60 backdrop-blur-md hover:border-accent/80 hover:text-accent hover:shadow-[0_0_15px_rgba(0,240,255,0.2)] transition-all cursor-pointer"
          title="Terminal (⌘K)"
        >
          <Terminal className="w-4 h-4" />
        </button>
        <button
          onClick={() => setIsDialogueOpen(!isDialogueOpen)}
          className="p-2.5 rounded-full border border-white/10 bg-navy/60 backdrop-blur-md hover:border-accent/80 hover:text-accent hover:shadow-[0_0_15px_rgba(0,240,255,0.2)] transition-all cursor-pointer"
          title="Dialogue Assistant"
        >
          <MessageSquareCode className="w-4 h-4" />
        </button>
      </div>

      {/* Telemetry Header */}
      <div className="fixed top-6 left-6 md:left-12 z-30 flex items-center space-x-3 font-mono text-[9px] text-white/30 tracking-[0.25em] select-none pointer-events-none">
        <span className="text-accent animate-pulse">● CORE RENDERING ACTIVE</span>
        <span>|</span>
        <span>CHAPTER {activeChapter} / 8</span>
      </div>

      {/* Togglable Interactive Drawers */}
      <LogConsole />
      <DialogueCore />

      {/* Fullscreen 3D WebGL Camera Corridor shaft */}
      <FullscreenCanvas activeChapter={activeChapter} />

      {/* Fullscreen viewports stack */}
      <div className="relative z-10 w-full">
        
        {/* CHAPTER 1: ORIGIN (Hero Intro) */}
        <section
          id="chapter-1"
          className="min-h-screen w-full flex flex-col justify-center px-6 md:px-12 lg:px-24 relative"
        >
          <div className="max-w-2xl glass-panel p-8 md:p-10 rounded-2xl border border-accent/15 space-y-6 relative overflow-hidden">
            {/* Ambient visual badge */}
            <div className="absolute top-0 right-0 w-24 h-24 bg-accent/5 rounded-full blur-2xl pointer-events-none" />
            <span className="text-[9px] font-mono text-accent tracking-[0.25em] uppercase">CHAPTER I: ORIGIN</span>
            <h1 className="text-4xl md:text-6xl font-extrabold tracking-tight bg-gradient-to-r from-white via-white to-accent bg-clip-text text-transparent">{t.hero.title}</h1>
            <p className="text-xs font-mono text-accent/85 tracking-widest uppercase">{t.hero.subtitle}</p>
            <p className="text-sm md:text-base text-white/70 font-light leading-relaxed">{t.hero.statement}</p>
            <div className="flex items-center space-x-2 text-white/40 text-xs font-mono pt-4 animate-bounce">
              <ArrowDown className="w-4 h-4 text-accent animate-pulse" />
              <span>SCROLL TO DESCEND</span>
            </div>
          </div>
        </section>

        {/* CHAPTER 2: BUILDER (IT / Programming) */}
        <section
          id="chapter-2"
          className="min-h-screen w-full flex flex-col justify-center px-6 md:px-12 lg:px-24 relative"
        >
          <div className="max-w-2xl glass-panel p-8 md:p-10 rounded-2xl border border-accent/15 space-y-6">
            <span className="text-[9px] font-mono text-accent tracking-[0.25em] uppercase">CHAPTER II: BUILDER</span>
            <h2 className="text-3xl md:text-5xl font-bold tracking-tight text-white">{t.projects.name}</h2>
            <p className="text-xs text-accent font-mono uppercase">{t.projects.tagline}</p>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-xs text-white/60 leading-relaxed font-light">
              <div className="space-y-2">
                <p className="border-l-2 border-accent/40 pl-3">{t.projects.problem}</p>
                <p className="border-l-2 border-accent/40 pl-3">{t.projects.idea}</p>
              </div>
              <div className="space-y-2 bg-navy/40 p-4 rounded-xl border border-white/5 font-mono text-[11px] leading-relaxed">
                <p className="text-accent">{t.projects.tech}</p>
                <p className="text-white/80">{t.projects.result}</p>
              </div>
            </div>
          </div>
        </section>

        {/* CHAPTER 3: CYBERSECURITY (Server Fortress) */}
        <section
          id="chapter-3"
          className="min-h-screen w-full flex flex-col justify-center px-6 md:px-12 lg:px-24 relative"
        >
          <div className="max-w-2xl glass-panel p-8 md:p-10 rounded-2xl border border-accent/15 space-y-6">
            <span className="text-[9px] font-mono text-accent tracking-[0.25em] uppercase">CHAPTER III: CYBERSECURITY</span>
            <div className="flex items-center space-x-3 text-accent mb-2">
              <Shield className="w-6 h-6 text-accent" />
              <h2 className="text-2xl md:text-4xl font-bold text-white">{t.security.title}</h2>
            </div>
            <p className="text-xs font-mono text-accent/80 italic">{t.security.quote}</p>
            <p className="text-xs md:text-sm text-white/70 leading-relaxed font-light">{t.security.description}</p>
            
            {/* Shield Points */}
            <div className="flex flex-wrap gap-2 pt-2">
              {t.security.points.map((pt, i) => (
                <span key={i} className="px-3 py-1.5 rounded-lg bg-white/5 border border-white/10 text-[10px] text-white/70 hover:border-accent/45 hover:text-white transition-all">
                  {pt}
                </span>
              ))}
            </div>
            <div className="flex items-center space-x-2 text-[10px] font-mono text-accent/80 bg-accent/5 p-2 rounded-lg border border-accent/10 self-start">
              <Sparkles className="w-3.5 h-3.5" />
              <span>TAP CORE CORE TO DETONATE QUANTUM SHIELD</span>
            </div>
          </div>
        </section>

        {/* CHAPTER 4: AI & ROBOTICS (Laboratory) */}
        <section
          id="chapter-4"
          className="min-h-screen w-full flex flex-col justify-center px-6 md:px-12 lg:px-24 relative"
        >
          <div className="max-w-2xl glass-panel p-8 md:p-10 rounded-2xl border border-accent/15 space-y-6">
            <span className="text-[9px] font-mono text-accent tracking-[0.25em] uppercase">CHAPTER IV: AI & NEURALS</span>
            <div className="flex items-center space-x-3 text-accent mb-2">
              <Cpu className="w-6 h-6" />
              <h2 className="text-2xl md:text-4xl font-bold text-white">{t.skills.title}</h2>
            </div>
            <div className="grid grid-cols-2 gap-6 text-xs font-light text-white/70">
              <div className="space-y-2">
                <h4 className="text-accent font-mono text-[10px] uppercase tracking-wider">{t.skills.dev.name}</h4>
                <p className="leading-relaxed">{t.skills.dev.items.join(', ')}</p>
              </div>
              <div className="space-y-2">
                <h4 className="text-accent font-mono text-[10px] uppercase tracking-wider">{t.skills.sec.name}</h4>
                <p className="leading-relaxed">{t.skills.sec.items.join(', ')}</p>
              </div>
            </div>
          </div>
        </section>

        {/* CHAPTER 5: FINANCE (Expected Value) */}
        <section
          id="chapter-5"
          className="min-h-screen w-full flex flex-col justify-center px-6 md:px-12 lg:px-24 relative"
        >
          <div className="max-w-2xl glass-panel p-8 md:p-10 rounded-2xl border border-accent/15 space-y-6">
            <span className="text-[9px] font-mono text-accent tracking-[0.25em] uppercase">CHAPTER V: EXPECTANCY MATH</span>
            <div className="flex items-center space-x-3 text-accent mb-2">
              <TrendingUp className="w-6 h-6" />
              <h2 className="text-2xl md:text-4xl font-bold text-white">{t.fx701.title}</h2>
            </div>
            <p className="text-xs font-mono text-accent bg-black/60 p-3 rounded-lg border border-accent/25 box-glow text-center">{t.fx701.formula}</p>
            <p className="text-xs md:text-sm text-white/70 leading-relaxed font-light">{t.fx701.description}</p>
          </div>
        </section>

        {/* CHAPTER 6: LOGISTICS (Global Operations) */}
        <section
          id="chapter-6"
          className="min-h-screen w-full flex flex-col justify-center px-6 md:px-12 lg:px-24 relative"
        >
          <div className="max-w-2xl glass-panel p-8 md:p-10 rounded-2xl border border-accent/15 space-y-6">
            <span className="text-[9px] font-mono text-accent tracking-[0.25em] uppercase">CHAPTER VI: GLOBAL OPERATIONS</span>
            <div className="flex items-center space-x-3 text-accent mb-2">
              <Network className="w-6 h-6" />
              <h2 className="text-2xl md:text-4xl font-bold text-white">{t.business.title}</h2>
            </div>
            <p className="text-xs md:text-sm text-white/70 leading-relaxed font-light">{t.business.description}</p>
          </div>
        </section>

        {/* CHAPTER 7: ARCHIVE (Museum Hall) */}
        <section
          id="chapter-7"
          className="min-h-screen w-full flex flex-col justify-center px-6 md:px-12 lg:px-24 relative"
        >
          <div className="max-w-3xl glass-panel p-8 md:p-10 rounded-2xl border border-accent/15 space-y-6">
            <span className="text-[9px] font-mono text-accent tracking-[0.25em] uppercase">CHAPTER VII: SYSTEM METRICS</span>
            <div className="flex items-center space-x-3 text-accent mb-2">
              <Award className="w-6 h-6" />
              <h2 className="text-2xl md:text-4xl font-bold text-white">{t.achievements.title}</h2>
            </div>
            
            {/* Interactive Achievements Timeline Grid */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {t.achievements.list.map((ac, idx) => {
                const isActive = activeAchievement === idx;
                return (
                  <button
                    key={idx}
                    onMouseEnter={() => setActiveAchievement(idx)}
                    onClick={() => setActiveAchievement(idx)}
                    className={`text-left p-4 rounded-xl border transition-all duration-300 cursor-pointer ${
                      isActive
                        ? 'bg-accent/10 border-accent text-white shadow-[0_0_15px_rgba(0,240,255,0.25)]'
                        : 'bg-navy/35 border-white/5 text-white/50 hover:border-white/20 hover:text-white/80'
                    }`}
                  >
                    <div className="flex items-center justify-between mb-1">
                      <h4 className={`font-mono text-xs font-bold ${isActive ? 'text-accent' : 'text-white'}`}>
                        {ac.title}
                      </h4>
                      {isActive && (
                        <span className="text-[8px] bg-accent/20 text-accent px-1.5 py-0.5 rounded font-mono">
                          ACTIVE CORE
                        </span>
                      )}
                    </div>
                    <p className="text-xs font-light leading-relaxed">{ac.desc}</p>
                  </button>
                );
              })}
            </div>
          </div>
        </section>

        {/* CHAPTER 8: FUTURE (Horizon Portal) */}
        <section
          id="chapter-8"
          className="min-h-screen w-full flex flex-col justify-center px-6 md:px-12 lg:px-24 relative"
        >
          <div className="max-w-2xl glass-panel p-8 md:p-10 border border-accent/25 bg-accent/5 rounded-2xl space-y-6">
            <span className="text-[9px] font-mono text-accent tracking-[0.25em] uppercase">CHAPTER VIII: THE HORIZON</span>
            <h2 className="text-2xl md:text-4xl font-bold text-accent">{t.future.title}</h2>
            <p className="text-xs md:text-sm text-white/80 leading-relaxed font-light">{t.future.description}</p>
            <div className="border-t border-accent/20 pt-4 flex flex-col space-y-3">
              <span className="text-[10px] text-white/40 uppercase font-mono">{t.contact.tagline}</span>
              <a
                href={`mailto:${t.contact.email}`}
                className="inline-block self-start px-6 py-2 rounded-full bg-white text-black font-semibold text-xs hover:bg-accent hover:text-black transition-all cursor-pointer font-mono"
              >
                {t.contact.email}
              </a>
            </div>
          </div>
        </section>

      </div>
    </main>
  );
}
