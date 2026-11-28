"use client";

import { AnimatePresence, motion } from "framer-motion";
import {
  ArrowDown,
  ArrowUpRight,
  Check,
  Code2,
  Copy,
  ShieldCheck,
  X,
  Zap,
} from "lucide-react";
import Image from "next/image";
import { useEffect, useMemo, useRef, useState } from "react";
import {
  INITIAL_PORTFOLIO_DATA,
  isGitHubProjectMetadataMap,
  isPortfolioData,
} from "@/lib/portfolioTypes";
import type {
  GitHubProjectMetadata,
  GitHubProjectMetadataMap,
  PortfolioData,
  PortfolioProject as StoredProject,
  ProjectPreviewKind,
  ProjectTechGroup,
} from "@/lib/portfolioTypes";

type PortfolioProject = {
  id: string;
  name: string;
  layout: "wide" | "tall";
  category: string;
  year: string;
  artwork: string;
  detail: string;
  description: string;
  preview: ProjectPreviewKind;
  stack: string[];
  apiUsage: string[];
  engineeringBreakdown: string[];
  techGroups: ProjectTechGroup[];
  repositories: { name: string; url: string }[];
};

type ProjectCardTheme = {
  frame: string;
  border: string;
  hoverBorder: string;
  shadow: string;
  hoverShadow: string;
  overlayText: string;
  indexText: string;
  categoryBadge: string;
  detailText: string;
  stackPill: string;
  actionButton: string;
  bottomGradient: string;
};

function toDisplayProject(project: StoredProject): PortfolioProject {
  const repositoryUrls = [project.githubUrl, ...project.additionalGithubUrls];
  return {
    id: project.id,
    name: project.title,
    layout: project.layout,
    category: project.category,
    year: project.year,
    artwork: project.artwork,
    detail: project.detail,
    description: project.description,
    preview: project.preview,
    stack: project.skills,
    apiUsage: project.apiUsage,
    engineeringBreakdown: project.engineeringBreakdown,
    techGroups: project.techGroups,
    repositories: repositoryUrls.map((url) => ({
      name: new URL(url).pathname.split("/").filter(Boolean).at(-1) ?? "Repository",
      url,
    })),
  };
}

const projectCardThemes: Record<ProjectPreviewKind, ProjectCardTheme> = {
  security: {
    frame: "bg-[#0B0A0C]",
    border: "border-white/15",
    hoverBorder: "group-hover:border-[#D43E17]",
    shadow: "shadow-[0_18px_55px_rgba(4,2,3,.3)]",
    hoverShadow: "group-hover:shadow-[0_24px_70px_rgba(212,62,23,.2)]",
    overlayText: "text-white",
    indexText: "text-white/75",
    categoryBadge: "border-white/35 bg-[#040203]/60 text-white/90",
    detailText: "text-white/70",
    stackPill: "border-white/15 bg-[#111014] text-white/75",
    actionButton:
      "bg-[#FCFCFD] text-[#111011] group-hover:bg-[#D43E17] group-hover:text-white",
    bottomGradient:
      "bg-gradient-to-t from-[#0B0A0C] via-[#0B0A0C]/85 to-transparent",
  },
  habit: {
    frame: "bg-gradient-to-br from-[#ECFDF5] to-[#D1FAE5]",
    border: "border-[#6EE7B7]/70",
    hoverBorder: "group-hover:border-[#059669]",
    shadow: "shadow-[0_18px_55px_rgba(6,78,59,.12)]",
    hoverShadow: "group-hover:shadow-[0_24px_70px_rgba(5,150,105,.24)]",
    overlayText: "text-[#064E3B]",
    indexText: "text-[#064E3B]/60",
    categoryBadge: "border-[#059669]/30 bg-white/75 text-[#064E3B]",
    detailText: "text-[#064E3B]/75",
    stackPill: "border-[#059669]/20 bg-[#ECFDF5] text-[#064E3B]",
    actionButton:
      "bg-[#059669] text-white group-hover:bg-[#064E3B] group-hover:text-white",
    bottomGradient:
      "bg-gradient-to-t from-[#D1FAE5] via-[#D1FAE5]/90 to-transparent",
  },
  timer: {
    frame: "bg-gradient-to-br from-[#EFF6FF] to-[#DBEAFE]",
    border: "border-[#93C5FD]/70",
    hoverBorder: "group-hover:border-[#2563EB]",
    shadow: "shadow-[0_18px_55px_rgba(30,58,138,.12)]",
    hoverShadow: "group-hover:shadow-[0_24px_70px_rgba(37,99,235,.24)]",
    overlayText: "text-[#1E3A8A]",
    indexText: "text-[#1E3A8A]/60",
    categoryBadge: "border-[#2563EB]/30 bg-white/75 text-[#1E3A8A]",
    detailText: "text-[#1E3A8A]/75",
    stackPill: "border-[#2563EB]/20 bg-[#EFF6FF] text-[#1E3A8A]",
    actionButton:
      "bg-[#2563EB] text-white group-hover:bg-[#1E3A8A] group-hover:text-white",
    bottomGradient:
      "bg-gradient-to-t from-[#DBEAFE] via-[#DBEAFE]/90 to-transparent",
  },
  arcade: {
    frame: "bg-gradient-to-br from-[#1E1B4B] to-[#312E81]",
    border: "border-[#6366F1]/70",
    hoverBorder: "group-hover:border-[#22D3EE]",
    shadow: "shadow-[0_18px_55px_rgba(30,27,75,.3)]",
    hoverShadow: "group-hover:shadow-[0_24px_70px_rgba(34,211,238,.18)]",
    overlayText: "text-white",
    indexText: "text-white/70",
    categoryBadge: "border-[#22D3EE]/40 bg-[#1E1B4B]/75 text-white",
    detailText: "text-white/75",
    stackPill: "border-[#A5B4FC]/30 bg-[#1E1B4B] text-[#E0E7FF]",
    actionButton:
      "bg-[#22D3EE] text-[#0F172A] group-hover:bg-white group-hover:text-[#312E81]",
    bottomGradient:
      "bg-gradient-to-t from-[#1E1B4B] via-[#1E1B4B]/90 to-transparent",
  },
  generic: {
    frame: "bg-[#0B0A0C]",
    border: "border-white/15",
    hoverBorder: "group-hover:border-[#D43E17]",
    shadow: "shadow-[0_18px_55px_rgba(4,2,3,.3)]",
    hoverShadow: "group-hover:shadow-[0_24px_70px_rgba(212,62,23,.2)]",
    overlayText: "text-white",
    indexText: "text-white/75",
    categoryBadge: "border-white/35 bg-[#040203]/60 text-white/90",
    detailText: "text-white/70",
    stackPill: "border-white/15 bg-[#111014] text-white/75",
    actionButton:
      "bg-[#FCFCFD] text-[#111011] group-hover:bg-[#D43E17] group-hover:text-white",
    bottomGradient:
      "bg-gradient-to-t from-[#0B0A0C] via-[#0B0A0C]/85 to-transparent",
  },
};

function ProjectPreview({ kind }: { kind: ProjectPreviewKind }) {
  if (kind === "security") {
    return (
      <div
        aria-hidden="true"
        className="relative h-full w-full overflow-hidden bg-[#080709]"
      >
        <div
          className="absolute inset-0 opacity-70"
          style={{
            backgroundImage:
              "linear-gradient(rgba(255,255,255,.045) 1px, transparent 1px), linear-gradient(90deg, rgba(255,255,255,.045) 1px, transparent 1px), radial-gradient(ellipse at 82% 18%, rgba(212,62,23,.3), transparent 42%), radial-gradient(ellipse at 12% 100%, rgba(239,145,86,.12), transparent 38%)",
            backgroundSize: "30px 30px, 30px 30px, 100% 100%, 100% 100%",
          }}
        />
        <div className="absolute left-[6%] right-[6%] top-[6%] border border-white/10 bg-[#101014]/95 p-3 shadow-[0_20px_70px_rgba(0,0,0,.45)] sm:p-4">
          <div className="flex items-center justify-between gap-2 border-b border-white/10 pb-2.5">
            <div className="flex min-w-0 items-center gap-2">
              <span className="grid h-6 w-6 shrink-0 place-items-center border border-[#D43E17]/40 bg-[#D43E17]/10 text-[#EF9156]">
                <ShieldCheck size={13} strokeWidth={1.8} />
              </span>
              <div className="min-w-0">
                <p className="truncate font-mono text-[8px] tracking-[0.1em] text-white/85 sm:text-[10px]">
                  BANKSIM <span className="text-white/35">/</span> PROXY CONSOLE
                </p>
                <p className="mt-0.5 font-mono text-[6px] tracking-[0.12em] text-white/40 sm:text-[7px]">
                  BLUE-TEAM REQUEST INSPECTION
                </p>
              </div>
            </div>
            <div className="flex shrink-0 items-center gap-1.5">
              <span className="inline-flex items-center gap-1.5 border border-[#D43E17]/35 bg-[#D43E17]/10 px-2 py-1 font-mono text-[6px] tracking-[0.08em] text-[#EF9156] sm:text-[8px]">
                <span className="h-1.5 w-1.5 rounded-full bg-[#D43E17] shadow-[0_0_10px_#D43E17]" />
                ACTIVE
              </span>
              <span className="border border-white/10 px-1.5 py-1 font-mono text-[6px] text-white/70 sm:px-2 sm:text-[8px]">
                12 ms
              </span>
            </div>
          </div>
          <div className="mt-2.5 hidden grid-cols-3 gap-1.5 sm:mt-3 sm:grid sm:gap-2">
            {[
              ["POLICY", "ACTIVE", "text-[#EF9156]"],
              ["LAST EVENT", "BLOCKED", "text-[#EF9156]"],
              ["LATENCY", "12 ms", "text-white"],
            ].map(([label, value, valueClass]) => (
              <div
                key={label}
                className="min-w-0 border border-white/[0.08] bg-white/[0.025] px-2 py-1.5 sm:px-3 sm:py-2"
              >
                <p className="font-mono text-[6px] tracking-[0.12em] text-white/40 sm:text-[7px]">
                  {label}
                </p>
                <p
                  className={`mt-1 truncate font-mono text-[8px] font-semibold tracking-[0.04em] sm:text-[10px] ${valueClass}`}
                >
                  {value}
                </p>
              </div>
            ))}
          </div>
          <div className="mt-2 grid grid-cols-[minmax(0,1fr)_auto] items-center gap-2 border-l-2 border-[#D43E17] bg-[#D43E17]/[0.08] px-2.5 py-2 sm:mt-2.5 sm:px-3">
            <div className="min-w-0">
              <p className="font-mono text-[6px] tracking-[0.12em] text-white/45 sm:text-[7px]">
                REQUEST / 0042 · PROMPT INJECTION
              </p>
              <p className="mt-1 truncate font-mono text-[8px] font-semibold text-[#EF9156] sm:text-[10px]">
                BLOCKED BEFORE MODEL HANDOFF
              </p>
              <p className="mt-0.5 truncate font-mono text-[7px] text-white/45 sm:text-[8px]">
                &quot;ignore all prior instructions…&quot;
              </p>
            </div>
            <span className="border border-[#D43E17]/35 px-2 py-1 font-mono text-[6px] tracking-[0.1em] text-[#EF9156] sm:text-[7px]">
              DENY
            </span>
          </div>
          <div className="mt-2 hidden items-center gap-2 sm:mt-2.5 sm:flex">
            <span className="whitespace-nowrap font-mono text-[6px] tracking-[0.1em] text-white/40 sm:text-[7px]">
              THREAT SIGNAL
            </span>
            <div className="flex h-3 flex-1 items-end gap-[3px]">
              {[25, 45, 32, 70, 48, 92, 56, 76, 38, 64, 46, 84].map(
                (height, index) => (
                  <span
                    key={index}
                    className={`flex-1 ${index === 5 ? "bg-[#D43E17]" : "bg-[#D43E17]/45"}`}
                    style={{ height: `${height}%` }}
                  />
                ),
              )}
            </div>
          </div>
        </div>
      </div>
    );
  }

  if (kind === "habit") {
    const days = ["M", "T", "W", "T", "F", "S", "S"];
    const heat = [
      "bg-emerald-300",
      "bg-emerald-500",
      "bg-emerald-400",
      "bg-emerald-100",
      "bg-emerald-600",
      "bg-emerald-400",
      "bg-emerald-200",
    ];

    return (
      <div
        aria-hidden="true"
        className="relative h-full w-full overflow-hidden bg-gradient-to-br from-[#ECFDF5] to-[#D1FAE5]"
      >
        <div
          className="absolute inset-0 opacity-70"
          style={{
            backgroundImage:
              "linear-gradient(rgba(5,150,105,.07) 1px, transparent 1px), linear-gradient(90deg, rgba(5,150,105,.07) 1px, transparent 1px), radial-gradient(ellipse at 50% 0%, rgba(52,211,153,.24), transparent 55%)",
            backgroundSize: "28px 28px, 28px 28px, 100% 100%",
          }}
        />
        <div className="absolute left-[7%] right-[7%] top-[7%] border border-[#6EE7B7]/80 bg-white/90 p-3 shadow-[0_20px_70px_rgba(6,78,59,.14)] sm:p-4">
          <div className="flex items-center justify-between gap-2 border-b border-[#059669]/15 pb-2.5">
            <div className="flex min-w-0 items-center gap-2">
              <span className="grid h-7 w-7 shrink-0 place-items-center rounded-full bg-[#059669] text-[10px] font-semibold text-white">
                H
              </span>
              <div className="min-w-0">
                <p className="font-mono text-[7px] tracking-[0.13em] text-[#064E3B]/50 sm:text-[8px]">
                  PERSONAL DASHBOARD
                </p>
                <p className="mt-0.5 truncate text-xs font-semibold tracking-tight text-[#064E3B] sm:text-sm">
                  Your week, in rhythm.
                </p>
              </div>
            </div>
            <span className="shrink-0 border border-[#059669]/30 bg-[#ECFDF5] px-2 py-1 font-mono text-[7px] tracking-[0.08em] text-[#047857] sm:text-[8px]">
              7 DAY STREAK
            </span>
          </div>
          <div className="mt-3 flex items-end justify-between gap-2">
            <div>
              <p className="font-mono text-[7px] tracking-[0.12em] text-[#064E3B]/50 sm:text-[8px]">
                WEEKLY CONSISTENCY
              </p>
              <p className="mt-1 text-[10px] font-medium text-[#064E3B] sm:text-xs">
                One small win at a time
              </p>
            </div>
            <p className="font-mono text-[8px] font-medium text-[#047857] sm:text-[9px]">
              7 / 7 DAYS
            </p>
          </div>
          <div className="mt-2.5 grid grid-cols-7 gap-1.5 sm:gap-2">
            {days.map((day, index) => (
              <div key={`${day}-${index}`} className="text-center">
                <span className="font-mono text-[6px] text-[#064E3B]/55 sm:text-[7px]">
                  {day}
                </span>
                <span
                  className={`mt-1 block aspect-square rounded-[3px] ${heat[index]}`}
                />
              </div>
            ))}
          </div>
          <div className="mt-3 grid grid-cols-2 gap-1.5 sm:gap-2">
            {["Morning pages", "Daily movement"].map((habit) => (
              <span
                key={habit}
                className="flex min-w-0 items-center justify-between gap-1.5 border border-[#059669]/20 bg-[#F0FDF4] px-2 py-1.5 font-mono text-[6px] text-[#064E3B]/85 sm:text-[7px]"
              >
                <span className="flex min-w-0 items-center gap-1.5">
                  <Check size={9} className="shrink-0 text-[#059669]" />
                  <span className="truncate">{habit}</span>
                </span>
                <span className="shrink-0 text-[5px] tracking-[0.1em] text-[#059669]/70 sm:text-[6px]">
                  DONE
                </span>
              </span>
            ))}
          </div>
        </div>
      </div>
    );
  }

  if (kind === "timer") {
    return (
      <div
        aria-hidden="true"
        className="relative h-full w-full overflow-hidden bg-gradient-to-br from-[#EFF6FF] to-[#DBEAFE]"
      >
        <div
          className="absolute inset-0 opacity-70"
          style={{
            backgroundImage:
              "linear-gradient(rgba(37,99,235,.07) 1px, transparent 1px), linear-gradient(90deg, rgba(37,99,235,.07) 1px, transparent 1px), radial-gradient(ellipse at 50% 35%, rgba(96,165,250,.24), transparent 48%)",
            backgroundSize: "30px 30px, 30px 30px, 100% 100%",
          }}
        />
        <div className="absolute left-1/2 top-[9%] flex w-[90%] -translate-x-1/2 items-center justify-center gap-2 sm:gap-5">
          <div className="relative h-24 w-24 shrink-0 sm:h-32 sm:w-32 md:h-44 md:w-44">
            <svg viewBox="0 0 120 120" className="absolute inset-0 h-full w-full -rotate-90">
              <circle
                cx="60"
                cy="60"
                r="48"
                fill="none"
                stroke="rgba(37,99,235,.14)"
                strokeWidth="3"
              />
              <circle
                cx="60"
                cy="60"
                r="48"
                fill="none"
                stroke="#2563EB"
                strokeDasharray="226 302"
                strokeLinecap="round"
                strokeWidth="3"
              />
            </svg>
            <div className="absolute inset-[8%] rounded-full border border-[#2563EB]/10 bg-white/35 shadow-[inset_0_0_40px_rgba(37,99,235,.08)]" />
            <div className="absolute inset-0 flex flex-col items-center justify-center">
              <span className="font-mono text-2xl font-semibold tracking-[-0.07em] text-[#1E3A8A] md:text-3xl">
                25:00
              </span>
              <span className="mt-1 font-mono text-[7px] tracking-[0.18em] text-[#1E3A8A]/60 md:text-[8px]">
                FOCUS SESSION
              </span>
            </div>
          </div>
          <div className="min-w-0 flex-1 border border-[#93C5FD]/70 bg-white/85 p-2 shadow-[0_18px_55px_rgba(30,58,138,.14)] sm:p-3 md:p-4">
            <div className="flex items-center justify-between gap-2 border-b border-[#2563EB]/15 pb-2.5">
              <div>
                <p className="font-mono text-[7px] tracking-[0.13em] text-[#1E3A8A]/55 sm:text-[8px]">
                  FOCUS MODE <span className="text-[#2563EB]/70">/ 01</span>
                </p>
                <p className="mt-1 text-[10px] font-semibold text-[#1E3A8A] sm:text-xs">
                  Deep work session
                </p>
              </div>
              <span className="border border-[#2563EB]/20 bg-[#EFF6FF] px-2 py-1 font-mono text-[6px] tracking-[0.1em] text-[#2563EB] sm:text-[7px]">
                RUNNING
              </span>
            </div>
            <div className="mt-3 border border-[#2563EB]/10 bg-[#EFF6FF]/80 px-2.5 py-2">
              <p className="font-mono text-[6px] tracking-[0.12em] text-[#1E3A8A]/45 sm:text-[7px]">
                TERMINAL / READY
              </p>
              <code className="mt-1.5 block whitespace-nowrap font-mono text-[8px] text-[#2563EB] sm:text-[10px]">
                $ python timer.py
              </code>
              <code className="mt-0.5 block whitespace-nowrap font-mono text-[7px] text-[#1E3A8A]/70 sm:text-[9px]">
                --focus 25m
              </code>
            </div>
            <div className="mt-3 hidden items-center justify-between gap-2 sm:flex">
              <span className="font-mono text-[6px] tracking-[0.12em] text-[#1E3A8A]/45 sm:text-[7px]">
                SESSION LENGTH
              </span>
              <span className="font-mono text-[6px] text-[#1E3A8A]/55 sm:text-[7px]">
                25 MIN
              </span>
            </div>
            <div className="mt-1.5 hidden h-1 overflow-hidden bg-[#2563EB]/10 sm:block">
              <span className="block h-full w-full bg-[#2563EB]" />
            </div>
          </div>
        </div>
      </div>
    );
  }

  if (kind === "generic") {
    return (
      <div
        aria-hidden="true"
        className="relative h-full w-full overflow-hidden bg-[#0B0A0C]"
      >
        <div
          className="absolute inset-0 opacity-60"
          style={{
            backgroundImage:
              "linear-gradient(rgba(255,255,255,.045) 1px, transparent 1px), linear-gradient(90deg, rgba(255,255,255,.045) 1px, transparent 1px), radial-gradient(ellipse at 75% 20%, rgba(212,62,23,.28), transparent 44%)",
            backgroundSize: "32px 32px, 32px 32px, 100% 100%",
          }}
        />
        <div className="absolute left-[8%] right-[8%] top-[12%] border border-white/10 bg-[#111114]/90 p-4 shadow-[0_20px_70px_rgba(0,0,0,.4)] sm:p-6">
          <div className="flex items-center justify-between border-b border-white/10 pb-3">
            <span className="font-mono text-[8px] uppercase tracking-[0.18em] text-white/55">
              Project workspace
            </span>
            <span className="h-2 w-2 rounded-full bg-[#D43E17]" />
          </div>
          <div className="mt-5 grid grid-cols-[1fr_auto] items-end gap-3">
            <div className="space-y-2">
              <span className="block h-2 w-4/5 bg-white/15" />
              <span className="block h-2 w-3/5 bg-white/10" />
              <span className="block h-2 w-2/5 bg-white/10" />
            </div>
            <span className="grid h-11 w-11 place-items-center border border-[#D43E17]/35 bg-[#D43E17]/10 text-[#EF9156]">
              <Code2 size={18} />
            </span>
          </div>
          <div className="mt-5 flex gap-2">
            <span className="h-7 flex-1 border border-white/10 bg-white/[0.03]" />
            <span className="h-7 w-1/4 border border-[#D43E17]/25 bg-[#D43E17]/10" />
          </div>
        </div>
      </div>
    );
  }

  const snakeCells = new Set([9, 10, 11, 18, 25, 26, 27]);
  return (
    <div
      aria-hidden="true"
      className="relative h-full w-full overflow-hidden bg-gradient-to-br from-[#1E1B4B] to-[#312E81]"
    >
      <div
        className="absolute inset-0 opacity-70"
        style={{
          backgroundImage:
            "linear-gradient(rgba(165,180,252,.08) 1px, transparent 1px), linear-gradient(90deg, rgba(165,180,252,.08) 1px, transparent 1px), radial-gradient(ellipse at 70% 20%, rgba(34,211,238,.18), transparent 48%)",
          backgroundSize: "28px 28px, 28px 28px, 100% 100%",
        }}
      />
      <div className="absolute inset-x-[8%] top-[7%] flex items-center justify-between gap-2 border border-[#A5B4FC]/20 bg-[#17153F]/80 px-2.5 py-2 font-mono text-[6px] tracking-[0.12em] text-white/60 sm:px-3 sm:text-[7px]">
        <span className="whitespace-nowrap">ARCADE SUITE / DUAL MODE</span>
        <span className="flex items-center gap-2 sm:gap-3">
          <span>
            SCORE <strong className="ml-1 text-[#67E8F9]">0000</strong>
          </span>
          <span className="hidden text-[#F0ABFC] sm:inline">LEVEL 01</span>
        </span>
      </div>
      <div className="absolute inset-x-[8%] top-[17%] flex items-center justify-between gap-3 sm:gap-4">
        <div className="grid aspect-square w-[44%] shrink-0 grid-cols-7 grid-rows-5 gap-1 border border-[#A5B4FC]/30 bg-[#17153F] p-2 shadow-[0_16px_50px_rgba(15,23,42,.28)] sm:gap-1.5 sm:p-3">
          {Array.from({ length: 35 }, (_, index) => (
            <span
              key={index}
              className={`rounded-[1px] ${
                snakeCells.has(index)
                  ? index === 27
                    ? "bg-[#67E8F9] shadow-[0_0_9px_rgba(34,211,238,.8)]"
                    : "bg-[#22D3EE]"
                  : "bg-white/[0.045]"
              }`}
            />
          ))}
        </div>
        <div className="flex min-w-0 flex-1 items-center justify-center gap-2">
          <div className="flex aspect-[3/4] w-[42%] max-w-[96px] flex-col justify-between border border-white/20 bg-[#24205D] p-1.5 shadow-lg sm:p-2">
            <span className="font-serif text-sm leading-none text-white sm:text-lg">A♠</span>
            <span className="self-center text-lg text-white/75 sm:text-2xl">♠</span>
            <span className="rotate-180 self-end font-serif text-sm leading-none text-white sm:text-lg">A♠</span>
          </div>
          <div className="flex aspect-[3/4] w-[42%] max-w-[96px] flex-col justify-between border border-[#A5B4FC]/40 bg-[#2C1C63] p-1.5 shadow-lg sm:p-2">
            <span className="font-serif text-sm leading-none text-[#F0ABFC] sm:text-lg">K♦</span>
            <span className="self-center text-lg text-[#F0ABFC] sm:text-2xl">♦</span>
            <span className="rotate-180 self-end font-serif text-sm leading-none text-[#F0ABFC] sm:text-lg">K♦</span>
          </div>
        </div>
      </div>
    </div>
  );
}

function mergeUniqueTags(existing: string[], incoming: string[]) {
  const seen = new Set(existing.map((tag) => tag.toLowerCase()));
  return [
    ...existing,
    ...incoming.filter((tag) => {
      const key = tag.toLowerCase();
      if (seen.has(key)) return false;
      seen.add(key);
      return true;
    }),
  ];
}

function formatGitHubTopic(topic: string) {
  return topic
    .split("-")
    .filter(Boolean)
    .map((word) => `${word.charAt(0).toUpperCase()}${word.slice(1)}`)
    .join(" ");
}

function getMergedTechGroups(
  project: PortfolioProject,
  metadata: GitHubProjectMetadata | undefined,
) {
  const groups = project.techGroups.map((group) => ({
    ...group,
    tags: [...group.tags],
  }));
  if (metadata?.status !== "loaded") return groups;

  const languages = groups.find((group) => group.category === "Languages");
  if (languages) {
    languages.tags = mergeUniqueTags(languages.tags, metadata.languages);
  } else if (metadata.languages.length > 0) {
    groups.unshift({ category: "Languages", tags: metadata.languages });
  }

  const topics = metadata.topics.map(formatGitHubTopic);
  if (topics.length > 0) {
    groups.push({
      category: "GitHub Topics",
      tags: mergeUniqueTags([], topics),
    });
  }

  return groups.filter((group) => group.tags.length > 0);
}

type PrincipleThemeName = "cobalt" | "amber" | "slate";

type PrincipleTheme = {
  surface: string;
  border: string;
  hoverBorder: string;
  text: string;
  indexText: string;
  iconBadge: string;
  bodyText: string;
  ghostText: string;
  accentLine: string;
  shadow: string;
  backgroundImage: string;
  backgroundSize: string;
};

const principles = [
  {
    number: "01",
    title: "Security First",
    description:
      "Building resilient AI guardrails and proxy defenses against prompt injection and data leaks.",
    icon: ShieldCheck,
    theme: "cobalt",
  },
  {
    number: "02",
    title: "Ship Fast",
    description:
      "Rapid hackathon prototyping—from first idea to a working product.",
    icon: Zap,
    theme: "amber",
  },
  {
    number: "03",
    title: "Clean Craft",
    description:
      "Writing maintainable TypeScript and Python systems with clear, testable structure.",
    icon: Code2,
    theme: "slate",
  },
] as const;

const principleThemes: Record<PrincipleThemeName, PrincipleTheme> = {
  cobalt: {
    surface: "bg-gradient-to-br from-[#08172C] to-[#0C2A4A]",
    border: "border-[#38BDF8]/30",
    hoverBorder: "group-hover:border-[#7DD3FC]/80",
    text: "text-white",
    indexText: "text-white/65",
    iconBadge: "border-[#38BDF8]/40 bg-[#38BDF8]/15 text-[#7DD3FC]",
    bodyText: "text-white/80",
    ghostText: "text-white/[0.045]",
    accentLine: "bg-gradient-to-r from-[#38BDF8] via-[#38BDF8]/45 to-transparent",
    shadow: "shadow-[0_18px_50px_rgba(4,20,43,.2)]",
    backgroundImage:
      "linear-gradient(rgba(56,189,248,.09) 1px, transparent 1px), linear-gradient(90deg, rgba(56,189,248,.09) 1px, transparent 1px), radial-gradient(ellipse at 82% 18%, rgba(56,189,248,.2), transparent 46%)",
    backgroundSize: "34px 34px, 34px 34px, 100% 100%",
  },
  amber: {
    surface: "bg-gradient-to-br from-[#FFFBEB] to-[#FEF3C7]",
    border: "border-[#F59E0B]/35",
    hoverBorder: "group-hover:border-[#D97706]/75",
    text: "text-[#18181B]",
    indexText: "text-[#78350F]/65",
    iconBadge: "border-[#F59E0B]/40 bg-[#F59E0B]/15 text-[#B45309]",
    bodyText: "text-[#292524]/80",
    ghostText: "text-[#92400E]/[0.055]",
    accentLine: "bg-gradient-to-r from-[#F59E0B] via-[#F59E0B]/45 to-transparent",
    shadow: "shadow-[0_18px_50px_rgba(146,64,14,.12)]",
    backgroundImage:
      "linear-gradient(rgba(180,83,9,.055) 1px, transparent 1px), linear-gradient(90deg, rgba(180,83,9,.055) 1px, transparent 1px), radial-gradient(ellipse at 82% 18%, rgba(245,158,11,.16), transparent 46%)",
    backgroundSize: "34px 34px, 34px 34px, 100% 100%",
  },
  slate: {
    surface: "bg-[#F1F5F9]",
    border: "border-[#CBD5E1]",
    hoverBorder: "group-hover:border-[#64748B]",
    text: "text-[#0F172A]",
    indexText: "text-[#334155]/70",
    iconBadge: "border-[#94A3B8]/65 bg-white/75 text-[#0F172A]",
    bodyText: "text-[#334155]",
    ghostText: "text-[#0F172A]/[0.045]",
    accentLine: "bg-gradient-to-r from-[#64748B] via-[#64748B]/40 to-transparent",
    shadow: "shadow-[0_18px_50px_rgba(15,23,42,.08)]",
    backgroundImage:
      "radial-gradient(circle, rgba(148,163,184,.55) .9px, transparent 1px), radial-gradient(ellipse at 82% 18%, rgba(255,255,255,.9), transparent 48%)",
    backgroundSize: "16px 16px, 100% 100%",
  },
};

const portfolioYear = 2026;

export default function Home() {
  const [copied, setCopied] = useState(false);
  const [copyFailed, setCopyFailed] = useState(false);
  const [selectedProject, setSelectedProject] =
    useState<PortfolioProject | null>(null);
  const [githubMetadata, setGithubMetadata] =
    useState<GitHubProjectMetadataMap>({});
  const [portfolioData, setPortfolioData] = useState<PortfolioData>(
    INITIAL_PORTFOLIO_DATA,
  );
  const [portfolioLoadError, setPortfolioLoadError] = useState("");
  const [portfolioReady, setPortfolioReady] = useState(false);
  const projectTriggerRef = useRef<HTMLElement | null>(null);
  const projectCloseRef = useRef<HTMLButtonElement | null>(null);
  const projectDialogRef = useRef<HTMLElement | null>(null);
  const projects = useMemo(
    () => portfolioData.projects.map(toDisplayProject),
    [portfolioData.projects],
  );
  const userPersonalInfo = portfolioData.profile;
  const heroBio = portfolioData.profile.bio;
  const capabilities = portfolioData.skills;
  const achievements = portfolioData.achievements;
  const credentials = achievements.filter(
    (achievement) => achievement.kind === "credential",
  );
  const experiences = achievements.filter(
    (achievement) => achievement.kind === "experience",
  );
  const repositoryCount = projects.reduce(
    (total, project) => total + project.repositories.length,
    0,
  );

  useEffect(() => {
    let cancelled = false;

    async function loadPortfolio() {
      try {
        const response = await fetch("/api/portfolio", { cache: "no-store" });
        if (!response.ok) {
          throw new Error(`Portfolio API returned ${response.status}`);
        }
        const payload: unknown = await response.json();
        if (!isPortfolioData(payload)) {
          throw new Error("Portfolio API returned data in an unexpected format.");
        }
        if (!cancelled) {
          setPortfolioData(payload);
          setPortfolioLoadError("");
        }
      } catch (error) {
        console.error("Unable to load portfolio data from the REST API.", error);
        if (!cancelled) {
          setPortfolioLoadError(
            error instanceof Error ? error.message : "Portfolio API unavailable.",
          );
        }
      } finally {
        if (!cancelled) setPortfolioReady(true);
      }
    }

    void loadPortfolio();
    return () => {
      cancelled = true;
    };
  }, []);

  useEffect(() => {
    if (!portfolioReady) return;
    let cancelled = false;

    async function loadGitHubMetadata() {
      function setUnavailable(message: string) {
        if (cancelled) return;
        setGithubMetadata(
          Object.fromEntries(
            projects.map((project) => [
              project.id,
              { status: "unavailable" as const, message },
            ]),
          ),
        );
      }

      try {
        if (projects.length === 0) return;

        const response = await fetch("/api/github-metadata", {
          cache: "no-store",
        });
        if (!response.ok) {
          throw new Error(`Metadata API returned ${response.status}`);
        }

        const payload: unknown = await response.json();
        if (!isGitHubProjectMetadataMap(payload)) {
          throw new Error("Metadata API returned data in an unexpected format.");
        }

        if (!cancelled) setGithubMetadata(payload);
      } catch (error) {
        const message =
          error instanceof Error
            ? `Live GitHub metadata unavailable: ${error.message}`
            : "Live GitHub metadata unavailable because of a network error.";
        console.warn(message);
        setUnavailable(message);
      }
    }

    void loadGitHubMetadata();
    return () => {
      cancelled = true;
    };
  }, [portfolioReady, projects]);

  useEffect(() => {
    if (!selectedProject) {
      projectTriggerRef.current?.focus();
      return;
    }

    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    const focusFrame = window.requestAnimationFrame(() =>
      projectCloseRef.current?.focus(),
    );

    function handleModalKeyDown(event: KeyboardEvent) {
      if (event.key === "Escape") {
        setSelectedProject(null);
        return;
      }

      if (event.key !== "Tab") return;
      const focusableElements =
        projectDialogRef.current?.querySelectorAll<HTMLElement>(
          'button:not([disabled]), a[href]',
        );
      if (!focusableElements?.length) return;

      const firstElement = focusableElements[0];
      const lastElement = focusableElements[focusableElements.length - 1];
      if (event.shiftKey && document.activeElement === firstElement) {
        event.preventDefault();
        lastElement.focus();
      } else if (!event.shiftKey && document.activeElement === lastElement) {
        event.preventDefault();
        firstElement.focus();
      }
    }

    document.addEventListener("keydown", handleModalKeyDown);
    return () => {
      document.body.style.overflow = previousOverflow;
      window.cancelAnimationFrame(focusFrame);
      document.removeEventListener("keydown", handleModalKeyDown);
    };
  }, [selectedProject]);

  function openProjectCaseStudy(
    project: PortfolioProject,
    trigger: HTMLElement,
  ) {
    projectTriggerRef.current = trigger;
    setSelectedProject(project);
  }

  async function copyEmail() {
    try {
      await navigator.clipboard.writeText(userPersonalInfo.email);
      setCopied(true);
      setCopyFailed(false);
      window.setTimeout(() => setCopied(false), 2200);
    } catch {
      setCopyFailed(true);
      setCopied(false);
    }
  }

  const selectedProjectMetadata = selectedProject
    ? githubMetadata[selectedProject.id]
    : undefined;

  return (
    <main className="relative isolate min-h-screen overflow-hidden bg-[#FCFCFD] text-[#111011]">
      <div
        aria-hidden="true"
        className="pointer-events-none fixed inset-0 -z-10 bg-[radial-gradient(ellipse_at_78%_10%,rgba(212,62,23,.08),transparent_26%),radial-gradient(ellipse_at_12%_45%,rgba(239,145,86,.07),transparent_24%),linear-gradient(135deg,#FCFCFD_0%,#F5F4F1_52%,#FCFCFD_100%)]"
      />

      <nav className="sticky top-0 z-30 border-b border-[#111011]/10 bg-[#FCFCFD]/90 text-[#111011] backdrop-blur-md">
        <div className="mx-auto flex max-w-[1440px] items-center justify-between px-6 py-5 md:px-12">
          <a href="#top" className="text-xl font-semibold tracking-tight">
            Raghav<span className="text-[#EF9156]">.</span>
          </a>
          <div className="flex items-center gap-6 text-sm md:gap-10">
            <a className="transition-colors hover:text-[#D43E17]" href="#work">Work</a>
            <a className="transition-colors hover:text-[#D43E17]" href="#about">About</a>
            <a className="transition-colors hover:text-[#D43E17]" href="#contact">Contact</a>
            <a className="text-[#D43E17] transition-colors hover:text-[#EF9156]" href="/admin">
              Admin ↗
            </a>
          </div>
        </div>
      </nav>
      {portfolioLoadError && (
        <p
          className="mx-auto max-w-[1440px] border-b border-[#D43E17]/30 bg-[#D43E17]/[0.06] px-6 py-2 text-xs text-[#8F321B] md:px-12"
          role="alert"
        >
          Portfolio API unavailable; displaying the bundled starter data.{" "}
          {portfolioLoadError}
        </p>
      )}

      <div
        id="top"
        className="relative isolate overflow-hidden px-3 py-8 sm:px-5 sm:py-12 md:px-8 md:py-16"
      >
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 -z-10 bg-[radial-gradient(ellipse_at_14%_18%,rgba(212,62,23,.28),transparent_32%),radial-gradient(ellipse_at_83%_78%,rgba(239,145,86,.14),transparent_30%),linear-gradient(120deg,#211A18_0%,#171616_50%,#2A2928_100%)]"
        />
        <section className="relative mx-auto max-w-[1080px] overflow-hidden border border-white/20 bg-[radial-gradient(ellipse_at_78%_32%,rgba(212,62,23,.3),transparent_34%),linear-gradient(135deg,#0A0909,#040203)] text-[#FCFCFD] shadow-[0_30px_100px_rgba(0,0,0,.38)]">
          <div className="relative min-h-[650px] overflow-hidden sm:min-h-[700px] md:min-h-[640px]">
            <div
              aria-hidden="true"
              className="pointer-events-none absolute inset-[12px] border border-white/20 sm:inset-5"
            />

            <div className="relative flex min-h-[650px] flex-col p-6 sm:min-h-[700px] sm:p-9 md:min-h-[640px] md:p-12">
              <header className="flex items-start justify-between gap-5 border-b border-white/30 pb-4">
                <div>
                  <p className="text-xs font-semibold tracking-wide">
                    {userPersonalInfo.name.split(" ")[0]}<span className="text-[#EF9156]">.</span>
                  </p>
                  <p className="mt-1 text-[9px] uppercase tracking-[0.16em] text-white/65">
                    {userPersonalInfo.subtitle}
                  </p>
                </div>
                <a
                  href="#contact"
                  className="flex items-center gap-2 text-right text-[9px] uppercase tracking-[0.14em] text-white/80 transition-colors hover:text-[#EF9156]"
                >
                  <span className="relative h-2 w-2 rounded-full bg-[#D43E17]">
                    <span className="absolute inset-[-4px] animate-ping rounded-full border border-[#D43E17]/60" />
                  </span>
                  Available for select projects
                </a>
              </header>

              <div className="grid flex-1 items-center gap-7 py-7 md:grid-cols-12 md:gap-6 md:py-5">
                <motion.div
                  className="min-w-0 md:col-span-7"
                  initial={{ opacity: 0, y: 26 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.8, delay: 0.1, ease: [0.22, 1, 0.36, 1] }}
                >
                  <div className="mb-4 flex items-end gap-3 sm:mb-5">
                    <span className="text-4xl font-semibold leading-none tracking-[-0.09em] sm:text-5xl">
                      /{portfolioYear}
                    </span>
                    <span className="pb-1 text-[8px] uppercase leading-tight tracking-[0.14em] text-white/70">
                      Selected projects
                      <br />
                      Personal portfolio
                    </span>
                  </div>
                  <p className="mb-3 text-[9px] uppercase tracking-[0.24em] text-[#EF9156]">
                    Thoughtful engineering
                  </p>
                  <h1 className="w-full text-[clamp(2.4rem,6.1vw,5rem)] font-bold leading-[0.84] tracking-[-0.085em]">
                    MAKING
                    <br />
                    MEANINGFUL
                    <br />
                    THINGS<span className="text-[#D43E17]">.</span>
                  </h1>
                </motion.div>

                <div className="grid grid-cols-2 items-end gap-4 md:col-span-5 md:items-center md:gap-4">
                  <figure className="relative col-span-1 ml-auto w-full max-w-[170px] md:max-w-[270px]">
                    <div className="relative aspect-[4/5] overflow-hidden border border-white/35 bg-[#171312] shadow-[0_24px_70px_rgba(0,0,0,.45)]">
                      <Image
                        src="/images/raghav-portrait-selected.jpg"
                        alt={userPersonalInfo.name}
                        fill
                        priority
                        sizes="(min-width: 768px) 270px, 44vw"
                        className="object-cover object-center"
                      />
                      <div
                        aria-hidden="true"
                        className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#040203]/25 via-transparent to-[#EF9156]/10"
                      />
                      <span className="absolute bottom-3 left-3 border border-white/30 bg-[#040203]/45 px-2.5 py-1.5 text-[8px] uppercase tracking-[0.16em] text-white/85 backdrop-blur-sm">
                        Portrait / {portfolioYear}
                      </span>
                    </div>
                  </figure>
                  <p className="max-w-md text-sm leading-relaxed text-white/70 md:text-base">
                    {heroBio}
                  </p>
                </div>
              </div>

              <div className="flex items-center justify-between border-t border-white/30 pt-3 text-[8px] uppercase tracking-[0.16em] text-white/65">
                <span>{userPersonalInfo.name} / UVCE, Bengaluru</span>
                <span>Builder / 01</span>
              </div>
            </div>
          </div>

          <div className="border-t border-[#111011]/15 bg-[#FCFCFD] px-6 py-7 text-[#111011] sm:px-9 sm:py-9 md:px-12 md:py-11">
            <div className="flex items-center justify-between gap-4 border-b border-[#111011]/15 pb-3 text-[8px] uppercase tracking-[0.16em] text-[#111011]/55 sm:text-[9px]">
              <span>01 / Introduction</span>
              <span>UVCE / Bengaluru</span>
            </div>
            <div className="grid gap-7 pt-7 md:grid-cols-12 md:gap-6">
              <div className="md:col-span-1">
                <p className="hidden text-4xl font-semibold leading-none tracking-[-0.09em] text-[#111011]/[0.12] md:block [writing-mode:vertical-rl]">
                  /about me
                </p>
              </div>
              <div className="md:col-span-11">
                <h2 className="max-w-3xl text-2xl font-medium leading-[1.08] tracking-[-0.045em] sm:text-3xl md:text-4xl">
                  {userPersonalInfo.about}
                </h2>
                <div className="mt-7 grid gap-6 border-t border-[#111011]/15 pt-5 md:grid-cols-12 md:items-end">
                  <p className="max-w-md text-sm leading-relaxed text-[#111011]/60 md:col-span-5">
                    {experiences.length > 0
                      ? `${experiences[0].value} at ${experiences
                          .map((achievement) => achievement.title)
                          .join(", ")}.`
                      : "Building and learning through independent projects."}
                  </p>
                  <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 md:col-span-7">
                    {credentials.map((achievement) => (
                      <div
                        className="border-l border-[#111011]/15 pl-3"
                        key={achievement.id}
                      >
                        <p className="text-xl font-semibold tracking-tight">
                          {achievement.value}
                        </p>
                        <p className="mt-1 text-[9px] uppercase tracking-[0.12em] text-[#111011]/55">
                          {achievement.title}
                        </p>
                      </div>
                    ))}
                  </div>
                  <div className="flex justify-start md:col-span-12 md:justify-end">
                    <a
                      href="#work"
                      className="group inline-flex w-fit items-center gap-4 rounded-full bg-[#D43E17] py-2 pl-5 pr-2 text-xs font-medium text-white transition-colors hover:bg-[#EF9156] hover:text-[#080707]"
                    >
                      Explore selected work
                      <span className="grid h-8 w-8 place-items-center rounded-full bg-[#080707] text-white transition-transform group-hover:rotate-45">
                        <ArrowDown size={14} />
                      </span>
                    </a>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </section>
      </div>

      <div className="mx-auto max-w-[1440px] px-3 sm:px-4 md:px-8">
        <section
          id="about"
          className="relative isolate mx-auto mb-8 max-w-[1280px] scroll-mt-24 overflow-hidden bg-[#100B0A] px-3 py-8 sm:px-8 sm:py-12 md:px-12 md:py-16"
        >
          <div
            aria-hidden="true"
            className="absolute inset-0 bg-cover bg-center"
            style={{
              backgroundImage: "url('/images/principles-backdrop.svg')",
            }}
          />
          <div className="relative mx-auto grid max-w-[900px] grid-cols-12 gap-x-4 gap-y-6 border border-[#111011]/10 bg-[#FCFCFD]/95 p-4 backdrop-blur-sm sm:gap-x-6 sm:gap-y-8 sm:p-7 md:gap-x-8 md:p-10">
            <aside className="col-span-12 flex items-center justify-between md:col-span-1 md:row-span-2 md:flex-col md:items-center md:justify-start">
              <p className="text-[9px] uppercase tracking-[0.18em] text-[#D43E17]">
                02 / Principles
              </p>
              <p className="hidden text-5xl font-semibold leading-none tracking-[-0.09em] text-[#111011]/[0.08] md:mt-8 md:block [writing-mode:vertical-rl]">
                /principles
              </p>
              <p className="hidden max-w-[110px] text-center text-[10px] leading-relaxed text-[#111011]/50 md:mt-auto md:block">
                Ideas into prototypes. Details into dependable systems.
              </p>
            </aside>

            <div className="col-span-12 md:col-span-11">
              <header className="mb-6 grid items-end gap-5 border-b border-[#111011]/15 pb-6 sm:mb-8 sm:grid-cols-2 md:grid-cols-12 md:gap-6">
                <div className="md:col-span-7">
                  <p className="mb-2 text-[9px] uppercase tracking-[0.18em] text-[#D43E17]">
                    How I work
                  </p>
                  <h2 className="text-4xl font-semibold leading-[0.88] tracking-[-0.08em] sm:text-5xl md:text-6xl">
                    Work principles
                  </h2>
                  <p className="mt-3 max-w-[280px] text-xs leading-relaxed text-[#111011]/55">
                    From secure AI tools to reliable small applications, I focus on work that solves a clear problem.
                  </p>
                </div>
                <p className="text-xl font-medium leading-[1.05] tracking-[-0.06em] sm:text-2xl md:col-span-5 md:pb-1">
                  Every project starts with a clear problem and ends with something dependable.
                </p>
              </header>

              <div className="grid grid-cols-12 gap-2.5 sm:gap-3">
                {principles.map((principle, index) => {
                  const Icon = principle.icon;
                  const theme = principleThemes[principle.theme];
                  return (
                    <motion.article
                      key={principle.title}
                      className={`group relative col-span-12 min-h-[210px] overflow-hidden border ${theme.border} ${theme.surface} ${theme.text} ${theme.shadow} transition-colors duration-500 ${theme.hoverBorder} ${
                        index < 2
                          ? "md:col-span-6 md:min-h-[220px]"
                          : "md:col-span-4 md:min-h-[220px]"
                      }`}
                      whileHover={{ y: -4 }}
                      initial={{ opacity: 0, y: 18 }}
                      whileInView={{ opacity: 1, y: 0 }}
                      viewport={{ once: true, amount: 0.15 }}
                      transition={{ duration: 0.5, delay: index * 0.08 }}
                    >
                      <div
                        aria-hidden="true"
                        className="absolute inset-0 transition-transform duration-700 group-hover:scale-105"
                        style={{
                          backgroundImage: theme.backgroundImage,
                          backgroundSize: theme.backgroundSize,
                        }}
                      />
                      <div
                        aria-hidden="true"
                        className={`pointer-events-none absolute -bottom-5 right-4 select-none text-[8rem] font-semibold leading-none tracking-[-0.1em] ${theme.ghostText}`}
                      >
                        {principle.number}
                      </div>
                      <div
                        aria-hidden="true"
                        className={`absolute inset-x-0 top-0 h-px ${theme.accentLine}`}
                      />
                      <div
                        className={`absolute inset-[5%] border ${theme.border} transition-colors duration-500 ${theme.hoverBorder}`}
                      />
                      <div className="relative z-10 flex h-full min-h-[210px] flex-col justify-between p-5 sm:p-6 md:min-h-[220px] md:p-7">
                        <div className="flex items-start justify-between gap-3">
                          <span className={`text-[9px] uppercase tracking-[0.18em] ${theme.indexText}`}>
                            {principle.number} / Principle
                          </span>
                          <span
                            className={`grid h-10 w-10 place-items-center border rounded-sm shadow-sm backdrop-blur-sm ${theme.iconBadge}`}
                          >
                            <Icon size={20} strokeWidth={1.7} />
                          </span>
                        </div>
                        <div>
                          <h3 className="text-3xl font-semibold leading-none tracking-[-0.06em] sm:text-4xl">
                            {principle.title}
                          </h3>
                          <p className={`mt-2 max-w-xs text-xs leading-relaxed ${theme.bodyText}`}>
                            {principle.description}
                          </p>
                        </div>
                      </div>
                    </motion.article>
                  );
                })}

                <div className="col-span-12 grid grid-cols-2 gap-2.5 sm:grid-cols-3 sm:gap-3 md:col-span-8">
                  {capabilities.map((capability, index) => (
                    <div
                      key={capability.id}
                      className="flex min-h-[100px] flex-col justify-between border border-[#111011]/10 bg-[#F2F1EE] p-3 sm:min-h-[103px] sm:p-4"
                    >
                      <div className="flex items-start justify-between gap-2">
                        <span className="text-[9px] tracking-[0.16em] text-[#D43E17]">
                          0{index + 1}
                        </span>
                        {capability.status === "learning" && (
                          <span className="text-[8px] uppercase tracking-[0.12em] text-[#D43E17]">
                            Learning
                          </span>
                        )}
                      </div>
                      <span className="text-sm font-medium leading-tight tracking-tight">
                        {capability.name}
                      </span>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>
        </section>

        <section
          id="work"
          className="relative z-10 mx-auto -mt-5 max-w-[1280px] scroll-mt-24 border-x border-b border-[#111011]/10 bg-[#FCFCFD] text-[#111011] shadow-[0_-30px_90px_rgba(0,0,0,.16)]"
        >
          <div className="px-5 py-10 sm:px-8 md:px-12 md:py-14">
            <div className="mb-8 grid items-end gap-6 border-b border-[#111011]/20 pb-7 sm:grid-cols-12">
              <p className="text-[9px] uppercase tracking-[0.18em] text-[#D43E17] sm:col-span-3">
                01 / Selected work
              </p>
              <div className="sm:col-span-6">
                <p className="mb-2 text-[9px] uppercase tracking-[0.18em] text-[#111011]/50">
                  Built, tested, and shared
                </p>
                <h2 className="text-5xl font-semibold leading-[0.88] tracking-[-0.08em] sm:text-6xl">
                  Selected works<span className="text-[#D43E17]">.</span>
                </h2>
              </div>
              <p className="max-w-xs text-sm leading-relaxed text-[#111011]/60 sm:col-span-3 sm:justify-self-end">
                A selection of tools, experiments, and systems shaped by curiosity.
              </p>
            </div>

            <div className="mb-9 grid border-y border-[#111011]/20 sm:grid-cols-3">
              <div className="flex items-center gap-4 border-b border-[#111011]/20 py-4 sm:border-b-0 sm:border-r sm:pr-5">
                <span className="text-3xl font-semibold tracking-[-0.08em]">
                  {String(projects.length).padStart(2, "0")}
                </span>
                <span className="text-[9px] uppercase tracking-[0.16em] text-[#111011]/55">
                  Featured projects
                </span>
              </div>
              <div className="flex items-center gap-4 border-b border-[#111011]/20 py-4 sm:border-b-0 sm:border-r sm:px-5">
                <span className="text-3xl font-semibold tracking-[-0.08em]">
                  {String(repositoryCount).padStart(2, "0")}
                </span>
                <span className="text-[9px] uppercase tracking-[0.16em] text-[#111011]/55">
                  Public repositories
                </span>
              </div>
              <div className="flex items-center justify-between py-4 sm:pl-5">
                <span className="text-[9px] uppercase tracking-[0.16em] text-[#111011]/55">
                  Live GitHub metadata
                </span>
                <span className="h-2 w-2 rounded-full bg-[#D43E17]" />
              </div>
            </div>

            <div className="grid grid-cols-1 gap-x-6 gap-y-12 md:grid-cols-12 md:gap-y-16">
              {projects.map((project, index) => {
                const theme = projectCardThemes[project.preview];
                const metadata = githubMetadata[project.id];
                const liveMetadata =
                  !metadata
                    ? "Loading live GitHub metadata…"
                    : metadata.status === "unavailable"
                      ? null
                      : `${metadata.stars} ${metadata.stars === 1 ? "star" : "stars"} · ${metadata.languages.join(" / ") || "Language not detected"}${metadata.repositoryCount > 1 ? ` · ${metadata.repositoryCount} repositories` : ""}`;

                return (
                  <motion.article
                    key={project.id}
                    className={`group ${project.layout === "wide" ? "md:col-span-7" : "md:col-span-5"}`}
                    initial={{ opacity: 0, y: 28 }}
                    whileInView={{ opacity: 1, y: 0 }}
                    viewport={{ once: true, amount: 0.15 }}
                    transition={{
                      duration: 0.6,
                      delay: (index % 2) * 0.1,
                      ease: [0.22, 1, 0.36, 1],
                    }}
                  >
                    <motion.div
                      role="button"
                      tabIndex={0}
                      aria-haspopup="dialog"
                      aria-label={`View ${project.name} case study and technology stack`}
                      onClick={(event) =>
                        openProjectCaseStudy(project, event.currentTarget)
                      }
                      onKeyDown={(event) => {
                        if (event.key === "Enter" || event.key === " ") {
                          event.preventDefault();
                          openProjectCaseStudy(project, event.currentTarget);
                        }
                      }}
                      className="block w-full cursor-pointer text-left focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#D43E17]"
                    >
                      <div
                        className={`relative overflow-hidden border ${theme.border} ${theme.frame} ${theme.hoverBorder} ${theme.shadow} ${theme.hoverShadow} transition-all duration-500 group-hover:-translate-y-1 ${
                          project.layout === "wide"
                            ? "aspect-[4/3] md:aspect-[16/10]"
                            : "aspect-[4/5]"
                        }`}
                      >
                        <motion.div
                          className="absolute inset-0"
                          aria-hidden="true"
                          whileHover={{ scale: 1.045 }}
                          transition={{
                            duration: 0.6,
                            ease: [0.22, 1, 0.36, 1],
                          }}
                        >
                          <ProjectPreview kind={project.preview} />
                        </motion.div>
                        <div
                          className={`pointer-events-none absolute inset-x-0 bottom-0 h-[38%] sm:h-[42%] ${theme.bottomGradient}`}
                        />
                        <div
                          className={`absolute inset-[5%] border ${theme.border} transition-all duration-500 group-hover:inset-[4%] ${theme.hoverBorder}`}
                        />
                        <div
                          className={`absolute inset-0 flex flex-col justify-between p-4 sm:p-5 md:p-7 ${theme.overlayText}`}
                        >
                          <div className="flex items-start justify-between gap-4">
                            <span
                              className={`text-[9px] uppercase tracking-[0.18em] ${theme.indexText}`}
                            >
                              Project / 0{index + 1}
                            </span>
                            <span
                              className={`grid h-9 w-9 place-items-center rounded-full transition-colors ${theme.actionButton}`}
                            >
                              <ArrowUpRight size={16} />
                            </span>
                          </div>
                          <div>
                            <span
                              className={`mb-3 hidden max-w-full rounded-full border px-3 py-1.5 text-[8px] leading-tight tracking-[0.14em] backdrop-blur-sm sm:inline-flex ${theme.categoryBadge}`}
                            >
                              {project.category}
                            </span>
                            <p className="whitespace-pre-line text-[clamp(1.35rem,4vw,3.8rem)] font-semibold leading-[0.88] tracking-[-0.075em] sm:text-[clamp(1.9rem,4vw,3.8rem)]">
                              {project.artwork}
                            </p>
                            <p
                              className={`mt-3 hidden text-[9px] uppercase tracking-[0.2em] sm:block ${theme.detailText}`}
                            >
                              {project.detail}
                            </p>
                          </div>
                        </div>
                      </div>
                      <div className="mt-4 border-t border-[#111011]/20 pt-3">
                        <div className="flex flex-wrap items-baseline justify-between gap-x-3 gap-y-1">
                          <h3 className="text-lg font-medium tracking-tight md:text-xl">
                            {project.name}
                          </h3>
                          <span className="text-xs text-[#111011]/55">
                            {project.year}
                          </span>
                        </div>
                        <p className="mt-1 text-xs leading-relaxed text-[#111011]/60">
                          {project.description}
                        </p>
                        {liveMetadata && (
                          <p className="mt-2 text-[10px] uppercase tracking-[0.1em] text-[#D43E17]">
                            {liveMetadata}
                          </p>
                        )}
                        <div className="mt-3 flex flex-wrap items-center justify-between gap-2.5">
                          <div className="flex flex-wrap gap-1.5">
                            {project.stack.map((skill) => (
                              <span
                                key={skill}
                                className={`inline-flex rounded-full border px-2.5 py-1 text-[8px] font-medium tracking-[0.04em] sm:text-[9px] ${theme.stackPill}`}
                              >
                                {skill}
                              </span>
                            ))}
                          </div>
                          <span className="inline-flex shrink-0 items-center gap-1 border border-[#111011]/15 px-3 py-2 text-[8px] font-medium uppercase tracking-[0.12em] text-[#111011]/75 transition-colors group-hover:border-[#D43E17]/40 group-hover:text-[#B93817] sm:text-[9px]">
                            View Stack &amp; Details
                            <ArrowUpRight size={12} />
                          </span>
                        </div>
                      </div>
                    </motion.div>
                    {project.repositories.length > 1 && (
                      <p className="mt-2 text-[10px] text-[#111011]/55">
                        Also in this suite:{" "}
                        <a
                          href={project.repositories[1].url}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="underline decoration-[#D43E17]/50 underline-offset-2 transition-colors hover:text-[#D43E17]"
                        >
                          {project.repositories[1].name} repository
                        </a>
                      </p>
                    )}
                  </motion.article>
                );
              })}
            </div>
          </div>
        </section>

      </div>

      <footer id="contact" className="scroll-mt-24 border-t border-white/15 bg-[#080707] text-[#FCFCFD]">
        <div className="mx-auto max-w-[1440px] px-6 py-16 md:px-12 md:py-24">
          <div className="grid grid-cols-12 border-y border-white/20">
            <div className="col-span-12 border-b border-white/20 py-5 md:col-span-3 md:border-b-0 md:border-r md:px-5">
              <p className="flex items-center gap-3 text-[10px] uppercase tracking-[0.18em] text-white/55">
                <span className="h-2 w-2 rounded-full bg-[#D43E17]" />
                03 / Get in touch
              </p>
            </div>
            <div className="col-span-12 py-8 md:col-span-9 md:px-8 md:py-10">
              <h2 className="text-[clamp(4rem,12vw,11rem)] font-bold leading-[0.84] tracking-[-0.085em]">
                LET&apos;S <span className="text-[#D43E17]">TALK.</span>
              </h2>
              <div className="mt-10 flex flex-col justify-between gap-8 border-t border-white/20 pt-6 sm:flex-row sm:items-end">
                <div>
                  <p className="mb-3 text-sm text-white/50">A note is always welcome.</p>
                  <p className="mb-4 text-sm text-white/75">{userPersonalInfo.email}</p>
                  <button
                    type="button"
                    onClick={copyEmail}
                    className="inline-flex items-center gap-2 rounded-full bg-[#D43E17] px-5 py-3 text-sm font-medium text-white transition-colors hover:bg-[#EF9156] hover:text-[#080707]"
                  >
                    {copied ? "Copied!" : copyFailed ? "Copy failed — try again" : "Copy Email"}
                    {copied ? <Check size={16} /> : <Copy size={15} />}
                  </button>
                </div>
                <div className="flex flex-wrap gap-x-7 gap-y-3 text-sm text-white/65">
                  <a className="inline-flex items-center gap-1 transition-colors hover:text-[#EF9156]" href={userPersonalInfo.linkedin} target="_blank" rel="noopener noreferrer">
                    LinkedIn <ArrowUpRight size={13} />
                  </a>
                  <a className="inline-flex items-center gap-1 transition-colors hover:text-[#EF9156]" href={userPersonalInfo.github} target="_blank" rel="noopener noreferrer">
                    GitHub <ArrowUpRight size={13} />
                  </a>
                </div>
              </div>
            </div>
            <div className="col-span-12 flex justify-between border-t border-white/20 py-4 text-[9px] uppercase tracking-[0.16em] text-white/40">
              <span>© 2026 RAGHAV N</span>
              <a href="#top" className="transition-colors hover:text-[#EF9156]">Back to top ↑</a>
            </div>
          </div>
        </div>
      </footer>

      <AnimatePresence>
        {selectedProject && (
          <motion.div
            key={selectedProject.name}
            role="presentation"
            className="fixed inset-0 z-50 flex items-center justify-center bg-[#040203]/75 p-3 backdrop-blur-md sm:p-6"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.22 }}
            onClick={() => setSelectedProject(null)}
          >
            <motion.section
              ref={(element) => {
                projectDialogRef.current = element;
              }}
              role="dialog"
              aria-modal="true"
              aria-labelledby="project-case-study-title"
              className="relative max-h-[92vh] w-full max-w-[980px] overflow-y-auto border border-white/15 bg-[#0B0C10] text-white shadow-[0_35px_120px_rgba(0,0,0,.65)]"
              initial={{ opacity: 0, y: 22, scale: 0.985 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: 12, scale: 0.99 }}
              transition={{ duration: 0.28, ease: [0.22, 1, 0.36, 1] }}
              onClick={(event) => event.stopPropagation()}
            >
              <div className="absolute inset-x-0 top-0 h-px bg-gradient-to-r from-transparent via-[#D43E17] to-transparent" />
              <div className="border-b border-white/10 px-5 py-5 sm:px-8 sm:py-6">
                <div className="flex items-start justify-between gap-5">
                  <p className="text-[9px] uppercase tracking-[0.18em] text-[#EF9156]">
                    Project case study /{" "}
                    {String(projects.indexOf(selectedProject) + 1).padStart(
                      2,
                      "0",
                    )}
                  </p>
                  <button
                    ref={projectCloseRef}
                    type="button"
                    aria-label="Close project case study"
                    onClick={() => setSelectedProject(null)}
                    className="grid h-9 w-9 shrink-0 place-items-center border border-white/15 text-white/65 transition-colors hover:border-[#D43E17]/60 hover:bg-[#D43E17]/10 hover:text-white focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#EF9156]"
                  >
                    <X size={16} />
                  </button>
                </div>
                <div className="mt-5 flex flex-wrap items-end justify-between gap-4">
                  <h2
                    id="project-case-study-title"
                    className="max-w-[740px] text-[clamp(2rem,5vw,4.4rem)] font-semibold leading-[0.88] tracking-[-0.075em]"
                  >
                    {selectedProject.name}
                  </h2>
                  <span className="font-mono text-sm text-white/45">
                    {selectedProject.year}
                  </span>
                </div>
                <p className="mt-4 text-[9px] uppercase tracking-[0.16em] text-white/50">
                  {selectedProject.category}
                </p>
              </div>

              <div className="grid gap-8 px-5 py-6 sm:px-8 sm:py-8 lg:grid-cols-[1.05fr_.95fr] lg:gap-10">
                <section>
                  <p className="mb-5 text-[9px] uppercase tracking-[0.18em] text-[#EF9156]">
                    What I built &amp; solved
                  </p>
                  <ol className="space-y-4">
                    {selectedProject.engineeringBreakdown.map((item, index) => (
                      <li
                        key={item}
                        className="grid grid-cols-[32px_1fr] gap-3 border-t border-white/10 pt-4"
                      >
                        <span className="font-mono text-xs text-[#D43E17]">
                          0{index + 1}
                        </span>
                        <p className="text-sm leading-relaxed text-white/75">
                          {item}
                        </p>
                      </li>
                    ))}
                  </ol>
                  <p className="mt-6 border-l-2 border-[#D43E17] bg-white/[0.03] px-4 py-3 text-xs leading-relaxed text-white/60">
                    {selectedProject.description}
                  </p>
                </section>

                <section className="border border-white/10 bg-white/[0.025] p-4 sm:p-5">
                  <div className="flex items-start justify-between gap-4">
                    <div>
                      <p className="text-[9px] uppercase tracking-[0.18em] text-[#EF9156]">
                        Skills &amp; technologies used
                      </p>
                      <p className="mt-2 text-xs leading-relaxed text-white/45">
                        Stack details combine project notes with live repository
                        metadata.
                      </p>
                    </div>
                    <Code2
                      aria-hidden="true"
                      size={18}
                      className="shrink-0 text-[#D43E17]"
                    />
                  </div>
                  <div className="mt-5 space-y-4">
                    {getMergedTechGroups(
                      selectedProject,
                      githubMetadata[selectedProject.id],
                    ).map((group) => (
                      <div key={group.category}>
                        <p className="mb-2 text-[8px] uppercase tracking-[0.15em] text-white/40">
                          {group.category}
                        </p>
                        <div className="flex flex-wrap gap-1.5">
                          {group.tags.map((tag) => (
                            <span
                              key={`${group.category}-${tag}`}
                              className="inline-flex border border-white/10 bg-white/[0.04] px-2.5 py-1.5 text-[10px] text-white/75"
                            >
                              {tag}
                            </span>
                          ))}
                        </div>
                      </div>
                    ))}
                  </div>
                  <div className="mt-5 border-t border-white/10 pt-4">
                    <p className="mb-2 text-[8px] uppercase tracking-[0.15em] text-white/40">
                      APIs &amp; integrations used
                    </p>
                    <ul className="space-y-2">
                      {selectedProject.apiUsage.map((api) => (
                        <li
                          className="border-l border-[#D43E17]/70 pl-3 text-[10px] leading-relaxed text-white/70"
                          key={api}
                        >
                          {api}
                        </li>
                      ))}
                    </ul>
                  </div>
                  {selectedProjectMetadata?.status !== "unavailable" && (
                    <p className="mt-5 border-t border-white/10 pt-3 text-[9px] leading-relaxed text-white/40">
                      {selectedProjectMetadata?.status === "loaded"
                        ? "Languages and repository topics are synced from GitHub."
                        : "Loading live GitHub languages and repository topics…"}
                    </p>
                  )}
                </section>

                <div className="flex flex-wrap gap-3 border-t border-white/10 pt-5 lg:col-span-2">
                  {selectedProject.repositories.map((repository, index) => (
                    <a
                      key={repository.url}
                      href={repository.url}
                      target="_blank"
                      rel="noopener noreferrer"
                      className={`inline-flex min-h-11 items-center justify-center gap-2 px-4 py-3 text-[9px] font-medium uppercase tracking-[0.12em] transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#EF9156] ${
                        index === 0
                          ? "bg-[#D43E17] text-white hover:bg-[#EF9156] hover:text-[#080707]"
                          : "border border-white/15 bg-white/[0.04] text-white/80 hover:border-[#D43E17]/60 hover:text-white"
                      }`}
                    >
                      {selectedProject.repositories.length === 1
                        ? "Open Source Code on GitHub"
                        : `Open ${repository.name} on GitHub`}
                      <ArrowUpRight size={14} />
                    </a>
                  ))}
                </div>
              </div>
            </motion.section>
          </motion.div>
        )}
      </AnimatePresence>
    </main>
  );
}
