"use client";

import type { Lang, MatrixItem } from "../types";
import { T } from "../i18n";

interface Props {
  lang: Lang;
  items: MatrixItem[];
}

type QuadrantKey = "quickWins" | "strategic" | "fillIns" | "avoid";

interface Quadrant {
  key: QuadrantKey;
  items: MatrixItem[];
}

function classify(items: MatrixItem[]): Quadrant[] {
  const quickWins: MatrixItem[] = [];
  const strategic: MatrixItem[] = [];
  const fillIns: MatrixItem[] = [];
  const avoid: MatrixItem[] = [];

  for (const item of items) {
    const highEffort = item.effort > 5;
    const highImpact = item.impact > 5;
    if (!highEffort && highImpact) quickWins.push(item);
    else if (highEffort && highImpact) strategic.push(item);
    else if (!highEffort && !highImpact) fillIns.push(item);
    else avoid.push(item);
  }

  return [
    { key: "quickWins", items: quickWins },
    { key: "strategic", items: strategic },
    { key: "fillIns", items: fillIns },
    { key: "avoid", items: avoid },
  ];
}

const QUADRANT_STYLES: Record<QuadrantKey, {
  bg: string; border: string; header: string;
  title: string; desc: string; chip: string;
}> = {
  quickWins: {
    bg: "bg-emerald-50", border: "border-emerald-200", header: "bg-emerald-100",
    title: "text-emerald-800", desc: "text-emerald-600", chip: "bg-emerald-200 text-emerald-800",
  },
  strategic: {
    bg: "bg-blue-50", border: "border-blue-200", header: "bg-blue-100",
    title: "text-blue-800", desc: "text-blue-600", chip: "bg-blue-200 text-blue-800",
  },
  fillIns: {
    bg: "bg-slate-50", border: "border-slate-200", header: "bg-slate-100",
    title: "text-slate-600", desc: "text-slate-400", chip: "bg-slate-200 text-slate-600",
  },
  avoid: {
    bg: "bg-orange-50", border: "border-orange-200", header: "bg-orange-100",
    title: "text-orange-800", desc: "text-orange-600",
    chip: "bg-orange-100 text-orange-700 line-through",
  },
};

export default function PriorityMatrix({ lang, items }: Props) {
  const ml = T[lang].step6.matrixLabels;
  const quadrants = classify(items);

  const labelMap: Record<QuadrantKey, { title: string; desc: string }> = {
    quickWins: { title: ml.quickWins, desc: ml.quickWinsDesc },
    strategic: { title: ml.strategic, desc: ml.strategicDesc },
    fillIns:   { title: ml.fillIns,   desc: ml.fillInsDesc },
    avoid:     { title: ml.avoid,     desc: ml.avoidDesc },
  };

  return (
    <div>
      {/* Axis header row */}
      <div className="flex items-center justify-between mb-2 px-1">
        <span className="text-[10px] text-slate-400">← {ml.effortLabel} 낮음</span>
        <span className="text-[10px] font-semibold text-slate-500 tracking-wide">{ml.effortLabel}</span>
        <span className="text-[10px] text-slate-400">{ml.effortLabel} 높음 →</span>
      </div>

      {/* Impact label above top row */}
      <div className="text-[10px] text-slate-400 mb-1 pl-1">↑ {ml.impactLabel} 높음</div>

      {/* 2×2 grid — pure CSS, print-safe */}
      <div className="grid grid-cols-2 gap-2">
        {quadrants.map(({ key, items: qItems }) => {
          const style = QUADRANT_STYLES[key];
          const label = labelMap[key];
          return (
            <div key={key} className={`rounded-xl border ${style.border} overflow-hidden`}>
              <div className={`px-3 py-2 ${style.header}`}>
                <p className={`text-xs font-bold ${style.title}`}>{label.title}</p>
                <p className={`text-[11px] leading-tight mt-0.5 ${style.desc}`}>{label.desc}</p>
              </div>
              <div className={`px-3 py-2.5 ${style.bg} min-h-[56px]`}>
                {qItems.length === 0 ? (
                  <span className={`text-[11px] ${style.desc} opacity-50`}>{ml.noItems}</span>
                ) : (
                  <div className="flex flex-wrap gap-1.5">
                    {qItems.map((item, i) => (
                      <span
                        key={i}
                        className={`text-[11px] font-medium px-2 py-0.5 rounded-full ${style.chip}`}
                        title={`${ml.effortLabel}: ${item.effort} · ${ml.impactLabel}: ${item.impact}`}
                      >
                        {item.name}
                      </span>
                    ))}
                  </div>
                )}
              </div>
            </div>
          );
        })}
      </div>

      {/* Impact label below bottom row */}
      <div className="text-[10px] text-slate-400 mt-1 pl-1">↓ {ml.impactLabel} 낮음</div>

      <p className="text-[11px] text-slate-400 mt-3 leading-relaxed">{ml.caption}</p>
    </div>
  );
}
