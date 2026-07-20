'use client';

import { useLanguage } from '@/context/LanguageContext';

export interface ConsoleLine {
  text: string;
  type: 'input' | 'output' | 'error' | 'system';
}

export const useConsoleShell = () => {
  const { language } = useLanguage();

  const handleCommand = (cmd: string): ConsoleLine[] => {
    const cleanCmd = cmd.trim().toLowerCase();
    if (!cleanCmd) return [];

    const outputs: ConsoleLine[] = [
      { text: `sonar-console:~$ ${cmd}`, type: 'input' }
    ];

    switch (cleanCmd) {
      case 'help':
        if (language === 'RU') {
          outputs.push(
            { text: 'Доступные команды оболочки:', type: 'system' },
            { text: '  whoami      - Личные данные оператора Фирдавса Xаликова', type: 'output' },
            { text: '  history     - Координатная сетка глав биографии', type: 'output' },
            { text: '  skills      - Карта технических возможностей', type: 'output' },
            { text: '  projects    - Список ключевых системных разработок', type: 'output' },
            { text: '  security    - Философия кибербезопасного мышления', type: 'output' },
            { text: '  fx701       - Об аналитической системе принятия решений', type: 'output' },
            { text: '  readforge   - Диагностика проекта ReadForge.uz', type: 'output' },
            { text: '  future      - Анализ будущих векторов развития', type: 'output' },
            { text: '  clear       - Очистить консоль', type: 'output' }
          );
        } else if (language === 'UZ') {
          outputs.push(
            { text: 'Mavjud konsol buyruqlari:', type: 'system' },
            { text: '  whoami      - Operator Firdavs Xalikov haqida ma\'lumot', type: 'output' },
            { text: '  history     - Tarmoq boblari koordinatalar xaritasi', type: 'output' },
            { text: '  skills      - Texnik ko\'nikmalar ro\'yxati', type: 'output' },
            { text: '  projects    - Tizimli loyihalar ro\'yxati', type: 'output' },
            { text: '  security    - Kiberxavfsizlik metodologiyasi', type: 'output' },
            { text: '  fx701       - FX_701 risk va tahlil hisobi haqida', type: 'output' },
            { text: '  readforge   - ReadForge.uz loyihasining holati', type: 'output' },
            { text: '  future      - Kelajakdagi maqsad va rejalar', type: 'output' },
            { text: '  clear       - Konsolni tozalash', type: 'output' }
          );
        } else {
          outputs.push(
            { text: 'Available shell commands:', type: 'system' },
            { text: '  whoami      - Profile summary of operator Firdavs Xalikov', type: 'output' },
            { text: '  history     - Coordinate values for biography chapters', type: 'output' },
            { text: '  skills      - Directory of primary tech capabilities', type: 'output' },
            { text: '  projects    - List core software/web systems created', type: 'output' },
            { text: '  security    - Cybersecurity standards and auth parameters', type: 'output' },
            { text: '  fx701       - Summary of probabilistic risk analysis framework', type: 'output' },
            { text: '  readforge   - Detailed status of ReadForge.uz development', type: 'output' },
            { text: '  future      - Planned horizons and academic directions', type: 'output' },
            { text: '  clear       - Wipe console outputs', type: 'output' }
          );
        }
        break;

      case 'whoami':
        outputs.push(
          { text: 'OPERATOR: Firdavs Xalikov', type: 'system' },
          { text: 'COGNITIVE DESIGNATION: Full Stack Software Engineer / Cybersecurity Specialist', type: 'output' },
          { text: 'NATIVE LANGUAGES: English (Fluent), Russian (Native), Uzbek (Native)', type: 'output' },
          { text: 'TACTICAL FOCUS: Secure application layout & operational optimization modeling', type: 'output' }
        );
        break;

      case 'history':
        outputs.push(
          { text: 'SONAR COORDINATE DIRECTORY:', type: 'system' },
          { text: '  [Node 01] ORIGIN          -> R: 1.5, θ: 45°', type: 'output' },
          { text: '  [Node 02] DISCOVERY       -> R: 2.5, θ: 120°', type: 'output' },
          { text: '  [Node 03] BUILDING        -> R: 3.5, θ: 200°', type: 'output' },
          { text: '  [Node 04] SECURITY        -> R: 4.0, θ: 270°', type: 'output' },
          { text: '  [Node 05] BEYOND CODE     -> R: 3.0, θ: 315°', type: 'output' },
          { text: '  [Node 06] FX_701          -> R: 2.0, θ: 90°', type: 'output' },
          { text: '  [Node 07] CREATIONS       -> R: 3.8, θ: 15°', type: 'output' },
          { text: '  [Node 08] KNOWLEDGE TREE  -> R: 0.0, θ: 0°', type: 'output' },
          { text: '  [Node 09] FUTURE          -> R: 5.0, θ: 180°', type: 'output' }
        );
        break;

      case 'skills':
        outputs.push(
          { text: 'TECHNICAL MATRIX:', type: 'system' },
          { text: '  Front: React, Next.js, TypeScript, Tailwind, Three.js, GSAP', type: 'output' },
          { text: '  Back:  Node.js, Express, SQL, MongoDB, REST/GraphQL APIs', type: 'output' },
          { text: '  Sec:   OWASP Compliance, Salted Cryptography, Identity Flow Security', type: 'output' },
          { text: '  Biz:   Logistical flow design, expectation analysis (FX_701)', type: 'output' }
        );
        break;

      case 'projects':
        outputs.push(
          { text: 'PRIMARY REPOSITORIES:', type: 'system' },
          { text: '  - ReadForge.uz : Lightweight educational mutolaa framework', type: 'output' },
          { text: '  - NodeSecurityAuth : Custom authorization gateway template', type: 'output' },
          { text: '  - DispatchSolver : Logistical route scheduling solver', type: 'output' },
          { text: '  - FX_ExpectancyEngine : Math models to plot risk matrices', type: 'output' }
        );
        break;

      case 'security':
        outputs.push(
          { text: 'SECURITY PARADIGM ENFORCED:', type: 'system' },
          { text: '  1. Data Protection: AES-256 local encryption, secure hashing algorithms.', type: 'output' },
          { text: '  2. Authorization: Rigid token flows, role authorization boundaries.', type: 'output' },
          { text: '  3. Network: Content Security Policies, TLS enforcement, script sanitation.', type: 'output' }
        );
        break;

      case 'fx701':
        outputs.push(
          { text: 'FX_701 DIAGNOSTICS:', type: 'system' },
          { text: '  Method: Eliminating psychological cognitive biases through math expectation.', type: 'output' },
          { text: '  Formula: Expectancy = (Probability of Win * Average Win) - (Probability of Loss * Average Loss)', type: 'output' },
          { text: '  Application: Mitigating runtime fail variables in software architectures.', type: 'output' }
        );
        break;

      case 'readforge':
        outputs.push(
          { text: 'PROJECT REPORT: READFORGE.UZ', type: 'system' },
          { text: '  Mission: Resolving layout bottlenecks in modern reading hubs.', type: 'output' },
          { text: '  Performance: Optimized CSS payloads, clean monospace reading typography.', type: 'output' },
          { text: '  Deploy: Live, running custom layout engines and lightweight APIs.', type: 'output' }
        );
        break;

      case 'future':
        outputs.push(
          { text: 'FORWARD HORIZONS:', type: 'system' },
          { text: '  - Designing high-volume distributed server clusters.', type: 'output' },
          { text: '  - Integrating algorithmic queue optimization into shipping logistics.', type: 'output' },
          { text: '  - Completing academic degree targets and operations research papers.', type: 'output' }
        );
        break;

      default:
        outputs.push({ text: `Unknown command '${cleanCmd}'. Type 'help' to list diagnostics.`, type: 'error' });
    }

    return outputs;
  };

  return { handleCommand };
};
