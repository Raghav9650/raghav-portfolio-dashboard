import { getPortfolioData } from "@/lib/portfolioStore";
import type {
  GitHubProjectMetadata,
  GitHubProjectMetadataMap,
  PortfolioData,
} from "@/lib/portfolioTypes";

type GitHubRepository = {
  html_url: string;
  stargazers_count: number;
  language: string | null;
  topics?: string[] | null;
};

type GitHubMetadataCache = {
  key: string;
  expiresAt: number;
  metadata: GitHubProjectMetadataMap;
};

type GitHubMetadataGlobal = typeof globalThis & {
  __raghavGitHubMetadataCache?: GitHubMetadataCache;
};

const globalForGitHubMetadata = globalThis as GitHubMetadataGlobal;
const SUCCESS_CACHE_MS = 60 * 60 * 1000;
const FALLBACK_CACHE_MS = 5 * 60 * 1000;

function isGitHubRepository(value: unknown): value is GitHubRepository {
  if (typeof value !== "object" || value === null || Array.isArray(value)) {
    return false;
  }
  const repository = value as Record<string, unknown>;
  return (
    typeof repository.html_url === "string" &&
    typeof repository.stargazers_count === "number" &&
    Number.isFinite(repository.stargazers_count) &&
    (typeof repository.language === "string" ||
      repository.language === null) &&
    (repository.topics === undefined ||
      repository.topics === null ||
      (Array.isArray(repository.topics) &&
        repository.topics.every((topic) => typeof topic === "string")))
  );
}

function normalizedRepositoryUrl(url: string) {
  return url.toLowerCase().replace(/\/+$/, "");
}

function cacheKey(portfolio: PortfolioData) {
  return JSON.stringify({
    github: portfolio.profile.github,
    projects: portfolio.projects.map((project) => ({
      id: project.id,
      repositories: [project.githubUrl, ...project.additionalGithubUrls],
    })),
  });
}

function unavailableMetadata(
  portfolio: PortfolioData,
  message: string,
): GitHubProjectMetadataMap {
  return Object.fromEntries(
    portfolio.projects.map((project) => [
      project.id,
      { status: "unavailable" as const, message },
    ]),
  );
}

function metadataResponse(metadata: GitHubProjectMetadataMap) {
  return Response.json(metadata, {
    headers: { "Cache-Control": "no-store" },
  });
}

function cacheMetadata(
  key: string,
  metadata: GitHubProjectMetadataMap,
  expiresAt: number,
) {
  globalForGitHubMetadata.__raghavGitHubMetadataCache = {
    key,
    metadata,
    expiresAt,
  };
}

export async function GET(): Promise<Response> {
  const portfolio = getPortfolioData();
  const key = cacheKey(portfolio);
  const now = Date.now();
  const cached = globalForGitHubMetadata.__raghavGitHubMetadataCache;
  if (cached?.key === key && cached.expiresAt > now) {
    return metadataResponse(cached.metadata);
  }

  const githubProfileUrl = new URL(portfolio.profile.github);
  const owner = githubProfileUrl.pathname.split("/").filter(Boolean)[0];
  if (
    !owner ||
    !["github.com", "www.github.com"].includes(githubProfileUrl.hostname)
  ) {
    return metadataResponse(
      unavailableMetadata(
        portfolio,
        "GitHub profile URL does not include a GitHub username.",
      ),
    );
  }

  let response: Response;
  try {
    response = await fetch(
      `https://api.github.com/users/${encodeURIComponent(owner)}/repos?per_page=100&sort=updated`,
      {
        headers: { Accept: "application/vnd.github+json" },
        cache: "no-store",
      },
    );
  } catch (error) {
    const message =
      error instanceof Error
        ? `Live GitHub metadata unavailable: ${error.message}`
        : "Live GitHub metadata unavailable because of a network error.";
    console.warn(message);
    const metadata = unavailableMetadata(portfolio, message);
    cacheMetadata(key, metadata, now + FALLBACK_CACHE_MS);
    return metadataResponse(metadata);
  }

  if (!response.ok) {
    const message =
      response.status === 403
        ? "GitHub API rate limit is temporarily exhausted."
        : `GitHub API returned HTTP ${response.status}.`;
    console.warn(message);
    const metadata = unavailableMetadata(portfolio, message);
    const resetAt = Number(response.headers.get("x-ratelimit-reset")) * 1000;
    const expiresAt =
      response.status === 403 && Number.isFinite(resetAt) && resetAt > now
        ? resetAt
        : now + FALLBACK_CACHE_MS;
    cacheMetadata(key, metadata, expiresAt);
    return metadataResponse(metadata);
  }

  let payload: unknown;
  try {
    payload = await response.json();
  } catch (error) {
    const message = "GitHub API returned an unreadable metadata response.";
    console.warn(message, error);
    const metadata = unavailableMetadata(portfolio, message);
    cacheMetadata(key, metadata, now + FALLBACK_CACHE_MS);
    return metadataResponse(metadata);
  }

  if (!Array.isArray(payload) || !payload.every(isGitHubRepository)) {
    const message = "GitHub API returned unexpected repository metadata.";
    console.warn(message);
    const metadata = unavailableMetadata(portfolio, message);
    cacheMetadata(key, metadata, now + FALLBACK_CACHE_MS);
    return metadataResponse(metadata);
  }

  const repositories = new Map(
    payload.map((repository: GitHubRepository) => [
      normalizedRepositoryUrl(repository.html_url),
      repository,
    ]),
  );
  const metadata: GitHubProjectMetadataMap = {};

  for (const project of portfolio.projects) {
    const projectRepositories = [
      project.githubUrl,
      ...project.additionalGithubUrls,
    ].map((url) => repositories.get(normalizedRepositoryUrl(url)));
    const matchedRepositories = projectRepositories.filter(
      (repository): repository is GitHubRepository =>
        repository !== undefined,
    );

    if (matchedRepositories.length !== projectRepositories.length) {
      metadata[project.id] = {
        status: "unavailable",
        message: "Repository metadata was not returned by GitHub.",
      };
      continue;
    }

    const projectMetadata: GitHubProjectMetadata = {
      status: "loaded",
      stars: matchedRepositories.reduce(
        (total, repository) => total + repository.stargazers_count,
        0,
      ),
      languages: [
        ...new Set(
          matchedRepositories.flatMap((repository) =>
            repository.language ? [repository.language] : [],
          ),
        ),
      ],
      topics: [
        ...new Set(
          matchedRepositories.flatMap((repository) => repository.topics ?? []),
        ),
      ],
      repositoryCount: matchedRepositories.length,
    };
    metadata[project.id] = projectMetadata;
  }

  cacheMetadata(key, metadata, now + SUCCESS_CACHE_MS);
  return metadataResponse(metadata);
}
