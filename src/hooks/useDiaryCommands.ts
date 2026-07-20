'use client';

import { useLanguage } from '@/context/LanguageContext';
import { useStory } from '@/context/StoryContext';
import { 
  biographyVersions, 
  biographyProjects, 
  biographyKnowledge, 
  biographyMilestones 
} from '@/data/biographyData';

export interface ConsoleOutputLine {
  text: string;
  type: 'input' | 'output' | 'error' | 'system';
}

export const useDiaryCommands = () => {
  const { language } = useLanguage();
  const { setActiveChapter } = useStory();

  const handleCommand = (cmd: string): ConsoleOutputLine[] => {
    const cleanCmd = cmd.trim().toLowerCase();
    if (!cleanCmd) return [];

    const outputs: ConsoleOutputLine[] = [
      { text: `archive-shell:~$ ${cmd}`, type: 'input' }
    ];

    const diaryLogsEN: Record<number, string> = {
      1: "June 2012: The retro PC in my room has barely enough RAM to load a page, but it feels like the cockpit of a starship. I read my first engineering book today. I realized that if you can define a system's structure, you can construct a world.",
      2: "September 2015: First completed HTML page with a functional JavaScript loop. When the browser compiled it and printed my coordinates, I understood that syntax is the first language of human creation.",
      3: "March 2018: A production database of a client crashed. I spent 14 hours tracing the logs. Lesson learned: building is easy; coding architectures that handle failure gracefully is what separates amateurs from engineers.",
      4: "November 2020: Cybersecurity isn't a check-mark in a settings file. It is the core of trust. When a user logs in, they trust you with their privacy. Security is digital respect.",
      5: "August 2022: Logistics is just programming with physical variables. Moving objects from point A to B is identical to passing arguments through a function. Optimization saves time, resources, and carbon.",
      6: "January 2023: FX_701 isn't a trading secret. It is a mathematical compass. Expectations = (Probability * Payout) - (Risk * Cost). If you use this quantitative discipline, you strip away fear.",
      7: "July 2024: Released ReadForge.uz. Seeing educational texts load in under 15ms validated my focus on CSS payloads and custom server indexes. Always build lightweight.",
      8: "July 2026: Looking at upcoming micro-service architectures and shipping optimization solvers. The path forward is unfinished, but the vector is correct. Evolution continues."
    };

    const diaryLogsRU: Record<number, string> = {
      1: "Июнь 2012: Мой старый ПК еле тянет страницы, но он ощущается как кабина звездолета. Прочитал первую книгу по программированию. Понял: если ты можешь описать структуру системы, ты можешь построить мир.",
      2: "Сентябрь 2015: Запустил первый цикл на JavaScript. Когда браузер скомпилировал его и выдал результат, я осознал, что синтаксис — это первый язык человеческого творения.",
      3: "Март 2018: Упала база данных клиента на продакшене. Я провел 14 часов за изучением логов. Вывод: создавать легко; писать архитектуры, устойчивые к сбоям — вот в чем суть инженерии.",
      4: "Ноябрь 2020: Кибербезопасность — это не галочка в настройках. Это ядро доверия. Когда пользователь логинится, он доверяет вам свои тайны. Защита — это цифровое уважение.",
      5: "Август 2022: Логистика — это то же программирование, но физическими переменными. Перемещение контейнеров из А в Б ничем не отличается от передачи аргументов в функцию.",
      6: "Январь 2023: FX_701 — это математический компас. Ожидание = (Вероятность * Прибыль) - (Риск * Затраты). Количественная дисциплина убирает страх при принятии решений.",
      7: "Июль 2024: Запустил ReadForge.uz. Загрузка текстов менее чем за 15мс подтвердила верность отказа от тяжелых библиотек. Пишите код легковесно.",
      8: "Июль 2026: Изучаю новые архитектуры распределенных систем. Путь вперед не завершен, но вектор выбран верно. Эволюция продолжается."
    };

    const diaryLogsUZ: Record<number, string> = {
      1: "Iyun 2012: Xonamdagi eski kompyuter arang sahifani yuklaydi, lekin u menga fazoviy kemadek ko'rinadi. Ilk muhandislik kitobini o'qidim. Agar tizim tuzilishini bilsang, yengil koding hisoblash muammosini hal qilasan.",
      2: "Sentabr 2015: Ilk bor JavaScript sikli yozildi. Brauzer kodni render qilib natija berganda, sintaksis inson yaratish kuchi ekanligini angladim.",
      3: "Mart 2018: Mijozning ma'lumotlar bazasi ishdan chiqdi. 14 soat davomida xatolarni izladim. Dars: loyiha qurish oson; xatolarga chidamli tizim loyihalash esa haqiqiy muhandislikdir.",
      4: "Noyabr 2020: Kiberxavfsizlik shunchaki sozlama emas. Bu ishonch asosi. Foydalanuvchi tizimga kirganda sizga o'z daxlsizligini ishonib topshiradi. Himoya - raqamli hurmat.",
      5: "Avgust 2022: Logistika - jismoniy o'zgaruvchilar bilan ishlash demakdir. Narsalarni A dan B ga o'tkazish funksiyaga argument berish bilan bir xil. Optimizatsiya vaqt va resursni tejaydi.",
      6: "Yanvar 2023: FX_701 - bu matematik kompas. Kutilma = (Ehtimollik * Daromad) - (Xavf * Xarajat). Miqdoriy intizom qarorlar qabul qilishda qo'rquvni chetga suradi.",
      7: "Iyun 2024: ReadForge.uz sahifasini yo'lga qo'ydik. Sahifalarning 15ms ichida yuklanishi yengil va tezkor kod yozish yondashuvim to'g'riligini isbotladi.",
      8: "Iyun 2026: Tarqoq tizimlar arxitekturalarini o'rganyapman. Kelajakdagi yo'l hali tugallanmagan, lekin yo'nalish to'g'ri olingan. Rivojlanish davom etadi."
    };

    // Subcommand: log [id]
    if (cleanCmd.startsWith('log ')) {
      const idStr = cleanCmd.replace('log ', '').trim();
      const id = parseInt(idStr, 10);
      if (isNaN(id) || id < 1 || id > 8) {
        outputs.push({ text: "Error: Sector logs index must be between 1 and 8.", type: 'error' });
      } else {
        const entry = language === 'RU' ? diaryLogsRU[id] : language === 'UZ' ? diaryLogsUZ[id] : diaryLogsEN[id];
        outputs.push(
          { text: `--- DIARY ENTRY FROM SECTOR 0${id} ---`, type: 'system' },
          { text: entry, type: 'output' }
        );
      }
      return outputs;
    }

    switch (cleanCmd) {
      case 'help':
        if (language === 'RU') {
          outputs.push(
            { text: 'Архивные команды:', type: 'system' },
            { text: '  whoami      - Начало (Профиль)', type: 'output' },
            { text: '  history     - Список глав и вопросов', type: 'output' },
            { text: '  skills      - Что я изучил (Навыки)', type: 'output' },
            { text: '  projects    - То, что я создал (Проекты)', type: 'output' },
            { text: '  security    - Логи защиты (Безопасность)', type: 'output' },
            { text: '  fx701       - Анализ FX_701', type: 'output' },
            { text: '  readforge   - Проект ReadForge.uz', type: 'output' },
            { text: '  future      - Векторы развития', type: 'output' },
            { text: '  log [1-8]   - Читать личные дневники', type: 'output' },
            { text: '  contact     - Продолжить путь (Контакты)', type: 'output' },
            { text: '  admissions  - Академический профиль (Приемная комиссия)', type: 'output' },
            { text: '  employer    - Инженерный профиль (Работодателям)', type: 'output' },
            { text: '  resume      - Ссылка на резюме', type: 'output' },
            { text: '  versions    - История версий биографии', type: 'output' },
            { text: '  timeline    - Хронологическая шкала вех', type: 'output' },
            { text: '  clear       - Очистить консоль', type: 'output' }
          );
        } else if (language === 'UZ') {
          outputs.push(
            { text: 'Mavjud arxiv buyruqlari:', type: 'system' },
            { text: '  whoami      - Boshlanish (Profil)', type: 'output' },
            { text: '  history     - Boblar va savollar ro\'yxati', type: 'output' },
            { text: '  skills      - Nimalarni o\'rgandim (Ko\'nikmalar)', type: 'output' },
            { text: '  projects    - Men yaratgan narsalar (Loyihalar)', type: 'output' },
            { text: '  security    - Himoya loglari (Xavfsizlik)', type: 'output' },
            { text: '  fx701       - FX_701 tahlili haqida', type: 'output' },
            { text: '  readforge   - ReadForge.uz loyihasi', type: 'output' },
            { text: '  future      - Kelajakdagi rejalar', type: 'output' },
            { text: '  log [1-8]   - Shaxsiy kundalik yozuvlari', type: 'output' },
            { text: '  contact     - Yo\'lni davom ettirish (Aloqa)', type: 'output' },
            { text: '  admissions  - Akademik profil (Komissiya uchun)', type: 'output' },
            { text: '  employer    - Muhandislik profili (Ish beruvchilar uchun)', type: 'output' },
            { text: '  resume      - Rezyumega havola', type: 'output' },
            { text: '  versions    - Biografiya versiyalari', type: 'output' },
            { text: '  timeline    - Muhim voqealar xronologiyasi', type: 'output' },
            { text: '  clear       - Konsolni tozalash', type: 'output' }
          );
        } else {
          outputs.push(
            { text: 'Available archival commands:', type: 'system' },
            { text: '  whoami      - The Beginning (Profile)', type: 'output' },
            { text: '  history     - Display narrative index', type: 'output' },
            { text: '  skills      - What I Learned (Collected Knowledge)', type: 'output' },
            { text: '  projects    - Things I Built (Created Memories)', type: 'output' },
            { text: '  security    - Guardian Logs (Cybersecurity)', type: 'output' },
            { text: '  fx701       - FX_701 Expectancy Compass', type: 'output' },
            { text: '  readforge   - ReadForge.uz Case Study', type: 'output' },
            { text: '  future      - Planned engineering targets', type: 'output' },
            { text: '  log [1-8]   - Read Firdavs\' personal diaries', type: 'output' },
            { text: '  contact     - Continue the Journey (Email details)', type: 'output' },
            { text: '  admissions  - Admissions & Scholarship review profiles', type: 'output' },
            { text: '  employer    - Technical recruiter & engineering values', type: 'output' },
            { text: '  resume      - Fetch downloadable resume coordinates', type: 'output' },
            { text: '  versions    - Version history of biography system', type: 'output' },
            { text: '  timeline    - Milestone chronological log', type: 'output' },
            { text: '  clear       - Clear screen', type: 'output' }
          );
        }
        break;

      case 'whoami':
        outputs.push(
          { text: 'THE BEGINNING (WHOAMI):', type: 'system' },
          { text: 'I build, learn and explore technology through every project I create.', type: 'output' },
          { text: 'My journey is not a collection of titles, but a series of questions I try to answer using code.', type: 'output' }
        );
        break;

      case 'history':
        outputs.push(
          { text: 'LOG INDEX DIRECTORY:', type: 'system' },
          { text: '  01: CHAPTER I: THE ORIGIN', type: 'output' },
          { text: '  02: CHAPTER II: THE AWAKENING', type: 'output' },
          { text: '  03: CHAPTER III: THE BUILDER', type: 'output' },
          { text: '  04: CHAPTER IV: THE GUARDIAN', type: 'output' },
          { text: '  05: CHAPTER V: BEYOND THE CODE', type: 'output' },
          { text: '  06: CHAPTER VI: THE ANALYST', type: 'output' },
          { text: '  07: CHAPTER VII: THE CREATIONS', type: 'output' },
          { text: '  08: CHAPTER VIII: THE FUTURE', type: 'output' }
        );
        break;

      case 'skills':
        outputs.push({ text: 'WHAT I LEARNED (COLLECTED KNOWLEDGE):', type: 'system' });
        biographyKnowledge.forEach((item) => {
          outputs.push({ text: `  [${item.category}]: ${item.items.join(', ')}`, type: 'output' });
        });
        break;

      case 'projects':
        outputs.push({ text: 'THINGS I BUILT (CREATED MEMORIES):', type: 'system' });
        biographyProjects.forEach((proj) => {
          outputs.push(
            { text: `  - ${proj.name}: ${proj.purpose}`, type: 'output' },
            { text: `    Tech: ${proj.technology.join(', ')}`, type: 'output' }
          );
        });
        break;

      case 'security':
      case 'cybersecurity':
        setActiveChapter(4);
        outputs.push(
          { text: 'GUARDIAN LOGS (CYBERSECURITY):', type: 'system' },
          { text: '  - Transport defense: Absolute HTTPS/TLS encryption layer.', type: 'output' },
          { text: '  - Code security: CSRF prevention rules and strict HTTP-only cookies.', type: 'output' },
          { text: '  - Integrity checks: Regular scanning of open packages.', type: 'output' },
          { text: '>> Camera transitioned to CHAPTER IV: THE GUARDIAN.', type: 'system' }
        );
        break;

      case 'fx701':
        setActiveChapter(6);
        outputs.push(
          { text: 'FX_701 SYSTEM ANALYSIS:', type: 'system' },
          { text: '  Expected Value = (Probability * Benefit) - (Risk * Cost)', type: 'output' },
          { text: '  A disciplined method to keep my code patterns and business actions anchored.', type: 'output' },
          { text: '>> Camera transitioned to CHAPTER VI: THE ANALYST.', type: 'system' }
        );
        break;

      case 'readforge':
        setActiveChapter(7);
        outputs.push(
          { text: 'READFORGE REPORT:', type: 'system' },
          { text: '  Built to help students access textbook rendering in Tashkent schools.', type: 'output' },
          { text: '  Stripped heavy assets, achieving ~12ms paint times on older hardware.', type: 'output' },
          { text: '>> Camera transitioned to CHAPTER VII: THE CREATIONS.', type: 'system' }
        );
        break;

      case 'future':
        setActiveChapter(8);
        outputs.push(
          { text: 'UPCOMING CLASSROOMS:', type: 'system' },
          { text: '  - Advanced models of data streams.', type: 'output' },
          { text: '  - Operational research applied to routing grids.', type: 'output' },
          { text: '>> Camera transitioned to CHAPTER VIII: THE FUTURE.', type: 'system' }
        );
        break;

      case 'admissions':
      case 'scholarship':
        outputs.push(
          { text: 'ACADEMIC & ADMISSIONS PROFILE:', type: 'system' },
          { text: '  - Institution: International Finance Lyceum.', type: 'output' },
          { text: '  - Core Focus: Quantitative Mathematics & Systems Programming.', type: 'output' },
          { text: '  - Academic Driver: An important step was joining an environment that challenged me to grow academically.', type: 'output' },
          { text: '  - Values: Intellectual discipline, continuous growth, and building high-impact community tools (like ReadForge.uz).', type: 'output' }
        );
        break;

      case 'employer':
      case 'recruiter':
        outputs.push(
          { text: 'EMPLOYER & ENGINEERING PROFILE:', type: 'system' },
          { text: '  - Software Architecture: Distributed systems, scalable REST/GraphQL APIs.', type: 'output' },
          { text: '  - Performance: Stripped heavy styling frameworks to guarantee ~12ms paints on low-end hardware.', type: 'output' },
          { text: '  - Protection: CSRF tokens, secure session tracking, and web request sanitation.', type: 'output' },
          { text: '  - Focus: Designing resilient architectures that handle database and system crashes gracefully.', type: 'output' }
        );
        break;

      case 'resume':
        outputs.push(
          { text: 'DOWNLOADABLE RESUME ACCESS:', type: 'system' },
          { text: '  Please email firdavs.xalikovv@gmail.com to request the latest PDF layout, or contact Firdavs directly.', type: 'output' }
        );
        break;

      case 'versions':
        outputs.push({ text: 'EVOLUTION VERSIONS:', type: 'system' });
        biographyVersions.forEach((v) => {
          outputs.push({ text: `  [${v.version}]: ${v.name} (${v.date}) - ${v.description}`, type: 'output' });
        });
        break;

      case 'timeline':
        outputs.push({ text: 'MILESTONE CHRONOLOGICAL LOG:', type: 'system' });
        biographyMilestones.forEach((m) => {
          outputs.push(
            { text: `  [${m.date}] - ${m.chapter}: ${m.story}`, type: 'output' },
            { text: `    Challenge: ${m.challenge}`, type: 'output' },
            { text: `    Lesson: ${m.lesson}`, type: 'output' }
          );
        });
        break;

      case 'origin':
        setActiveChapter(1);
        outputs.push({ text: '>> Camera transitioned to CHAPTER I: THE ORIGIN.', type: 'system' });
        break;

      case 'awakening':
        setActiveChapter(2);
        outputs.push({ text: '>> Camera transitioned to CHAPTER II: THE AWAKENING.', type: 'system' });
        break;

      case 'builder':
        setActiveChapter(3);
        outputs.push({ text: '>> Camera transitioned to CHAPTER III: THE BUILDER.', type: 'system' });
        break;

      case 'guardian':
        setActiveChapter(4);
        outputs.push({ text: '>> Camera transitioned to CHAPTER IV: THE GUARDIAN.', type: 'system' });
        break;

      case 'beyondcode':
        setActiveChapter(5);
        outputs.push({ text: '>> Camera transitioned to CHAPTER V: BEYOND THE CODE.', type: 'system' });
        break;

      case 'analyst':
        setActiveChapter(6);
        outputs.push({ text: '>> Camera transitioned to CHAPTER VI: THE ANALYST.', type: 'system' });
        break;

      case 'creations':
        setActiveChapter(7);
        outputs.push({ text: '>> Camera transitioned to CHAPTER VII: THE CREATIONS.', type: 'system' });
        break;

      case 'contact':
        outputs.push(
          { text: 'CONTINUE THE JOURNEY (CONTACT):', type: 'system' },
          { text: '  Email: firdavs.xalikovv@gmail.com', type: 'output' }
        );
        break;

      case 'languages':
        outputs.push(
          { text: 'SUPPORTED LOCALES:', type: 'system' },
          { text: '  EN, RU, UZ (Swap using the top-right float controls)', type: 'output' }
        );
        break;

      default:
        outputs.push({ text: `Unknown command '${cleanCmd}'. Type 'help' to review logs.`, type: 'error' });
    }

    return outputs;
  };

  return { handleCommand };
};
