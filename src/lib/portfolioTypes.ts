export type SkillStatus = "active" | "learning";

export type AchievementKind = "credential" | "experience";

export type ProjectLayout = "wide" | "tall";

export type ProjectPreviewKind =
  | "security"
  | "habit"
  | "timer"
  | "arcade"
  | "generic";

export type Profile = {
  name: string;
  subtitle: string;
  email: string;
  github: string;
  linkedin: string;
  bio: string;
  about: string;
};

export type Achievement = {
  id: string;
  title: string;
  value: string;
  kind: AchievementKind;
};

export type PortfolioSkill = {
  id: string;
  name: string;
  status: SkillStatus;
};

export type ProjectTechGroup = {
  category: string;
  tags: string[];
};

export type PortfolioProject = {
  id: string;
  title: string;
  category: string;
  year: string;
  description: string;
  skills: string[];
  apiUsage: string[];
  githubUrl: string;
  additionalGithubUrls: string[];
  layout: ProjectLayout;
  preview: ProjectPreviewKind;
  artwork: string;
  detail: string;
  engineeringBreakdown: string[];
  techGroups: ProjectTechGroup[];
};

export type PortfolioData = {
  profile: Profile;
  achievements: Achievement[];
  skills: PortfolioSkill[];
  projects: PortfolioProject[];
};

export type GitHubProjectMetadata =
  | {
      status: "loaded";
      stars: number;
      languages: string[];
      topics: string[];
      repositoryCount: number;
    }
  | { status: "unavailable"; message: string };

export type GitHubProjectMetadataMap = Record<string, GitHubProjectMetadata>;

export type ProjectWriteInput = {
  title: string;
  category: string;
  year: string;
  description: string;
  skills: string[];
  apiUsage: string[];
  githubUrl: string;
  additionalGithubUrls?: string[];
};

export type SkillWriteInput = {
  name: string;
  status: SkillStatus;
};

export type PortfolioUpdate = {
  profile?: Profile;
  achievements?: Achievement[];
};

export const INITIAL_PORTFOLIO_DATA: PortfolioData = {
  profile: {
    name: "Raghav N",
    subtitle: "1st Year CSE Student — UVCE, Bengaluru",
    email: "raghavsettyn@gmail.com",
    github: "https://github.com/Raghav9650",
    linkedin:
      "https://www.linkedin.com/in/raghav-n-48a087423?utm_source=share_via&utm_content=profile&utm_medium=member_android",
    bio: "First-year CSE student at UVCE, Bengaluru, building AI security tools and full-stack products with TypeScript, Python, and AWS.",
    about:
      "First-year Computer Science & Engineering student at University Visvesvaraya College of Engineering (UVCE), Bengaluru.",
  },
  achievements: [
    { id: "jee-main", title: "JEE Main", value: "95.4%ile", kind: "credential" },
    { id: "kcet", title: "KCET Rank", value: "3386", kind: "credential" },
    { id: "comedk", title: "COMEDK Rank", value: "1424", kind: "credential" },
    {
      id: "promptwars",
      title: "PromptWars x UVCE Hackathon",
      value: "Builder",
      kind: "experience",
    },
    {
      id: "ideathon-kagada",
      title: "Ideathon Kagada",
      value: "Builder",
      kind: "experience",
    },
    {
      id: "aws-builder-center",
      title: "AWS Builder Center",
      value: "Builder",
      kind: "experience",
    },
  ],
  skills: [
    { id: "ai-guardrails-security", name: "AI Guardrails & Security", status: "active" },
    {
      id: "full-stack-typescript-nextjs",
      name: "Full-Stack TypeScript & Next.js",
      status: "active",
    },
    { id: "python-automation-tools", name: "Python Automation & Tools", status: "active" },
    { id: "cloud-rag-systems", name: "Cloud & RAG Systems (AWS)", status: "learning" },
    { id: "data-structures-algorithms", name: "Data Structures & Algorithms", status: "learning" },
    {
      id: "rapid-hackathon-prototyping",
      name: "Rapid Hackathon Prototyping",
      status: "active",
    },
  ],
  projects: [
    {
      id: "banksim-blue-team-ai-firewall",
      title: "Banksim — Blue-Team AI Firewall",
      category: "AI SECURITY · TYPESCRIPT",
      year: "2026",
      description:
        "A defensive AI firewall concept that identifies prompt-injection attempts before they reach a downstream model.",
      skills: ["TypeScript", "AI Guardrails", "Prompt Security", "Proxy Architecture"],
      apiUsage: [
        "Google Gemini API via @google/genai for AI-assisted threat analysis.",
        "Supabase Auth and PostgreSQL for authentication, audit logs, and simulated account data.",
        "Custom Express JSON REST API for firewall, simulated banking, logs, and metrics endpoints.",
      ],
      githubUrl: "https://github.com/Raghav9650/Banksim-Blue-team-ai-firewall",
      additionalGithubUrls: [],
      layout: "wide",
      preview: "security",
      artwork: "BANKSIM\nFIREWALL",
      detail: "AI SECURITY / REQUEST INSPECTION",
      engineeringBreakdown: [
        "Designed a defensive proxy flow to inspect untrusted prompts before model execution.",
        "Added guardrail checks and clear blocked-request telemetry for suspicious input.",
        "Presented the security decision with concise latency and event details.",
      ],
      techGroups: [
        { category: "Languages & Frameworks", tags: ["TypeScript", "Next.js"] },
        {
          category: "AI Security",
          tags: ["AI Guardrails", "Prompt Security", "Input Validation"],
        },
        { category: "Architecture", tags: ["Proxy Architecture", "Request Inspection"] },
      ],
    },
    {
      id: "habit-tracker",
      title: "Habit Tracker",
      category: "PRODUCTIVITY · PYTHON",
      year: "2025",
      description:
        "A focused habit-tracking app for recording routines, building streaks, and reviewing weekly consistency.",
      skills: ["Python", "Streak Engine", "State Management"],
      apiUsage: [
        "Pixela REST API integration is attempted via Python requests for daily graph datapoints; the repository's environment-variable lookup needs correction before the request can run.",
      ],
      githubUrl: "https://github.com/Raghav9650/habit-tracker",
      additionalGithubUrls: [],
      layout: "tall",
      preview: "habit",
      artwork: "DAILY\nRITUALS",
      detail: "HABIT TRACKER / WEEKLY VIEW",
      engineeringBreakdown: [
        "Built a simple routine workflow for creating and completing recurring habits.",
        "Tracked completion history to calculate streaks and show weekly progress.",
        "Kept habit state organized so updates remain consistent across the interface.",
      ],
      techGroups: [
        { category: "Language", tags: ["Python"] },
        { category: "Application Logic", tags: ["Streak Engine", "State Management"] },
        { category: "Product Design", tags: ["Habit Tracking", "Progress Visualization"] },
      ],
    },
    {
      id: "python-automation-timer",
      title: "Python Automation Timer",
      category: "AUTOMATION · PYTHON",
      year: "2025",
      description:
        "A lightweight timer utility that brings repeatable countdown workflows into a small command-line tool.",
      skills: ["Python", "CLI Automation", "Time Module"],
      apiUsage: [
        "No external HTTP API; uses the Python Tkinter GUI and time module.",
      ],
      githubUrl: "https://github.com/Raghav9650/Timer-Built-using-python",
      additionalGithubUrls: [],
      layout: "wide",
      preview: "timer",
      artwork: "FOCUS\nCYCLE",
      detail: "AUTOMATION / COUNTDOWN TOOL",
      engineeringBreakdown: [
        "Created a configurable countdown flow for focused work and timed routines.",
        "Used Python time utilities to manage intervals and readable terminal feedback.",
        "Kept the command-line interface small, direct, and easy to repeat.",
      ],
      techGroups: [
        { category: "Language", tags: ["Python"] },
        { category: "Runtime & Interface", tags: ["Time Module", "CLI Automation"] },
        { category: "Workflow", tags: ["Countdown Timer", "Focus Sessions"] },
      ],
    },
    {
      id: "classic-arcade-suite",
      title: "Classic Arcade Suite",
      category: "GAMES · PYTHON",
      year: "2025",
      description:
        "A small arcade collection pairing a classic Snake game with a Blackjack card-game implementation.",
      skills: ["Python", "OOP", "Game Loop", "Algorithms"],
      apiUsage: [
        "Snake: Python Turtle graphics API and time module; no external HTTP API.",
        "Blackjack: Python standard library (random and os); no external HTTP API.",
      ],
      githubUrl: "https://github.com/Raghav9650/Snake-Game",
      additionalGithubUrls: ["https://github.com/Raghav9650/Black-Jack"],
      layout: "tall",
      preview: "arcade",
      artwork: "ARCADE\nCLASSICS",
      detail: "SNAKE + BLACKJACK / GAME LOGIC",
      engineeringBreakdown: [
        "Implemented a Snake game loop with movement, collision, and score updates.",
        "Built a separate Blackjack experience around turns, cards, and game outcomes.",
        "Practiced object-oriented structure and algorithmic state transitions.",
      ],
      techGroups: [
        { category: "Language & Design", tags: ["Python", "OOP"] },
        { category: "Game Systems", tags: ["Game Loop", "Input Handling"] },
        { category: "Core Concepts", tags: ["Algorithms", "Collision Detection"] },
      ],
    },
  ],
};

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}

function isNonEmptyString(value: unknown): value is string {
  return typeof value === "string" && value.trim().length > 0;
}

function isStringArray(value: unknown): value is string[] {
  return Array.isArray(value) && value.every(isNonEmptyString);
}

function isWebUrl(value: unknown): value is string {
  if (typeof value !== "string") return false;
  try {
    const url = new URL(value);
    return url.protocol === "https:" || url.protocol === "http:";
  } catch {
    return false;
  }
}

function isGitHubRepositoryUrl(value: unknown): value is string {
  if (typeof value !== "string") return false;
  try {
    const url = new URL(value);
    const segments = url.pathname.split("/").filter(Boolean);
    return (
      url.protocol === "https:" &&
      url.hostname === "github.com" &&
      segments.length === 2
    );
  } catch {
    return false;
  }
}

export function isProfile(value: unknown): value is Profile {
  return (
    isRecord(value) &&
    isNonEmptyString(value.name) &&
    isNonEmptyString(value.subtitle) &&
    isNonEmptyString(value.email) &&
    /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value.email) &&
    isWebUrl(value.github) &&
    isWebUrl(value.linkedin) &&
    isNonEmptyString(value.bio) &&
    isNonEmptyString(value.about)
  );
}

export function isAchievement(value: unknown): value is Achievement {
  return (
    isRecord(value) &&
    isNonEmptyString(value.id) &&
    isNonEmptyString(value.title) &&
    isNonEmptyString(value.value) &&
    (value.kind === "credential" || value.kind === "experience")
  );
}

export function isPortfolioSkill(value: unknown): value is PortfolioSkill {
  return (
    isRecord(value) &&
    isNonEmptyString(value.id) &&
    isNonEmptyString(value.name) &&
    (value.status === "active" || value.status === "learning")
  );
}

function isTechGroup(value: unknown): value is ProjectTechGroup {
  return (
    isRecord(value) &&
    isNonEmptyString(value.category) &&
    isStringArray(value.tags)
  );
}

export function isPortfolioProject(value: unknown): value is PortfolioProject {
  return (
    isRecord(value) &&
    isNonEmptyString(value.id) &&
    isNonEmptyString(value.title) &&
    isNonEmptyString(value.category) &&
    isNonEmptyString(value.year) &&
    isNonEmptyString(value.description) &&
    isStringArray(value.skills) &&
    isGitHubRepositoryUrl(value.githubUrl) &&
    isStringArray(value.apiUsage) &&
    isStringArray(value.additionalGithubUrls) &&
    value.additionalGithubUrls.every(isGitHubRepositoryUrl) &&
    (value.layout === "wide" || value.layout === "tall") &&
    ["security", "habit", "timer", "arcade", "generic"].includes(
      String(value.preview),
    ) &&
    isNonEmptyString(value.artwork) &&
    isNonEmptyString(value.detail) &&
    isStringArray(value.engineeringBreakdown) &&
    Array.isArray(value.techGroups) &&
    value.techGroups.every(isTechGroup)
  );
}

export function isPortfolioData(value: unknown): value is PortfolioData {
  return (
    isRecord(value) &&
    isProfile(value.profile) &&
    Array.isArray(value.achievements) &&
    value.achievements.every(isAchievement) &&
    Array.isArray(value.skills) &&
    value.skills.every(isPortfolioSkill) &&
    Array.isArray(value.projects) &&
    value.projects.every(isPortfolioProject)
  );
}

export function isGitHubProjectMetadataMap(
  value: unknown,
): value is GitHubProjectMetadataMap {
  if (!isRecord(value)) return false;
  return Object.values(value).every((item) => {
    if (!isRecord(item)) return false;
    if (item.status === "unavailable") {
      return isNonEmptyString(item.message);
    }
    return (
      item.status === "loaded" &&
      typeof item.stars === "number" &&
      Number.isFinite(item.stars) &&
      typeof item.repositoryCount === "number" &&
      Number.isInteger(item.repositoryCount) &&
      item.repositoryCount > 0 &&
      isStringArray(item.languages) &&
      isStringArray(item.topics)
    );
  });
}

export function isProjectWriteInput(value: unknown): value is ProjectWriteInput {
  return (
    isRecord(value) &&
    isNonEmptyString(value.title) &&
    value.title.length <= 120 &&
    isNonEmptyString(value.category) &&
    value.category.length <= 80 &&
    isNonEmptyString(value.year) &&
    /^\d{4}$/.test(value.year) &&
    isNonEmptyString(value.description) &&
    value.description.length <= 1000 &&
    isStringArray(value.skills) &&
    value.skills.length <= 20 &&
    isStringArray(value.apiUsage) &&
    value.apiUsage.length > 0 &&
    value.apiUsage.length <= 10 &&
    value.apiUsage.every((entry) => entry.length <= 300) &&
    isGitHubRepositoryUrl(value.githubUrl) &&
    (value.additionalGithubUrls === undefined ||
      (isStringArray(value.additionalGithubUrls) &&
        value.additionalGithubUrls.every(isGitHubRepositoryUrl) &&
        value.additionalGithubUrls.length <= 5))
  );
}

export function isSkillWriteInput(value: unknown): value is SkillWriteInput {
  return (
    isRecord(value) &&
    isNonEmptyString(value.name) &&
    value.name.length <= 100 &&
    (value.status === "active" || value.status === "learning")
  );
}

export function isPortfolioUpdate(value: unknown): value is PortfolioUpdate {
  if (!isRecord(value)) return false;
  const hasProfile = Object.hasOwn(value, "profile");
  const hasAchievements = Object.hasOwn(value, "achievements");
  return (
    (hasProfile || hasAchievements) &&
    (!hasProfile || isProfile(value.profile)) &&
    (!hasAchievements ||
      (Array.isArray(value.achievements) &&
        value.achievements.every(isAchievement)))
  );
}

export function isSkillUpdate(
  value: unknown,
): value is SkillWriteInput & { id: string } {
  return (
    isRecord(value) &&
    isNonEmptyString(value.id) &&
    isSkillWriteInput(value)
  );
}

export function isProjectUpdate(
  value: unknown,
): value is ProjectWriteInput & { id: string } {
  return (
    isRecord(value) &&
    isNonEmptyString(value.id) &&
    isProjectWriteInput(value)
  );
}
