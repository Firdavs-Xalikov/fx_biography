'use client';

import React, { useState, useRef, useEffect } from 'react';
import { useStory } from '@/context/StoryContext';
import { useLanguage } from '@/context/LanguageContext';
import { motion, AnimatePresence } from 'framer-motion';
import { Bot, User, X, Send, MessageSquareText } from 'lucide-react';

interface DialogueMessage {
  sender: 'user' | 'bot';
  text: string;
}

export const DialogueCore: React.FC = () => {
  const { isDialogueOpen, setIsDialogueOpen } = useStory();
  const { language, t } = useLanguage();
  const [messages, setMessages] = useState<DialogueMessage[]>([]);
  const [inputValue, setInputValue] = useState('');
  const [isTyping, setIsTyping] = useState(false);

  const suggestedPrompts = language === 'RU'
    ? ["Кто Фирдавс?", "Что такое ReadForge.uz?", "Объясни FX_701"]
    : language === 'UZ'
    ? ["Firdavs kim?", "ReadForge.uz nima?", "FX_701 nima?"]
    : ["Who is Firdavs?", "What is ReadForge.uz?", "Explain FX_701"];

  const messagesEndRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const timeoutId = setTimeout(() => {
      setMessages([
        { sender: 'bot', text: t.dialogue.defaultResponse }
      ]);
    }, 0);
    return () => clearTimeout(timeoutId);
  }, [t.dialogue.defaultResponse]);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages]);

  const getAIResponse = (query: string): string => {
    const q = query.toLowerCase();

    if (language === 'RU') {
      if (q.includes('кто') || q.includes('кто такой') || q.includes('firdavs') || q.includes('фирдавс')) {
        return 'Фирдавс Халиков — это инженер-программист, который не просто пишет код, а стремится понять суть систем. Его движет глубокое любопытство, стремление к безопасности и вера в то, что технологии должны решать реальные человеческие задачи.';
      }
      if (q.includes('движет') || q.includes('философ') || q.includes('ценност')) {
        return 'Его философия проста: ценность важнее красивых эффектов, а безопасность — это основа цифрового уважения к людям. Он строит архитектуры с расчетом на развитие и устойчивость к сбоям.';
      }
      if (q.includes('readforge') || q.includes('ридфордж')) {
        return 'ReadForge.uz — это проект, созданный для решения реальной боли: медленного рендеринга текстов в образовательных хабах. Фирдавс оптимизировал его до скорости загрузки менее 15мс, доказав ценность легковесного кода.';
      }
      if (q.includes('fx_701') || q.includes('fx701')) {
        return 'FX_701 — это его система борьбы с эмоциональными искажениями. Используя строгий расчет математического ожидания, Фирдавс принимает рациональные решения как в торговле, так и при проектировании софта.';
      }
      return 'Я могу подробнее раскрыть ценности Фирдавса, историю ReadForge.uz, философию безопасности или математический подход FX_701. Задайте любой вопрос.';
    } else if (language === 'UZ') {
      if (q.includes('kim') || q.includes('who') || q.includes('firdavs')) {
        return 'Firdavs Xalikov — shunchaki dasturchi emas, u tizimlar mohiyatini tushunishga intiluvchi muhandis. Uni cheksiz qiziquvchanlik, xavfsizlikka bo\'lgan intilish va texnologiya odamlarga xizmat qilishi kerakligi haqidagi qarashlar boshqaradi.';
      }
      if (q.includes('harakat') || q.includes('falsafa') || q.includes('qarash')) {
        return 'Uning falsafasi oddiy: vizual chiroydan ko\'ra tizim qiymati muhimroq, xavfsizlik esa inson daxlsizligini hurmat qilish demakdir. U rivojlanishga va xatolarga chidamli tizimlar quradi.';
      }
      if (q.includes('readforge') || q.includes('mutolaa')) {
        return 'ReadForge.uz — ta\'lim tizimidagi mutolaa yuklamasini kamaytirish uchun qurilgan platforma. Firdavs uni 15ms dan kam vaqtda yuklanadigan qilib optimallashtirdi, bu yengil kod yozish yondashuvining natijasidir.';
      }
      if (q.includes('fx_701') || q.includes('fx701')) {
        return 'FX_701 — qarorlar qabul qilishda his-tuyg\'ulardan voz kechib, ehtimollik va matematik kutilmalarga tayanadigan shaxsiy intizom tizimidir.';
      }
      return 'Men sizga Firdavsning qadriyatlari, ReadForge.uz loyihasi, xavfsizlik qarashlari yoki FX_701 risk tahlili haqida gapirib bera olaman. Savolingizni yo\'llang.';
    } else {
      if (q.includes('who') || q.includes('firdavs') || q.includes('identity')) {
        return 'Firdavs Xalikov is not just a software developer; he is an engineer searching for the core principles of systems. He is driven by structural curiosity, security ethics, and a belief that code must solve real human needs.';
      }
      if (q.includes('drive') || q.includes('philosophy') || q.includes('value')) {
        return 'His philosophy centers around meaning: security is a form of digital respect for users, and architectures must be built to handle failures gracefully. He prefers lean, performance-first implementations over decorative fluff.';
      }
      if (q.includes('readforge')) {
        return 'ReadForge.uz was built to address rendering delays in digital books. Firdavs optimized its code to render texts in under 15ms, demonstrating the power of lightweight asset loading and custom server indexing.';
      }
      if (q.includes('fx_701') || q.includes('fx701') || q.includes('risk')) {
        return 'FX_701 is his personal framework to defeat emotional cognitive biases. By applying rigorous mathematical expectancy formulas, he makes balanced, data-driven engineering and operational decisions.';
      }
      return 'I can detail Firdavs\' personal journey, the logic of FX_701, the lightweight architecture of ReadForge.uz, or his security principles. Feel free to ask.';
    }
  };

  const handleSend = (text: string) => {
    const query = text.trim();
    if (!query) return;

    setMessages((prev) => [...prev, { sender: 'user', text: query }]);
    setInputValue('');
    setIsTyping(true);

    setTimeout(() => {
      const response = getAIResponse(query);
      setMessages((prev) => [...prev, { sender: 'bot', text: response }]);
      setIsTyping(false);
    }, 800);
  };

  return (
    <>
      {/* Floating Toggle Button */}
      <button
        onClick={() => setIsDialogueOpen(!isDialogueOpen)}
        className="fixed bottom-6 right-6 md:right-12 z-40 flex items-center space-x-2 px-3 py-1.5 border border-white/20 hover:border-accent hover:text-accent font-mono text-[9px] tracking-[0.2em] bg-black/60 backdrop-blur-md transition-all duration-300 cursor-pointer"
      >
        <MessageSquareText className="w-3.5 h-3.5" />
        <span className="hidden sm:inline">DIALOGUE CORE</span>
      </button>

      {/* Slide-out Drawer Panel */}
      <AnimatePresence>
        {isDialogueOpen && (
          <motion.div
            initial={{ x: '100%' }}
            animate={{ x: 0 }}
            exit={{ x: '100%' }}
            transition={{ type: 'spring', damping: 25, stiffness: 180 }}
            className="fixed top-0 right-0 h-full w-full sm:w-[420px] z-50 bg-black/95 border-l border-accent/20 flex flex-col justify-between shadow-[-10px_0_45px_rgba(0,0,0,0.85)] scanlines font-mono"
          >
            {/* Header */}
            <div className="relative z-10 flex items-center justify-between border-b border-white/10 p-6 select-none bg-navy/20">
              <div className="flex items-center space-x-2">
                <Bot className="w-4 h-4 text-accent" />
                <span className="text-[10px] text-accent font-bold tracking-[0.25em]">{t.dialogue.title}</span>
              </div>
              <button
                onClick={() => setIsDialogueOpen(false)}
                className="text-white/40 hover:text-accent transition-colors cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            {/* Chat Messages */}
            <div className="relative z-10 flex-1 overflow-y-auto p-6 space-y-4 pr-4 scrollbar-thin scrollbar-thumb-accent/20">
              {messages.map((msg, idx) => (
                <div
                  key={idx}
                  className={`flex ${msg.sender === 'user' ? 'justify-end' : 'justify-start'}`}
                >
                  <div
                    className={`max-w-[85%] rounded-none px-4 py-3 text-[11px] leading-relaxed flex items-start space-x-2.5 ${
                      msg.sender === 'user'
                        ? 'bg-accent/10 border border-accent/35 text-white'
                        : 'bg-navy/35 border border-white/10 text-white/80'
                    }`}
                  >
                    <div className="mt-0.5">
                      {msg.sender === 'user' ? (
                        <User className="w-3.5 h-3.5 text-accent" />
                      ) : (
                        <Bot className="w-3.5 h-3.5 text-soft-gray" />
                      )}
                    </div>
                    <div>{msg.text}</div>
                  </div>
                </div>
              ))}

              {isTyping && (
                <div className="flex justify-start">
                  <div className="bg-navy/35 border border-white/10 rounded-none px-4 py-3 text-[11px] flex items-center space-x-1.5 text-white/60">
                    <span className="w-1.5 h-1.5 bg-accent rounded-full animate-bounce" style={{ animationDelay: '0ms' }} />
                    <span className="w-1.5 h-1.5 bg-accent rounded-full animate-bounce" style={{ animationDelay: '150ms' }} />
                    <span className="w-1.5 h-1.5 bg-accent rounded-full animate-bounce" style={{ animationDelay: '300ms' }} />
                  </div>
                </div>
              )}
              <div ref={messagesEndRef} />
            </div>

            {/* Suggested prompts */}
            <div className="relative z-10 px-6 pb-2 select-none">
              <div className="flex flex-wrap gap-2">
                {suggestedPrompts.map((sug, i) => (
                  <button
                    key={i}
                    onClick={() => handleSend(sug)}
                    className="text-[9px] text-white/50 border border-white/15 bg-white/5 px-2.5 py-1 hover:border-accent hover:text-accent hover:bg-accent/5 transition-all duration-300 cursor-pointer"
                  >
                    {sug}
                  </button>
                ))}
              </div>
            </div>

            {/* Message input */}
            <div className="relative z-10 p-6 border-t border-white/10 bg-navy/10">
              <form
                onSubmit={(e) => {
                  e.preventDefault();
                  handleSend(inputValue);
                }}
                className="flex items-center border border-white/10 bg-black/40 px-3 py-2 focus-within:border-accent/40"
              >
                <input
                  type="text"
                  value={inputValue}
                  onChange={(e) => setInputValue(e.target.value)}
                  placeholder={t.dialogue.placeholder}
                  className="flex-1 bg-transparent border-none outline-none text-white text-xs placeholder-white/30"
                  autoComplete="off"
                />
                <button
                  type="submit"
                  className="text-white/40 hover:text-accent cursor-pointer"
                  aria-label="Send message"
                >
                  <Send className="w-4 h-4" />
                </button>
              </form>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
};
