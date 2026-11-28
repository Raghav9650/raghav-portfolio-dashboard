"use client";

import Link from "next/link";
import { useState, type FormEvent } from "react";
import {
  ArrowUpRight,
  Check,
  Code2,
  LockKeyhole,
  Plus,
  Save,
  ShieldCheck,
  Trash2,
  UnlockKeyhole,
} from "lucide-react";
import {
  INITIAL_PORTFOLIO_DATA,
  isPortfolioData,
} from "@/lib/portfolioTypes";
import type {
  Achievement,
  PortfolioData,
  PortfolioProject,
  PortfolioSkill,
  Profile,
  SkillStatus,
} from "@/lib/portfolioTypes";

type Tab = "profile" | "projects" | "skills";
type Notice = { kind: "success" | "error"; message: string };
type ProjectForm = {
  title: string;
  category: string;
  year: string;
  description: string;
  skills: string;
  apiUsage: string;
  githubUrl: string;
  additionalGithubUrls: string;
};

const EMPTY_PROJECT: ProjectForm = {
  title: "",
  category: "",
  year: String(new Date().getFullYear()),
  description: "",
  skills: "",
  apiUsage: "",
  githubUrl: "",
  additionalGithubUrls: "",
};

async function requestJson(
  url: string,
  method: "POST" | "PUT" | "DELETE",
  body?: unknown,
): Promise<unknown> {
  const response = await fetch(url, {
    method,
    headers: body === undefined ? undefined : { "Content-Type": "application/json" },
    body: body === undefined ? undefined : JSON.stringify(body),
  });

  let payload: unknown;
  try {
    payload = await response.json();
  } catch {
    throw new Error(`The API returned an unreadable response (${response.status}).`);
  }

  if (!response.ok) {
    const message =
      typeof payload === "object" &&
      payload !== null &&
      "error" in payload &&
      typeof payload.error === "string"
        ? payload.error
        : `Request failed with status ${response.status}.`;
    throw new Error(message);
  }
  return payload;
}

function splitList(value: string): string[] {
  return [...new Set(value.split(",").map((item) => item.trim()).filter(Boolean))];
}

function splitLines(value: string): string[] {
  return [...new Set(value.split("\n").map((item) => item.trim()).filter(Boolean))];
}

function projectToForm(project: PortfolioProject): ProjectForm {
  return {
    title: project.title,
    category: project.category,
    year: project.year,
    description: project.description,
    skills: project.skills.join(", "),
    apiUsage: project.apiUsage.join("\n"),
    githubUrl: project.githubUrl,
    additionalGithubUrls: project.additionalGithubUrls.join(", "),
  };
}

export default function AdminPage() {
  const [pin, setPin] = useState("");
  const [unlocked, setUnlocked] = useState(false);
  const [data, setData] = useState<PortfolioData | null>(null);
  const [profile, setProfile] = useState<Profile>(
    INITIAL_PORTFOLIO_DATA.profile,
  );
  const [achievements, setAchievements] = useState<Achievement[]>(
    INITIAL_PORTFOLIO_DATA.achievements,
  );
  const [activeTab, setActiveTab] = useState<Tab>("profile");
  const [notice, setNotice] = useState<Notice | null>(null);
  const [projectForm, setProjectForm] = useState<ProjectForm>(EMPTY_PROJECT);
  const [editingProjectId, setEditingProjectId] = useState<string | null>(null);
  const [skillName, setSkillName] = useState("");
  const [skillStatus, setSkillStatus] = useState<SkillStatus>("active");
  const [editingSkillId, setEditingSkillId] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);
  const [loadError, setLoadError] = useState("");

  function announce(kind: Notice["kind"], message: string) {
    setNotice({ kind, message });
    window.setTimeout(() => setNotice(null), 4200);
  }

  async function refreshPortfolio(): Promise<PortfolioData> {
    const response = await fetch("/api/portfolio", { cache: "no-store" });
    if (!response.ok) {
      throw new Error(`Could not load portfolio data (${response.status}).`);
    }
    const payload: unknown = await response.json();
    if (!isPortfolioData(payload)) {
      throw new Error("The portfolio API returned data in an unexpected format.");
    }
    setData(payload);
    setProfile(payload.profile);
    setAchievements(payload.achievements);
    setLoadError("");
    return payload;
  }

  async function unlockDashboard(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (pin !== "965088") {
      announce("error", "Incorrect demo PIN. Try 965088.");
      return;
    }
    setBusy(true);
    try {
      await refreshPortfolio();
      setUnlocked(true);
      setPin("");
      announce("success", "Dashboard unlocked.");
    } catch (error) {
      setLoadError(
        error instanceof Error ? error.message : "Could not load portfolio data.",
      );
    } finally {
      setBusy(false);
    }
  }

  async function saveProfile(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setBusy(true);
    try {
      const payload = await requestJson("/api/portfolio", "PUT", {
        profile,
        achievements,
      });
      if (!isPortfolioData(payload)) {
        throw new Error("The portfolio API returned data in an unexpected format.");
      }
      setData(payload);
      setProfile(payload.profile);
      setAchievements(payload.achievements);
      announce("success", "Profile and achievements saved.");
    } catch (error) {
      announce(
        "error",
        error instanceof Error ? error.message : "Unable to save profile.",
      );
    } finally {
      setBusy(false);
    }
  }

  function updateAchievement(
    id: string,
    field: "title" | "value" | "kind",
    value: string,
  ) {
    setAchievements((current) =>
      current.map((achievement) =>
        achievement.id === id
          ? {
              ...achievement,
              [field]: value,
            }
          : achievement,
      ),
    );
  }

  async function saveProject(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const body = {
      title: projectForm.title.trim(),
      category: projectForm.category.trim(),
      year: projectForm.year.trim(),
      description: projectForm.description.trim(),
      skills: splitList(projectForm.skills),
      apiUsage: splitLines(projectForm.apiUsage),
      githubUrl: projectForm.githubUrl.trim(),
      additionalGithubUrls: splitList(projectForm.additionalGithubUrls),
    };

    setBusy(true);
    try {
      await requestJson(
        "/api/projects",
        editingProjectId ? "PUT" : "POST",
        editingProjectId ? { id: editingProjectId, ...body } : body,
      );
      await refreshPortfolio();
      setProjectForm(EMPTY_PROJECT);
      setEditingProjectId(null);
      announce(
        "success",
        editingProjectId ? "Project updated." : "Project created.",
      );
    } catch (error) {
      announce(
        "error",
        error instanceof Error ? error.message : "Unable to save project.",
      );
    } finally {
      setBusy(false);
    }
  }

  async function removeProject(project: PortfolioProject) {
    setBusy(true);
    try {
      await requestJson(
        `/api/projects?id=${encodeURIComponent(project.id)}`,
        "DELETE",
      );
      await refreshPortfolio();
      if (editingProjectId === project.id) {
        setEditingProjectId(null);
        setProjectForm(EMPTY_PROJECT);
      }
      announce("success", `"${project.title}" deleted.`);
    } catch (error) {
      announce(
        "error",
        error instanceof Error ? error.message : "Unable to delete project.",
      );
    } finally {
      setBusy(false);
    }
  }

  async function saveSkill(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const body = { name: skillName.trim(), status: skillStatus };
    setBusy(true);
    try {
      await requestJson(
        "/api/skills",
        editingSkillId ? "PUT" : "POST",
        editingSkillId ? { id: editingSkillId, ...body } : body,
      );
      await refreshPortfolio();
      setSkillName("");
      setSkillStatus("active");
      setEditingSkillId(null);
      announce("success", editingSkillId ? "Skill updated." : "Skill added.");
    } catch (error) {
      announce(
        "error",
        error instanceof Error ? error.message : "Unable to save skill.",
      );
    } finally {
      setBusy(false);
    }
  }

  async function removeSkill(skill: PortfolioSkill) {
    setBusy(true);
    try {
      await requestJson(`/api/skills?id=${encodeURIComponent(skill.id)}`, "DELETE");
      await refreshPortfolio();
      if (editingSkillId === skill.id) {
        setEditingSkillId(null);
        setSkillName("");
      }
      announce("success", `"${skill.name}" deleted.`);
    } catch (error) {
      announce(
        "error",
        error instanceof Error ? error.message : "Unable to delete skill.",
      );
    } finally {
      setBusy(false);
    }
  }

  const inputClass =
    "mt-2 w-full border border-white/15 bg-[#111114] px-4 py-3 text-sm text-white outline-none transition placeholder:text-white/25 focus:border-[#D43E17]";
  const labelClass =
    "block text-[10px] font-medium uppercase tracking-[0.16em] text-white/55";
  const panelClass = "border border-white/10 bg-white/[0.025] p-5 sm:p-7";

  return (
    <main className="min-h-screen bg-[#040203] text-[#FCFCFD]">
      <header className="border-b border-white/10">
        <div className="mx-auto flex max-w-[1440px] items-center justify-between gap-5 px-5 py-5 sm:px-8 md:px-12">
          <div className="flex items-center gap-3">
            <span className="grid h-9 w-9 place-items-center border border-[#D43E17]/50 bg-[#D43E17]/10 text-[#EF9156]">
              <Code2 size={17} />
            </span>
            <div>
              <p className="text-sm font-semibold tracking-tight">Raghav N</p>
              <p className="mt-1 text-[9px] uppercase tracking-[0.18em] text-white/40">
                Portfolio / Admin
              </p>
            </div>
          </div>
          <Link
            href="/"
            className="inline-flex items-center gap-2 border border-white/15 px-3 py-2 text-[10px] uppercase tracking-[0.12em] text-white/70 transition hover:border-[#D43E17]/60 hover:text-white sm:px-4"
          >
            <span aria-hidden="true">←</span> View Live Portfolio
          </Link>
        </div>
      </header>

      <div className="mx-auto max-w-[1440px] px-5 py-10 sm:px-8 sm:py-14 md:px-12">
        {!unlocked ? (
          <section className="mx-auto max-w-md border border-white/10 bg-white/[0.025] p-6 sm:p-9">
            <div className="mb-7 flex h-12 w-12 items-center justify-center border border-[#D43E17]/40 bg-[#D43E17]/10 text-[#EF9156]">
              <LockKeyhole size={20} />
            </div>
            <p className="text-[10px] uppercase tracking-[0.2em] text-[#EF9156]">
              Admin access / Demo
            </p>
            <h1 className="mt-3 text-4xl font-semibold leading-none tracking-[-0.07em]">
              Portfolio control.
            </h1>
            <p className="mt-4 text-sm leading-relaxed text-white/55">
              Enter the demo passcode to manage profile details, projects, and
              skills.
            </p>
            <form className="mt-7" onSubmit={unlockDashboard}>
              <label className={labelClass} htmlFor="admin-pin">
                Admin PIN
              </label>
              <input
                autoComplete="one-time-code"
                className={inputClass}
                id="admin-pin"
                inputMode="numeric"
                maxLength={12}
                onChange={(event) => setPin(event.target.value)}
                placeholder="Enter PIN"
                type="password"
                value={pin}
              />
              <p className="mt-2 text-xs text-white/45">
                Demo credentials: <span className="text-white">965088</span>
              </p>
              {loadError && (
                <p className="mt-4 text-sm text-[#EF9156]" role="alert">
                  {loadError}
                </p>
              )}
              <button
                className="mt-6 inline-flex w-full items-center justify-center gap-2 bg-[#D43E17] px-5 py-3 text-sm font-medium text-white transition hover:bg-[#EF9156] hover:text-[#040203] disabled:cursor-not-allowed disabled:opacity-50"
                disabled={busy}
                type="submit"
              >
                {busy ? "Loading…" : "Unlock dashboard"}
                <UnlockKeyhole size={15} />
              </button>
            </form>
            <p className="mt-6 border-t border-white/10 pt-4 text-[10px] leading-relaxed text-white/35">
              Demo-only access gate. API mutations are not authenticated; do
              not use this PIN for real security.
            </p>
          </section>
        ) : (
          <>
            <div className="mb-8 flex flex-col justify-between gap-6 border-b border-white/15 pb-7 sm:flex-row sm:items-end">
              <div>
                <p className="text-[10px] uppercase tracking-[0.2em] text-[#EF9156]">
                  Dynamic portfolio / JSON REST API
                </p>
                <h1 className="mt-3 text-4xl font-semibold leading-none tracking-[-0.075em] sm:text-6xl">
                  Dashboard<span className="text-[#D43E17]">.</span>
                </h1>
              </div>
              <div className="flex items-center gap-2 text-xs text-white/45">
                <span className="h-2 w-2 rounded-full bg-[#D43E17]" />
                Changes are stored in this server process
              </div>
            </div>

            <div className="grid gap-8 lg:grid-cols-[220px_minmax(0,1fr)]">
              <aside className="space-y-2">
                {(
                  [
                    ["profile", "Profile & Achievements"],
                    ["projects", "Projects"],
                    ["skills", "Skills"],
                  ] as const
                ).map(([tab, title], index) => (
                  <button
                    className={`flex w-full items-center justify-between border px-4 py-3 text-left text-xs transition ${
                      activeTab === tab
                        ? "border-[#D43E17]/55 bg-[#D43E17]/10 text-white"
                        : "border-white/10 text-white/50 hover:border-white/25 hover:text-white"
                    }`}
                    key={tab}
                    onClick={() => setActiveTab(tab)}
                    type="button"
                  >
                    <span>
                      <span className="mr-3 font-mono text-[#EF9156]">
                        0{index + 1}
                      </span>
                      {title}
                    </span>
                    <ArrowUpRight size={13} />
                  </button>
                ))}
                <div className="mt-5 border border-white/10 p-4 text-[10px] leading-relaxed text-white/40">
                  <p className="mb-2 flex items-center gap-2 text-white/65">
                    <ShieldCheck size={14} className="text-[#EF9156]" />
                    Runtime storage
                  </p>
                  Edits persist across hot reloads in this running Node process;
                  a serverless restart restores the seeded data.
                </div>
              </aside>

              <section className="min-w-0">
                {activeTab === "profile" && (
                  <form className="space-y-6" onSubmit={saveProfile}>
                    <div className={panelClass}>
                      <div className="mb-6 flex items-end justify-between gap-4 border-b border-white/10 pb-4">
                        <div>
                          <p className="text-[9px] uppercase tracking-[0.18em] text-[#EF9156]">
                            01 / Identity
                          </p>
                          <h2 className="mt-2 text-2xl font-medium tracking-[-0.05em]">
                            Profile details
                          </h2>
                        </div>
                        <span className="text-[9px] uppercase tracking-[0.14em] text-white/35">
                          PUT /api/portfolio
                        </span>
                      </div>
                      <div className="grid gap-4 sm:grid-cols-2">
                        {(
                          [
                            ["name", "Name"],
                            ["subtitle", "Headline"],
                            ["email", "Email"],
                            ["github", "GitHub profile URL"],
                            ["linkedin", "LinkedIn profile URL"],
                          ] as const
                        ).map(([field, label]) => (
                          <label className={labelClass} key={field}>
                            {label}
                            <input
                              className={inputClass}
                              onChange={(event) =>
                                setProfile((current) => ({
                                  ...current,
                                  [field]: event.target.value,
                                }))
                              }
                              required
                              type={field === "email" ? "email" : "text"}
                              value={profile[field]}
                            />
                          </label>
                        ))}
                        <label className={`${labelClass} sm:col-span-2`}>
                          Short introduction
                          <textarea
                            className={`${inputClass} min-h-24 resize-y`}
                            onChange={(event) =>
                              setProfile((current) => ({
                                ...current,
                                bio: event.target.value,
                              }))
                            }
                            required
                            value={profile.bio}
                          />
                        </label>
                        <label className={`${labelClass} sm:col-span-2`}>
                          About statement
                          <textarea
                            className={`${inputClass} min-h-20 resize-y`}
                            onChange={(event) =>
                              setProfile((current) => ({
                                ...current,
                                about: event.target.value,
                              }))
                            }
                            required
                            value={profile.about}
                          />
                        </label>
                      </div>
                    </div>

                    <div className={panelClass}>
                      <div className="mb-5 flex items-center justify-between gap-4 border-b border-white/10 pb-4">
                        <div>
                          <p className="text-[9px] uppercase tracking-[0.18em] text-[#EF9156]">
                            02 / Highlights
                          </p>
                          <h2 className="mt-2 text-2xl font-medium tracking-[-0.05em]">
                            Achievements
                          </h2>
                        </div>
                        <button
                          className="inline-flex items-center gap-2 border border-white/15 px-3 py-2 text-[10px] uppercase tracking-[0.1em] text-white/70 transition hover:border-[#D43E17]/60 hover:text-white"
                          onClick={() =>
                            setAchievements((current) => [
                              ...current,
                              {
                                id: crypto.randomUUID(),
                                title: "",
                                value: "",
                                kind: "credential",
                              },
                            ])
                          }
                          type="button"
                        >
                          <Plus size={13} /> Add achievement
                        </button>
                      </div>
                      <div className="space-y-3">
                        {achievements.map((achievement) => (
                          <div
                            className="grid gap-3 border border-white/10 p-3 sm:grid-cols-[minmax(0,1fr)_minmax(120px,0.65fr)_150px_36px]"
                            key={achievement.id}
                          >
                            <label className={labelClass}>
                              Title
                              <input
                                className={inputClass}
                                onChange={(event) =>
                                  updateAchievement(
                                    achievement.id,
                                    "title",
                                    event.target.value,
                                  )
                                }
                                required
                                value={achievement.title}
                              />
                            </label>
                            <label className={labelClass}>
                              Value
                              <input
                                className={inputClass}
                                onChange={(event) =>
                                  updateAchievement(
                                    achievement.id,
                                    "value",
                                    event.target.value,
                                  )
                                }
                                required
                                value={achievement.value}
                              />
                            </label>
                            <label className={labelClass}>
                              Type
                              <select
                                className={inputClass}
                                onChange={(event) =>
                                  updateAchievement(
                                    achievement.id,
                                    "kind",
                                    event.target.value,
                                  )
                                }
                                value={achievement.kind}
                              >
                                <option value="credential">Credential</option>
                                <option value="experience">Experience</option>
                              </select>
                            </label>
                            <button
                              aria-label={`Remove ${achievement.title || "achievement"}`}
                              className="mt-5 grid h-9 w-9 place-items-center text-white/35 transition hover:bg-[#D43E17]/15 hover:text-[#EF9156]"
                              onClick={() =>
                                setAchievements((current) =>
                                  current.filter((item) => item.id !== achievement.id),
                                )
                              }
                              type="button"
                            >
                              <Trash2 size={14} />
                            </button>
                          </div>
                        ))}
                      </div>
                    </div>

                    <button
                      className="inline-flex items-center gap-2 bg-[#D43E17] px-5 py-3 text-xs font-medium text-white transition hover:bg-[#EF9156] hover:text-[#040203] disabled:opacity-50"
                      disabled={busy}
                      type="submit"
                    >
                      {busy ? "Saving…" : "Save profile & achievements"}
                      <Save size={14} />
                    </button>
                  </form>
                )}

                {activeTab === "projects" && (
                  <div className="space-y-6">
                    <form className={panelClass} onSubmit={saveProject}>
                      <div className="mb-6 flex items-end justify-between gap-4 border-b border-white/10 pb-4">
                        <div>
                          <p className="text-[9px] uppercase tracking-[0.18em] text-[#EF9156]">
                            01 / Project editor
                          </p>
                          <h2 className="mt-2 text-2xl font-medium tracking-[-0.05em]">
                            {editingProjectId ? "Edit project" : "Add a project"}
                          </h2>
                        </div>
                        <span className="text-[9px] uppercase tracking-[0.14em] text-white/35">
                          POST / PUT /api/projects
                        </span>
                      </div>
                      <div className="grid gap-4 sm:grid-cols-2">
                        {(
                          [
                            ["title", "Project title"],
                            ["category", "Category"],
                            ["year", "Year"],
                            ["githubUrl", "GitHub repository URL"],
                          ] as const
                        ).map(([field, label]) => (
                          <label className={labelClass} key={field}>
                            {label}
                            <input
                              className={inputClass}
                              onChange={(event) =>
                                setProjectForm((current) => ({
                                  ...current,
                                  [field]: event.target.value,
                                }))
                              }
                              placeholder={
                                field === "githubUrl"
                                  ? "https://github.com/owner/repository"
                                  : ""
                              }
                              required
                              type="text"
                              value={projectForm[field]}
                            />
                          </label>
                        ))}
                        <label className={`${labelClass} sm:col-span-2`}>
                          Description
                          <textarea
                            className={`${inputClass} min-h-24 resize-y`}
                            onChange={(event) =>
                              setProjectForm((current) => ({
                                ...current,
                                description: event.target.value,
                              }))
                            }
                            required
                            value={projectForm.description}
                          />
                        </label>
                        <label className={labelClass}>
                          Skills / stack tags (comma-separated)
                          <input
                            className={inputClass}
                            onChange={(event) =>
                              setProjectForm((current) => ({
                                ...current,
                                skills: event.target.value,
                              }))
                            }
                            placeholder="TypeScript, Next.js, REST API"
                            value={projectForm.skills}
                          />
                        </label>
                        <label className={labelClass}>
                          APIs &amp; integrations (one per line; enter “None” if there are none)
                          <textarea
                            className={`${inputClass} min-h-24 resize-y`}
                            onChange={(event) =>
                              setProjectForm((current) => ({
                                ...current,
                                apiUsage: event.target.value,
                              }))
                            }
                            placeholder="Pixela REST API via Python requests"
                            required
                            value={projectForm.apiUsage}
                          />
                        </label>
                        <label className={labelClass}>
                          Additional GitHub URLs (optional)
                          <input
                            className={inputClass}
                            onChange={(event) =>
                              setProjectForm((current) => ({
                                ...current,
                                additionalGithubUrls: event.target.value,
                              }))
                            }
                            placeholder="https://github.com/owner/another-repo"
                            value={projectForm.additionalGithubUrls}
                          />
                        </label>
                      </div>
                      <div className="mt-5 flex flex-wrap gap-3">
                        <button
                          className="inline-flex items-center gap-2 bg-[#D43E17] px-5 py-3 text-xs font-medium text-white transition hover:bg-[#EF9156] hover:text-[#040203] disabled:opacity-50"
                          disabled={busy}
                          type="submit"
                        >
                          {busy ? "Saving…" : editingProjectId ? "Update project" : "Create project"}
                          <Save size={14} />
                        </button>
                        {editingProjectId && (
                          <button
                            className="border border-white/15 px-4 py-3 text-xs text-white/65 transition hover:text-white"
                            onClick={() => {
                              setEditingProjectId(null);
                              setProjectForm(EMPTY_PROJECT);
                            }}
                            type="button"
                          >
                            Cancel edit
                          </button>
                        )}
                      </div>
                    </form>

                    <div className={panelClass}>
                      <div className="mb-5 flex items-center justify-between border-b border-white/10 pb-4">
                        <div>
                          <p className="text-[9px] uppercase tracking-[0.18em] text-[#EF9156]">
                            02 / Collection
                          </p>
                          <h2 className="mt-2 text-2xl font-medium tracking-[-0.05em]">
                            Projects <span className="text-white/35">({data?.projects.length ?? 0})</span>
                          </h2>
                        </div>
                        <span className="text-[9px] uppercase tracking-[0.14em] text-white/35">
                          DELETE /api/projects?id=…
                        </span>
                      </div>
                      <div className="divide-y divide-white/10">
                        {data?.projects.map((project) => (
                          <div
                            className="flex flex-col justify-between gap-4 py-4 sm:flex-row sm:items-center"
                            key={project.id}
                          >
                            <div className="min-w-0">
                              <h3 className="font-medium">{project.title}</h3>
                              <p className="mt-1 text-[10px] uppercase tracking-[0.12em] text-white/40">
                                {project.category} / {project.year}
                              </p>
                            </div>
                            <div className="flex shrink-0 gap-2">
                              <button
                                className="border border-white/15 px-3 py-2 text-[10px] uppercase tracking-[0.1em] text-white/65 transition hover:border-[#D43E17]/60 hover:text-white"
                                onClick={() => {
                                  setEditingProjectId(project.id);
                                  setProjectForm(projectToForm(project));
                                  setActiveTab("projects");
                                }}
                                type="button"
                              >
                                Edit
                              </button>
                              <button
                                aria-label={`Delete ${project.title}`}
                                className="grid h-9 w-9 place-items-center border border-white/10 text-white/40 transition hover:border-[#D43E17]/50 hover:text-[#EF9156]"
                                disabled={busy}
                                onClick={() => void removeProject(project)}
                                type="button"
                              >
                                <Trash2 size={14} />
                              </button>
                            </div>
                          </div>
                        ))}
                      </div>
                    </div>
                  </div>
                )}

                {activeTab === "skills" && (
                  <div className="space-y-6">
                    <form className={panelClass} onSubmit={saveSkill}>
                      <div className="mb-6 flex items-end justify-between gap-4 border-b border-white/10 pb-4">
                        <div>
                          <p className="text-[9px] uppercase tracking-[0.18em] text-[#EF9156]">
                            01 / Skill editor
                          </p>
                          <h2 className="mt-2 text-2xl font-medium tracking-[-0.05em]">
                            {editingSkillId ? "Edit skill" : "Add a skill"}
                          </h2>
                        </div>
                        <span className="text-[9px] uppercase tracking-[0.14em] text-white/35">
                          POST / PUT /api/skills
                        </span>
                      </div>
                      <div className="grid gap-4 sm:grid-cols-[minmax(0,1fr)_190px]">
                        <label className={labelClass}>
                          Skill name
                          <input
                            className={inputClass}
                            onChange={(event) => setSkillName(event.target.value)}
                            required
                            value={skillName}
                          />
                        </label>
                        <label className={labelClass}>
                          Progress
                          <select
                            className={inputClass}
                            onChange={(event) =>
                              setSkillStatus(
                                event.target.value === "learning"
                                  ? "learning"
                                  : "active",
                              )
                            }
                            value={skillStatus}
                          >
                            <option value="active">In practice</option>
                            <option value="learning">Learning</option>
                          </select>
                        </label>
                      </div>
                      <div className="mt-5 flex flex-wrap gap-3">
                        <button
                          className="inline-flex items-center gap-2 bg-[#D43E17] px-5 py-3 text-xs font-medium text-white transition hover:bg-[#EF9156] hover:text-[#040203] disabled:opacity-50"
                          disabled={busy}
                          type="submit"
                        >
                          {busy ? "Saving…" : editingSkillId ? "Update skill" : "Add skill"}
                          <Save size={14} />
                        </button>
                        {editingSkillId && (
                          <button
                            className="border border-white/15 px-4 py-3 text-xs text-white/65 transition hover:text-white"
                            onClick={() => {
                              setEditingSkillId(null);
                              setSkillName("");
                              setSkillStatus("active");
                            }}
                            type="button"
                          >
                            Cancel edit
                          </button>
                        )}
                      </div>
                    </form>

                    <div className={panelClass}>
                      <div className="mb-5 border-b border-white/10 pb-4">
                        <p className="text-[9px] uppercase tracking-[0.18em] text-[#EF9156]">
                          02 / Capability set
                        </p>
                        <h2 className="mt-2 text-2xl font-medium tracking-[-0.05em]">
                          Skills <span className="text-white/35">({data?.skills.length ?? 0})</span>
                        </h2>
                      </div>
                      <div className="divide-y divide-white/10">
                        {data?.skills.map((skill) => (
                          <div
                            className="flex flex-col justify-between gap-4 py-4 sm:flex-row sm:items-center"
                            key={skill.id}
                          >
                            <div className="flex items-center gap-3">
                              <span
                                className={`h-2 w-2 rounded-full ${
                                  skill.status === "learning"
                                    ? "bg-[#EF9156]"
                                    : "bg-[#D43E17]"
                                }`}
                              />
                              <div>
                                <h3 className="text-sm font-medium">{skill.name}</h3>
                                <p className="mt-1 text-[9px] uppercase tracking-[0.14em] text-white/40">
                                  {skill.status === "learning" ? "Learning" : "In practice"}
                                </p>
                              </div>
                            </div>
                            <div className="flex shrink-0 gap-2">
                              <button
                                className="border border-white/15 px-3 py-2 text-[10px] uppercase tracking-[0.1em] text-white/65 transition hover:border-[#D43E17]/60 hover:text-white"
                                onClick={() => {
                                  setEditingSkillId(skill.id);
                                  setSkillName(skill.name);
                                  setSkillStatus(skill.status);
                                }}
                                type="button"
                              >
                                Edit
                              </button>
                              <button
                                aria-label={`Delete ${skill.name}`}
                                className="grid h-9 w-9 place-items-center border border-white/10 text-white/40 transition hover:border-[#D43E17]/50 hover:text-[#EF9156]"
                                disabled={busy}
                                onClick={() => void removeSkill(skill)}
                                type="button"
                              >
                                <Trash2 size={14} />
                              </button>
                            </div>
                          </div>
                        ))}
                      </div>
                    </div>
                  </div>
                )}
              </section>
            </div>
          </>
        )}
      </div>

      {notice && (
        <div
          className={`fixed bottom-5 right-5 z-50 flex max-w-sm items-start gap-3 border px-4 py-3 text-xs shadow-2xl ${
            notice.kind === "success"
              ? "border-[#D43E17]/50 bg-[#111114] text-white"
              : "border-[#EF9156]/60 bg-[#111114] text-[#EF9156]"
          }`}
          role={notice.kind === "error" ? "alert" : "status"}
        >
          {notice.kind === "success" ? (
            <Check className="mt-0.5 shrink-0 text-[#EF9156]" size={15} />
          ) : (
            <ShieldCheck className="mt-0.5 shrink-0" size={15} />
          )}
          {notice.message}
        </div>
      )}
    </main>
  );
}
