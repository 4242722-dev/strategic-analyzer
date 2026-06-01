"use client";

import type { Lang, PorterForce } from "../types";
import { T } from "../i18n";

interface Props {
  lang: Lang;
  forces: PorterForce[];
  industryAttractiveness: "high" | "medium" | "low";
  summary: string;
}

type Level = "high" | "medium" | "low";

const LEVEL_STYLES: Record<Level, { badge: string; dot: string; text: string }> = {
  high:   { badge: "bg-rose-100 border-rose-300",    dot: "bg-rose-500",    text: "text-rose-700" },
  medium: { badge: "bg-amber-100 border-amber-300",  dot: "bg-amber-500",   text: "text-amber-700" },
  low:    { badge: "bg-emerald-100 border-emerald-300", dot: "bg-emerald-500", text: "text-emerald-700" },
};

const ATTRACT_STYLES: Record<Level, { bg: string; text: string }> = {
  high:   { bg: "bg-emerald-600", text: "text-white" },
  medium: { bg: "bg-amber-500",   text: "text-white" },
  low:    { bg: "bg-rose-600",    text: "text-white" },
};

function ForceCard({
  force,
  highlight = false,
  labels,
}: {
  force: PorterForce;
  highlight?: boolean;
  labels: typeof import("../i18n").T["en"]["step6"]["porterLabels"];
}) {
  const level = (force.level ?? "medium") as Level;
  const ls = LEVEL_STYLES[level];

  return (
    <div className={`rounded-xl border overflow-hidden ${highlight ? "border-slate-400 bg-slate-800" : "border-slate-200 bg-white"}`}>
      <div className={`px-3 pt-3 pb-2 ${highlight ? "border-b border-slate-600" : "border-b border-slate-100"}`}>
        <div className="flex items-start justify-between gap-2 mb-1.5">
          <p className={`text-[11px] font-bold leading-snug ${highlight ? "text-white" : "text-slate-800"}`}>{force.name}</p>
          <div className={`flex items-center gap-1 px-2 py-0.5 rounded-full border flex-shrink-0 ${ls.badge}`}>
            <span className={`w-1.5 h-1.5 rounded-full ${ls.dot}`} />
            <span className={`text-[10px] font-bold ${ls.text}`}>{force.score}/10</span>
          </div>
        </div>
        {/* Intensity bar */}
        <div className={`h-1 rounded-full ${highlight ? "bg-slate-600" : "bg-slate-100"}`}>
          <div
            className={`h-1 rounded-full ${ls.dot}`}
            style={{ width: `${(force.score / 10) * 100}%` }}
          />
        </div>
      </div>
      <div className="px-3 py-2 space-y-1.5">
        <div>
          <p className={`text-[9px] font-bold uppercase tracking-wide mb-0.5 ${highlight ? "text-slate-400" : "text-slate-400"}`}>{labels.rationale}</p>
          <p className={`text-[11px] leading-snug ${highlight ? "text-slate-200" : "text-slate-600"}`}>{force.rationale}</p>
        </div>
        <div>
          <p className={`text-[9px] font-bold uppercase tracking-wide mb-0.5 ${highlight ? "text-slate-400" : "text-slate-400"}`}>{labels.implication}</p>
          <p className={`text-[11px] font-medium leading-snug ${highlight ? "text-slate-100" : "text-slate-700"}`}>{force.implication}</p>
        </div>
      </div>
    </div>
  );
}

export default function PorterDiagram({ lang, forces, industryAttractiveness, summary }: Props) {
  const labels = T[lang].step6.porterLabels;
  const attractLevel = (industryAttractiveness ?? "medium") as Level;
  const attractStyle = ATTRACT_STYLES[attractLevel];

  if (!forces?.length) return null;

  // Expected order from API: [New Entrants, Supplier Power, Competitive Rivalry, Buyer Power, Substitutes]
  const [entrants, suppliers, rivalry, buyers, substitutes] = forces;

  return (
    <div>
      {/* Cross layout: top / [left · center · right] / bottom */}
      <div className="space-y-2">
        {/* Top: New Entrants */}
        {entrants && <ForceCard force={entrants} labels={labels} />}

        {/* Middle row: Supplier | Rivalry | Buyer */}
        <div className="grid grid-cols-3 gap-2">
          {suppliers && <ForceCard force={suppliers} labels={labels} />}
          {rivalry && <ForceCard force={rivalry} highlight labels={labels} />}
          {buyers && <ForceCard force={buyers} labels={labels} />}
        </div>

        {/* Bottom: Substitutes */}
        {substitutes && <ForceCard force={substitutes} labels={labels} />}
      </div>

      {/* Industry attractiveness badge */}
      <div className="mt-3 flex items-center gap-3">
        <span className="text-[11px] text-slate-500 font-medium">{labels.attractiveness}:</span>
        <span className={`text-xs font-bold px-3 py-1 rounded-full ${attractStyle.bg} ${attractStyle.text}`}>
          {attractLevel.charAt(0).toUpperCase() + attractLevel.slice(1)}
        </span>
      </div>

      {/* Summary */}
      {summary && (
        <div className="mt-2 px-4 py-3 bg-slate-100 rounded-xl">
          <p className="text-[11px] font-semibold text-slate-600 leading-relaxed">{summary}</p>
        </div>
      )}

      <p className="text-[11px] text-slate-400 mt-2 leading-relaxed">{labels.caption}</p>
    </div>
  );
}
