'use client';

import React, { createContext, useContext, useState, ReactNode } from 'react';

export type Language = 'EN' | 'RU' | 'UZ';

export interface Translations {
  hero: {
    title: string;
    subtitle: string;
    statement: string;
  };
  story: {
    title: string;
    milestones: {
      year: string;
      title: string;
      desc: string;
    }[];
  };
  skills: {
    title: string;
    dev: { name: string; items: string[] };
    sec: { name: string; items: string[] };
    des: { name: string; items: string[] };
    bus: { name: string; items: string[] };
  };
  projects: {
    title: string;
    featured: string;
    name: string;
    tagline: string;
    problem: string;
    idea: string;
    process: string;
    tech: string;
    result: string;
  };
  security: {
    title: string;
    quote: string;
    description: string;
    points: string[];
  };
  business: {
    title: string;
    description: string;
  };
  fx701: {
    title: string;
    formula: string;
    description: string;
  };
  achievements: {
    title: string;
    list: { title: string; desc: string }[];
  };
  future: {
    title: string;
    description: string;
  };
  contact: {
    title: string;
    tagline: string;
    email: string;
  };
  console: {
    trigger: string;
    placeholder: string;
    welcome: string;
  };
  dialogue: {
    trigger: string;
    title: string;
    placeholder: string;
    defaultResponse: string;
  };
}

const translations: Record<Language, Translations> = {
  EN: {
    hero: {
      title: "Firdavs Xalikov",
      subtitle: "Frontend Developer / Cybersecurity Explorer / Technology Creator",
      statement: "Building digital experiences, exploring cybersecurity, and creating solutions through technology."
    },
    story: {
      title: "My Story",
      milestones: [
        { year: "2023", title: "Started IT journey", desc: "Took my first steps into systems structure, exploring algorithms and early web foundations." },
        { year: "2024", title: "Milestones & Logistics", desc: "Admitted to the International Finance Lyceum. Achieved IELTS 6.5. Gained operational perspective through logistics algorithms." },
        { year: "2025-2026", title: "Advanced Engineering", desc: "Deep-diving into frontend architectures, cybersecurity protection layers, and building lightweight applications." },
        { year: "Future", title: "Global Technology Path", desc: "Targeting university, global collaborations, and designing distributed systems." }
      ]
    },
    skills: {
      title: "What I Learned",
      dev: { name: "Development", items: ["HTML", "CSS", "JavaScript", "React", "Next.js", "Node.js"] },
      sec: { name: "Cybersecurity", items: ["Web Security", "Network Protocols", "Security Mindset", "Auth Systems"] },
      des: { name: "Design", items: ["UI/UX Design", "Three.js", "Spline", "Interactive Motion"] },
      bus: { name: "Business", items: ["Entrepreneurship", "Logistics Algorithms", "Financial Analysis"] }
    },
    projects: {
      title: "Things I Built",
      featured: "FEATURED PROJECT",
      name: "ReadForge.uz",
      tagline: "Lightweight textbook engine designed to load fast.",
      problem: "Problem: Textbooks loaded slowly on older school monitors in Tashkent due to heavy layout containers.",
      idea: "Idea: Build a lightweight textbook parser designed for instant rendering.",
      process: "Process: Stripped styling frameworks, optimized text indices, and compressed server payloads.",
      tech: "Technology: React, Next.js, Webpack, Custom Server Indexes",
      result: "Result: Reduced paint times to under 15ms on low-end terminals."
    },
    security: {
      title: "Cybersecurity Mindset",
      quote: "\"Creating technology also means understanding how to protect it.\"",
      description: "Security is not a checkbox; it is the core of trust. I explore how web applications and networks can be protected from vulnerability points, building digital respect into logic layers.",
      points: [
        "Authentication & Session Integrity",
        "OWASP Top 10 mitigation strategies",
        "Secure request validation & headers"
      ]
    },
    business: {
      title: "Entrepreneurship & Logistics",
      description: "Business is just coding with physical variables. Moving cargo follows the exact same logical flows, routes, and optimizations as moving packets through database connections. By studying logistics and systems thinking, I build tools that map to real-world challenges."
    },
    fx701: {
      title: "FX_701 Expected Value",
      formula: "Expectancy = (Probability * Benefit) - (Risk * Cost)",
      description: "FX_701 is my quantitative decision-making compass. I apply mathematical probability and expected value algorithms to strip away fear and emotional bias during software architecture planning and quantitative analysis."
    },
    achievements: {
      title: "Achievements",
      list: [
        { title: "IELTS 6.5", desc: "Proof of persistent study and consistent preparation." },
        { title: "Finance Lyceum", desc: "Lyceum admission score, validating my mathematical focus." },
        { title: "Coding Certifications", desc: "Milestones in core programming modules." },
        { title: "Swimming Experience", desc: "Instilling daily discipline, consistency, and physical endurance." }
      ]
    },
    future: {
      title: "Future Vision",
      description: "The path is unfinished. I look toward university and a global career in technology as classrooms to study operations research, distributed data networks, and build solutions that serve millions."
    },
    contact: {
      title: "Continue the Journey",
      tagline: "I am always open to discuss engineering, logistics, and technology.",
      email: "firdavs.xalikovv@gmail.com"
    },
    console: {
      trigger: "SHELL CONSOLE",
      placeholder: "Query logs (e.g. whoami, help)...",
      welcome: "FX Archival Console. Type 'help' for instructions."
    },
    dialogue: {
      trigger: "AI ASSISTANT",
      title: "Dialogue Assistant Core",
      placeholder: "Inquire about Firdavs...",
      defaultResponse: "AI assistant online. Ask about Firdavs' stack, projects, security mindset, or future vision."
    }
  },
  RU: {
    hero: {
      title: "Фирдавс Халиков",
      subtitle: "Фронтенд Разработчик / Исследователь Безопасности / Создатель Технологий",
      statement: "Создаю цифровой опыт, изучаю веб-безопасность и разрабатываю технологические решения."
    },
    story: {
      title: "Моя История",
      milestones: [
        { year: "2023", title: "Начало пути в IT", desc: "Первые шаги в алгоритмах, веб-технологиях и структурировании кода." },
        { year: "2024", title: "Вехи развития", desc: "Поступление в лицей. Получение IELTS 6.5. Практическое понимание логистики через алгоритмы." },
        { year: "2025-2026", title: "Глубокая инженерия", desc: "Изучение фронтенд-архитектур, информационной защиты и оптимизации приложений." },
        { year: "Будущее", title: "Глобальный путь", desc: "Университет, международное сотрудничество и построение распределенных систем." }
      ]
    },
    skills: {
      title: "Что я изучил",
      dev: { name: "Разработка", items: ["HTML", "CSS", "JavaScript", "React", "Next.js", "Node.js"] },
      sec: { name: "Безопасность", items: ["Веб-безопасность", "Сетевые протоколы", "Защита данных", "Авторизация"] },
      des: { name: "Дизайн", items: ["UI/UX Дизайн", "Three.js", "Spline", "Интерактивная анимация"] },
      bus: { name: "Бизнес", items: ["Предпринимательство", "Логистические алгоритмы", "Финансовый анализ"] }
    },
    projects: {
      title: "То, что я создал",
      featured: "ИЗБРАННЫЙ ПРОЕКТ",
      name: "ReadForge.uz",
      tagline: "Легковесный движок для быстрого чтения книг.",
      problem: "Проблема: Учебники загружались слишком медленно на старых мониторах в школах Ташкента.",
      idea: "Идея: Написать легковесный парсер, ориентированный на мгновенный рендеринг.",
      process: "Процесс: Отказ от тяжелых фреймворков, оптимизация индексов и сжатие пакетов данных.",
      tech: "Технологии: React, Next.js, Webpack, Кастомная структура сервера",
      result: "Результат: Скорость рендеринга снижена до менее 15мс на слабых терминалах."
    },
    security: {
      title: "Информационная Защита",
      quote: "\"Создавать технологии также означает понимать, как их защитить.\"",
      description: "Безопасность — это не формальность; это основа доверия. Я изучаю способы защиты веб-приложений и сетей от уязвимостей, внедряя культуру защиты данных в код.",
      points: [
        "Целостность сессий и токенов авторизации",
        "Методы защиты от угроз OWASP Top 10",
        "Валидация запросов и безопасные заголовки"
      ]
    },
    business: {
      title: "Предпринимательство и Логистика",
      description: "Бизнес — это то же программирование, но физическими переменными. Перемещение грузов подчиняется тем же законам и путям, что и передача пакетов через базы данных. Изучая логистику, я учусь решать реальные проблемы."
    },
    fx701: {
      title: "Математика риска FX_701",
      formula: "Ожидание = (Вероятность * Пользу) - (Риск * Затраты)",
      description: "FX_701 — это мой компас для принятия решений. Я использую математическое ожидание, чтобы убрать эмоции при планировании архитектуры кода и анализе рисков."
    },
    achievements: {
      title: "Достижения",
      list: [
        { title: "IELTS 6.5", desc: "Результат настойчивости и регулярной подготовки." },
        { title: "Финансовый Лицей", desc: "Успешное поступление, подтвердившее упор на математику." },
        { title: "Сертификаты по коду", desc: "Подтверждение навыков в программировании." },
        { title: "Плавание", desc: "Развитие физической выносливости, дисциплины и регулярности." }
      ]
    },
    future: {
      title: "Будущее развитие",
      description: "Путь не закончен. Я рассматриваю университет как следующую ступень для глубокого изучения распределенных вычислений и создания масштабных систем."
    },
    contact: {
      title: "Продолжить путь",
      tagline: "Всегда открыт для обсуждения вопросов разработки, логистики и технологий.",
      email: "firdavs.xalikovv@gmail.com"
    },
    console: {
      trigger: "ОБОЛОЧКА",
      placeholder: "Запрос данных (например, help)...",
      welcome: "Архивная консоль FX. Введите 'help' для получения списка команд."
    },
    dialogue: {
      trigger: "ПОМОЩНИК",
      title: "ИИ Помощник",
      placeholder: "Вопрос о Фирдавсе...",
      defaultResponse: "Помощник активен. Спросите о проектах, философии разработки или планах Фирдавса."
    }
  },
  UZ: {
    hero: {
      title: "Firdavs Xalikov",
      subtitle: "Frontend Dasturchi / Kiberxavfsizlik Izlanuvchisi / Muhandis",
      statement: "Raqamli tizimlar yarataman, kiberxavfsizlikni o'rganaman va yechimlar shakllantiraman."
    },
    story: {
      title: "Mening Tarixim",
      milestones: [
        { year: "2023", title: "IT olamiga kirish", desc: "Algoritmlar, tizim asoslari va veb texnologiyalarni o'rganishdagi ilk qadamlar." },
        { year: "2024", title: "Muhim natijalar", desc: "Moliyaviy litseyga kirish. IELTS 6.5 natijasi. Logistika jarayonlarini kod orqali tushunish." },
        { year: "2025-2026", title: "Tizimli muhandislik", desc: "Frontend arxitekturalari, kiberxavfsizlik himoya qatlamlari va yengil ilovalar qurish." },
        { year: "Kelajak", title: "Rivojlanish yo'nalishi", desc: "Universitet, xalqaro hamkorlik va taqsimlangan tizimlar ustida ishlash." }
      ]
    },
    skills: {
      title: "Nimalarni o'rgandim",
      dev: { name: "Dasturlash", items: ["HTML", "CSS", "JavaScript", "React", "Next.js", "Node.js"] },
      sec: { name: "Kiberxavfsizlik", items: ["Veb xavfsizlik", "Tarmoq protokollari", "Ma'lumotlar himoyasi", "Avtorizatsiya"] },
      des: { name: "Dizayn", items: ["UI/UX Dizayn", "Three.js", "Spline", "Interaktiv animatsiyalar"] },
      bus: { name: "Biznes", items: ["Tadbirkorlik", "Logistika algoritmlari", "Moliyaviy tahlil"] }
    },
    projects: {
      title: "Men yaratgan narsalar",
      featured: "TANLANGAN LOYIHA",
      name: "ReadForge.uz",
      tagline: "Kitoblarni tez yuklovchi yengil interfeys tizimi.",
      problem: "Muammo: Toshkent maktablaridagi eski monitorlarda kitoblar og'irligi sababli juda sekin yuklanardi.",
      idea: "G'oya: Kitoblarni tez va yengil render qiluvchi veb platforma qurish.",
      process: "Jarayon: Og'ir freymvorklardan voz kechish, indekslarni optimallashtirish va yuklamani kamaytirish.",
      tech: "Texnologiyalar: React, Next.js, Webpack, Maxsus server indekslari",
      result: "Natija: Eski monitorlarda render tezligi 15ms dan kamroq vaqtga tushirildi."
    },
    security: {
      title: "Kiberxavfsizlik Yondashuvi",
      quote: "\"Texnologiyalar yaratish ularni himoya qilishni ham bilish demakdir.\"",
      description: "Xavfsizlik - bu ishonch asosi. Men veb sahifalar va tizimlarni xavflardan himoya qilish usullarini o'rganaman, kod yozganda ma'lumotlar daxlsizligini birinchi o'ringa qo'yaman.",
      points: [
        "Sessiyalar daxlsizligi va himoyalangan tokenlar",
        "OWASP Top 10 xavflariga qarshi kurashish",
        "So'rovlarni xavfsiz qayta ishlash"
      ]
    },
    business: {
      title: "Tadbirkorlik va Logistika",
      description: "Biznes ham logik jarayonlarga asoslanadi. Yuklarni yetkazib berish algoritmlari ma'lumotlar oqimini to'g'ri taqsimlash bilan bir xildir. Logistik yondashuv menga muammolarga optimal yechim topishni o'rgatadi."
    },
    fx701: {
      title: "FX_701 Matematik Kutilma",
      formula: "Kutilma = (Ehtimollik * Daromad) - (Xavf * Xarajat)",
      description: "FX_701 - bu qaror qabul qilishdagi matematik kompasim. Kod tizimlarini rejalashtirishda hissiyotlardan qochish va optimal yo'lni tanlash uchun ushbu ehtimollar hisobidan foydalanaman."
    },
    achievements: {
      title: "Natijalarim",
      list: [
        { title: "IELTS 6.5", desc: "Doimiy izlanish va izchil tayyorgarlik natijasi." },
        { title: "Moliyaviy Litsey", desc: "Matematik yo'nalishdagi maqsadimga erishganim tasdig'i." },
        { title: "Kodlash sertifikatlari", desc: "Dasturlash sohasidagi ilk muvaffaqiyatlar." },
        { title: "Suzish", desc: "Jismoniy chidamlilik va kunlik tartib-intizom asosi." }
      ]
    },
    future: {
      title: "Kelajakdagi rejalar",
      description: "Yo'l hali tugallanmagan. Universitetni ma'lumotlarni taqsimlash va global loyihalar yaratish yo'lidagi navbatdagi qadam deb bilaman."
    },
    contact: {
      title: "Yo'lni davom ettirish",
      tagline: "Dasturlash, logistika va texnologik masalalar bo'yicha hamkorlikka tayyorman.",
      email: "firdavs.xalikovv@gmail.com"
    },
    console: {
      trigger: "KONSOL",
      placeholder: "Buyruqlar (masalan, help)...",
      welcome: "FX Arxiv Konsoli. Buyruqlar ro'yxati uchun 'help' deb yozing."
    },
    dialogue: {
      trigger: "YORDAMCHI",
      title: "Sun'iy intellekt yordamchisi",
      placeholder: "Firdavs haqida so'rang...",
      defaultResponse: "Yordamchi faol. Firdavsning loyihalari, xavfsizlik qarashlari yoki rejalari haqida so'rashingiz mumkin."
    }
  }
};

interface LanguageContextProps {
  language: Language;
  setLanguage: (lang: Language) => void;
  t: Translations;
}

const LanguageContext = createContext<LanguageContextProps | undefined>(undefined);

export const LanguageProvider: React.FC<{ children: ReactNode }> = ({ children }) => {
  const [language, setLanguage] = useState<Language>('EN');

  return (
    <LanguageContext.Provider value={{ language, setLanguage, t: translations[language] }}>
      {children}
    </LanguageContext.Provider>
  );
};

export const useLanguage = () => {
  const context = useContext(LanguageContext);
  if (!context) {
    throw new Error('useLanguage must be used within a LanguageProvider');
  }
  return context;
};
