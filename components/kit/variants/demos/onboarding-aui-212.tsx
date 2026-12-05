"use client";

import { useState } from "react";
import { WelcomeSurvey, type SurveyAnswers, type SurveyQuestion } from "@/components/kit/variants/onboarding-aui-212";

const i = (d: string) => (
  <svg viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" aria-hidden>
    <path d={d} />
  </svg>
);

const QUESTIONS: SurveyQuestion[] = [
  {
    id: "role",
    title: "What do you do?",
    options: [
      { value: "design", label: "Design", description: "UI, brand, motion", icon: i("M3 13 11.5 4.5l2 2L5 15H3zM10 6l2 2") },
      { value: "eng", label: "Engineering", description: "Web, mobile, data", icon: i("m5.5 4.5-3.5 3.5 3.5 3.5M10.5 4.5 14 8l-3.5 3.5") },
      { value: "product", label: "Product", description: "Roadmaps and research", icon: i("M2.5 13.5h11M4.5 11V8M8 11V4.5M11.5 11V6.5") },
      { value: "ops", label: "Operations", description: "Finance, people, support", icon: i("M8 5.5a2.5 2.5 0 1 0 0 5 2.5 2.5 0 0 0 0-5ZM8 1.5v2M8 12.5v2M1.5 8h2M12.5 8h2") },
    ],
  },
  {
    id: "size",
    title: "How big is your team?",
    options: [
      { value: "1", label: "Just me" },
      { value: "2-10", label: "2 to 10" },
      { value: "11-50", label: "11 to 50" },
      { value: "50+", label: "More than 50" },
    ],
  },
  {
    id: "goals",
    title: "What do you want to do first?",
    multiple: true,
    optional: true,
    options: [
      { value: "plan", label: "Plan a project", description: "Boards and timelines" },
      { value: "docs", label: "Write docs", description: "Specs and wikis" },
      { value: "files", label: "Share files", description: "With clients too" },
      { value: "invite", label: "Invite my team", description: "Send a few invites" },
    ],
  },
];

const LABEL: Record<string, string> = { design: "Design", eng: "Engineering", product: "Product", ops: "Operations", plan: "a project board", docs: "a docs space", files: "a shared folder", invite: "an invite link" };

const summary = (a: SurveyAnswers) => {
  const lines = [`Templates picked for ${LABEL[a.role?.[0]] ?? "your role"}`];
  if (a.size?.[0] && a.size[0] !== "1") lines.push(`Room for ${a.size[0]} people on the free trial`);
  (a.goals ?? []).forEach((g) => lines.push(`Created ${LABEL[g]}`));
  return lines;
};

export default function Demo() {
  const [run, setRun] = useState(0);
  return (
    <div className="flex min-h-[460px] w-full items-center justify-center p-5 sm:p-8">
      <WelcomeSurvey key={run} questions={QUESTIONS} summary={summary} onDone={() => setRun((r) => r + 1)} doneLabel="Start again" />
    </div>
  );
}
