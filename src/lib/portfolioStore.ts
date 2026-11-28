import { randomUUID } from "node:crypto";
import { INITIAL_PORTFOLIO_DATA } from "@/lib/portfolioTypes";
import type {
  PortfolioData,
  PortfolioProject,
  PortfolioUpdate,
  ProjectWriteInput,
  SkillWriteInput,
} from "@/lib/portfolioTypes";

type PortfolioGlobal = typeof globalThis & {
  __raghavPortfolioData?: PortfolioData;
};

const globalForPortfolio = globalThis as PortfolioGlobal;

if (!globalForPortfolio.__raghavPortfolioData) {
  globalForPortfolio.__raghavPortfolioData = structuredClone(
    INITIAL_PORTFOLIO_DATA,
  );
} else {
  const seededProjects = new Map(
    INITIAL_PORTFOLIO_DATA.projects.map((project) => [project.id, project]),
  );
  globalForPortfolio.__raghavPortfolioData.projects =
    globalForPortfolio.__raghavPortfolioData.projects.map((project) => {
      const currentApiUsage = (
        project as PortfolioProject & { apiUsage?: unknown }
      ).apiUsage;
      if (
        Array.isArray(currentApiUsage) &&
        currentApiUsage.length > 0 &&
        currentApiUsage.every(
          (entry): entry is string =>
            typeof entry === "string" && entry.trim().length > 0,
        )
      ) {
        return project;
      }

      return {
        ...project,
        apiUsage: [
          ...(seededProjects.get(project.id)?.apiUsage ?? [
            "API usage details have not been entered for this project.",
          ]),
        ],
      };
    });
}

function getStore(): PortfolioData {
  const store = globalForPortfolio.__raghavPortfolioData;
  if (!store) {
    throw new Error("Portfolio store failed to initialize.");
  }
  return store;
}

export function getPortfolioData(): PortfolioData {
  return structuredClone(getStore());
}

export function updatePortfolioData(
  update: PortfolioUpdate,
): PortfolioData {
  const store = getStore();
  if (update.profile) store.profile = structuredClone(update.profile);
  if (update.achievements) {
    store.achievements = structuredClone(update.achievements);
  }
  return getPortfolioData();
}

function createProjectRecord(input: ProjectWriteInput): PortfolioProject {
  const skills = [...input.skills];
  return {
    id: randomUUID(),
    title: input.title.trim(),
    category: input.category.trim(),
    year: input.year.trim(),
    description: input.description.trim(),
    skills,
    apiUsage: input.apiUsage.map((entry) => entry.trim()),
    githubUrl: input.githubUrl.trim(),
    additionalGithubUrls: (input.additionalGithubUrls ?? []).map((url) =>
      url.trim(),
    ),
    layout: "wide",
    preview: "generic",
    artwork: input.title.trim().toUpperCase(),
    detail: input.category.trim(),
    engineeringBreakdown: [
      `Built ${input.title.trim()} to address ${input.description.trim()}`,
      `Applied ${skills.length ? skills.join(", ") : "project-specific techniques"} to its core workflows.`,
      "Published the source code in a GitHub repository.",
    ],
    techGroups: [{ category: "Project Stack", tags: skills }],
  };
}

export function createProject(input: ProjectWriteInput): PortfolioProject {
  const project = createProjectRecord(input);
  getStore().projects.unshift(project);
  return structuredClone(project);
}

export function updateProject(
  id: string,
  input: ProjectWriteInput,
): PortfolioProject | null {
  const store = getStore();
  const index = store.projects.findIndex((project) => project.id === id);
  if (index === -1) return null;

  const current = store.projects[index];
  const skills = [...input.skills];
  const skillsChanged =
    current.skills.length !== skills.length ||
    current.skills.some((skill, skillIndex) => skill !== skills[skillIndex]);
  const updated: PortfolioProject = {
    ...current,
    title: input.title.trim(),
    category: input.category.trim(),
    year: input.year.trim(),
    description: input.description.trim(),
    skills,
    apiUsage: input.apiUsage.map((entry) => entry.trim()),
    githubUrl: input.githubUrl.trim(),
    additionalGithubUrls: (input.additionalGithubUrls ?? []).map((url) =>
      url.trim(),
    ),
    artwork:
      current.title === input.title.trim()
        ? current.artwork
        : input.title.trim().toUpperCase(),
    detail: input.category.trim(),
    techGroups: skillsChanged
      ? [{ category: "Project Stack", tags: skills }]
      : current.techGroups,
  };

  store.projects[index] = updated;
  return structuredClone(updated);
}

export function deleteProject(id: string): boolean {
  const store = getStore();
  const index = store.projects.findIndex((project) => project.id === id);
  if (index === -1) return false;
  store.projects.splice(index, 1);
  return true;
}

export function createSkill(input: SkillWriteInput) {
  const skill = {
    id: randomUUID(),
    name: input.name.trim(),
    status: input.status,
  };
  getStore().skills.push(skill);
  return structuredClone(skill);
}

export function updateSkill(
  id: string,
  input: SkillWriteInput,
): PortfolioData["skills"][number] | null {
  const skill = getStore().skills.find((item) => item.id === id);
  if (!skill) return null;
  skill.name = input.name.trim();
  skill.status = input.status;
  return structuredClone(skill);
}

export function deleteSkill(id: string): boolean {
  const store = getStore();
  const index = store.skills.findIndex((skill) => skill.id === id);
  if (index === -1) return false;
  store.skills.splice(index, 1);
  return true;
}
