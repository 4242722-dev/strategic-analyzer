"use client";

import { useState } from "react";
import type { Lang, ScenarioCase } from "../types";
import { T } from "../i18n";

interface Props {
  lang: Lang;
  best: ScenarioCase;
  base: ScenarioCase;
  worst: ScenarioCase;
}

interface CardProps {
  scenario: ScenarioCase;
  label: string;
  colorScheme: {
    bg: string;
    border: string;
    badge: string;
    badgeText: string;
    bar: string;
    dot: string;
    title: string;
  };
  labels: typeof T["en"]["step6"]["scenarioLabels"];
}

function ScenarioCard({ scenario, label, colorScheme, labels }: CardProps) {
  const [open, setOpen] = useState(false);

  return (
    <div className={`rounded-xl border ${colorScheme.border} ${colorScheme.bg} overflow-hidden`}>
      <div className="px-4 pt-4 pb-3">
        <div className="flex items-start justify-between gap-3 mb-3">
          <div className="flex items-center gap-2">
            <span className={`w-2 h-2 rounded-full flex-shrink-0 ${colorScheme.dot}`} />
            <span className={`text-[11px] font-bold uppercase tracking-widest ${colorScheme.title}`}>{label}</span>
          </div>
          <span className={`text-xs font-semibold px-2 py-0.5 rounded-full ${colorScheme.badge} ${colorScheme.badgeText}`}>
            {scenario.probability}%
          </span>
        </div>

        {/* Probability bar */}
        <div className="w-full h-1.5 bg-black/10 rounded-full mb-3">
          <div
            className={`h-1.5 rounded-full ${colorScheme.bar}`}
            style={{ width: `${scenario.probability}%` }}
          />
        </div>

        <h4 className="text-sm font-semibold text-slate-800 mb-1">{scenario.title}</h4>
        <p className="text-xs text-slate-600 leading-relaxed">{scenario.description}</p>
      </div>

      <button
        onClick={() => setOpen(!open)}
        className="w-full flex items-center justify-between px-4 py-2 text-left border-t border-black/5 hover:bg-black/5 transition-colors"
      >
        <span className="text-[11px] font-medium text-slate-500">{labels.keyDrivers}</span>
        <svg className={`w-3.5 h-3.5 text-slate-400 transition-transform ${open ? "rotate-180" : ""}`} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
          <path d="M6 9l6 6 6-6" />
        </svg>
      </button>

      {open && (
        <div className="px-4 pb-4 pt-2 space-y-2 border-t border-black/5">
          <ul className="space-y-1">
            {scenario.keyDrivers.map((driver, i) => (
              <li key={i} className="flex items-start gap-2 text-xs text-slate-600">
                <span className="text-slate-400 mt-0.5">·</span>
                <span>{driver}</span>
              </li>
            ))}
          </ul>
          <div className="pt-1 border-t border-black/5">
            <span className="text-[11px] font-semibold text-slate-500 uppercase tracking-wide">{labels.impact}</span>
            <p className="text-xs text-slate-700 mt-1">{scenario.impact}</p>
          </div>
        </div>
      )}
    </div>
  );
}

const SCHEMES = {
  best: {
    bg: "bg-emerald-50",
    border: "border-emerald-200",
    badge: "bg-emerald-100",
    badgeText: "text-emerald-700",
    bar: "bg-emerald-500",
    dot: "bg-emerald-500",
    title: "text-emerald-700",
  },
  base: {
    bg: "bg-blue-50",
    border: "border-blue-200",
    badge: "bg-blue-100",
    badgeText: "text-blue-700",
    bar: "bg-blue-500",
    dot: "bg-blue-500",
    title: "text-blue-700",
  },
  worst: {
    bg: "bg-rose-50",
    border: "border-rose-200",
    badge: "bg-rose-100",
    badgeText: "text-rose-700",
    bar: "bg-rose-500",
    dot: "bg-rose-500",
    title: "text-rose-700",
  },
};

export default function ScenarioAnalysis({ lang, best, base, worst }: Props) {
  const labels = T[lang].step6.scenarioLabels;
  const caption = T[lang].step6.captions.scenarios;

  return (
    <div>
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
        <ScenarioCard scenario={best} label={labels.best} colorScheme={SCHEMES.best} labels={labels} />
        <ScenarioCard scenario={base} label={labels.base} colorScheme={SCHEMES.base} labels={labels} />
        <ScenarioCard scenario={worst} label={labels.worst} colorScheme={SCHEMES.worst} labels={labels} />
      </div>
      <p className="text-[11px] text-slate-400 mt-3 leading-relaxed">{caption}</p>
    </div>
  );
}
