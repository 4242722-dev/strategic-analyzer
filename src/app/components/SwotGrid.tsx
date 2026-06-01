"use client";

import { useState } from "react";
import type { Lang, SwotItem } from "../types";
import { T } from "../i18n";

interface SwotGridProps {
  lang: Lang;
  swot: {
    strengths: SwotItem[];
    weaknesses: SwotItem[];
    opportunities: SwotItem[];
    threats: SwotItem[];
  };
}

const QUADRANT_META = [
  { key: "strengths"     as const, icon: "S", bg: "bg-emerald-50", border: "border-emerald-200", header: "bg-emerald-100", accent: "text-emerald-700", dot: "bg-emerald-500", bar: "bg-emerald-500" },
  { key: "weaknesses"    as const, icon: "W", bg: "bg-rose-50",    border: "border-rose-200",    header: "bg-rose-100",    accent: "text-rose-700",    dot: "bg-rose-500",    bar: "bg-rose-500"    },
  { key: "opportunities" as const, icon: "O", bg: "bg-blue-50",    border: "border-blue-200",    header: "bg-blue-100",    accent: "text-blue-700",    dot: "bg-blue-500",    bar: "bg-blue-500"    },
  { key: "threats"       as const, icon: "T", bg: "bg-amber-50",   border: "border-amber-200",   header: "bg-amber-100",   accent: "text-amber-700",   dot: "bg-amber-500",   bar: "bg-amber-500"   },
] as const;

function SwotCard({ meta, label, items }: { meta: typeof QUADRANT_META[number]; label: string; items: SwotItem[] }) {
  const [open, setOpen] = useState<number | null>(null);
  return (
    <div className={`rounded-2xl border ${meta.border} ${meta.bg} overflow-hidden`}>
      <div className={`${meta.header} px-4 py-3 flex items-center gap-3`}>
        <span className={`w-7 h-7 rounded-lg flex items-center justify-center text-xs font-bold ${meta.bar} text-white`}>
          {meta.icon}
        </span>
        <span className={`font-semibold text-sm ${meta.accent}`}>{label}</span>
        <span className={`ml-auto text-xs font-medium ${meta.accent} opacity-60`}>{items.length}</span>
      </div>
      <div className="divide-y divide-black/[0.04]">
        {items.map((item, i) => (
          <div key={i}>
            <button
              onClick={() => setOpen(open === i ? null : i)}
              className="w-full flex items-center gap-3 px-4 py-3 text-left hover:bg-black/[0.03] transition-colors"
            >
              <span className={`w-1.5 h-1.5 rounded-full flex-shrink-0 ${meta.dot}`} />
              <span className="flex-1 text-sm font-medium text-slate-800">{item.title}</span>
              <svg className={`w-3.5 h-3.5 text-slate-400 flex-shrink-0 transition-transform ${open === i ? "rotate-180" : ""}`} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                <path d="M6 9l6 6 6-6" />
              </svg>
            </button>
            {open === i && (
              <div className="px-4 pb-3 pt-0">
                <p className="text-xs text-slate-600 leading-relaxed ml-4 pl-3 border-l-2 border-slate-200">{item.detail}</p>
              </div>
            )}
          </div>
        ))}
      </div>
    </div>
  );
}

export default function SwotGrid({ lang, swot }: SwotGridProps) {
  const labels = T[lang].step6.swotQuadrants;
  const labelMap = {
    strengths: labels.strengths,
    weaknesses: labels.weaknesses,
    opportunities: labels.opportunities,
    threats: labels.threats,
  };
  return (
    <div className="grid grid-cols-2 gap-4">
      {QUADRANT_META.map((meta) => (
        <SwotCard key={meta.key} meta={meta} label={labelMap[meta.key]} items={swot[meta.key]} />
      ))}
    </div>
  );
}
