export interface BiographyVersion {
  version: string;
  name: string;
  date: string;
  description: string;
}

export interface BiographyProject {
  name: string;
  purpose: string;
  problem: string;
  process: string;
  technology: string[];
  result: string;
  reflection: string;
}

export interface BiographyKnowledge {
  category: 'Technology' | 'Cybersecurity' | 'Design' | 'Business' | 'Finance' | 'Learning';
  items: string[];
}

export interface BiographyMilestone {
  date: string;
  chapter: string;
  story: string;
  challenge: string;
  achievement: string;
  lesson: string;
}

export const biographyVersions: BiographyVersion[] = [
  {
    version: "v1.0",
    name: "The Beginning",
    date: "2012 - 2018",
    description: "Early childhood curiosity in Tashkent, learning the basic syntax elements, and writing static web coordinates."
  },
  {
    version: "v2.0",
    name: "The Builder Era",
    date: "2018 - 2024",
    description: "Developing robust backend structures, protection protocols, expected value risk models (FX_701), and releasing ReadForge.uz."
  },
  {
    version: "v3.0",
    name: "The Global Chapter",
    date: "2024 - Present",
    description: "Academic expansions, research of distributed state systems, and scaling computational algorithms."
  }
];

export const biographyProjects: BiographyProject[] = [
  {
    name: "ReadForge.uz",
    purpose: "Ta'lim yuklamasini kamaytirish va o'qish tezligini oshirish.",
    problem: "Educational rendering containers in local schools were slow and cluttered with tracking scripts, delaying page load by seconds.",
    process: "Rebuilt rendering indexes using customized server templates, stripped heavy layouts, and focused on plain lightweight styling.",
    technology: ["React", "Next.js", "Custom Server Indexing"],
    result: "Achieved ~12ms paint speeds on low-spec school terminals in Tashkent.",
    reflection: "Lightweight asset optimization is the best form of design respect."
  },
  {
    name: "SecureAuthCore",
    purpose: "Protection and session integrity verification.",
    problem: "Typical authentication tokens are vulnerable to CSRF and local storage scraping.",
    process: "Configured secure session encryption middlewares utilizing strict HTTP-only cookies and token rotations.",
    technology: ["Node.js", "JWT", "Web Crypto API"],
    result: "Enforced 100% token injection safety for test client suites.",
    reflection: "Security is a core mindset, not a plugin package."
  }
];

export const biographyKnowledge: BiographyKnowledge[] = [
  {
    category: "Technology",
    items: ["React", "Next.js", "TypeScript", "Node.js", "R3F"]
  },
  {
    category: "Cybersecurity",
    items: ["JWT Auth", "CSRF Protection", "Web Crytography", "Dependency Auditing"]
  },
  {
    category: "Business",
    items: ["Logistics grid solvers", "Resource pipeline efficiency"]
  },
  {
    category: "Finance",
    items: ["FX_701 expectation analysis", "Quantitative risk metrics"]
  }
];

export const biographyMilestones: BiographyMilestone[] = [
  {
    date: "June 2012",
    chapter: "Chapter I: Origin",
    story: "Discovered systems structure through early books.",
    challenge: "Access to limited computer memory hardware in Tashkent.",
    achievement: "Defining my first logical algorithm concept.",
    lesson: "Limitations force cleaner system plans."
  },
  {
    date: "July 2024",
    chapter: "Chapter VII: Creations",
    story: "Launched ReadForge.uz lightweight reading web portal.",
    challenge: "Overcoming severe rendering latency on 10-year-old classroom monitors.",
    achievement: "Render speeds reduced below 15ms.",
    lesson: "Optimized minimalism outperforms massive styling engines."
  }
];
