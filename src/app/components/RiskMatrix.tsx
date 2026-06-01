"use client";

import { useState } from "react";
import type { Lang, RiskItem } from "../types";
import { T } from "../i18n";

interface Props {
  lang: Lang;
  risks: RiskItem[];
}

function impactColor(impact: number): string {
  if (impact >= 8) return "text-rose-600 bg-rose-50";
  if (impact >= 5) return "text-amber-600 bg-amber-50";
  return "text-slate-600 bg-slate-100";
}

function impactLabel(impact: number, labels: typeof T["en"]["step6"]["riskLabels"]): string {
  if (impact >= 8) return labels.impactHigh;
  if (impact >= 5) return labels.impactMed;
  return labels.impactLow;
}

function probColor(prob: number): string {
  if (prob >= 60) return "bg-rose-500";
  if (prob >= 30) return "bg-amber-400";
  return "bg-blue-400";
}

export default function RiskMatrix({ lang, risks }: Props) {
  const labels = T[lang].step6.riskLabels;
  const [openIndex, setOpenIndex] = useState<number | null>(null);

  return (
    <div>
    <div className="bg-white border border-slate-200 rounded-2xl overflow-hidden">
      <div className="divide-y divide-slate-100">
        {risks.map((item, i) => {
          const isOpen = openIndex === i;
          return (
            <div key={i}>
              <div className="px-4 py-3.5 flex items-center gap-3">
                {/* Risk name */}
                <div className="flex-1 min-w-0">
                  <p className="text-sm font-medium text-slate-800 truncate">{item.risk}</p>
                </div>

                {/* Probability */}
                <div className="flex items-center gap-2 shrink-0 w-28">
                  <div className="flex-1 h-1.5 bg-slate-100 rounded-full overflow-hidden">
                    <div
                      className={`h-1.5 rounded-full ${probColor(item.probability)}`}
                      style={{ width: `${item.probability}%` }}
                    />
                  </div>
                  <span className="text-xs text-slate-500 w-8 text-right">{item.probability}%</span>
                </div>

                {/* Impact badge */}
                <span className={`text-[11px] font-semibold px-2 py-0.5 rounded-full shrink-0 ${impactColor(item.impact)}`}>
                  {impactLabel(item.impact, labels)} {item.impact}/10
                </span>

                {/* Expand */}
                <button
                  onClick={() => setOpenIndex(isOpen ? null : i)}
                  className="text-[11px] text-slate-400 hover:text-slate-600 shrink-0 whitespace-nowrap"
                >
                  {isOpen ? labels.hideMitigation : labels.showMitigation}
                </button>
              </div>

              {isOpen && (
                <div className="px-4 pb-4 bg-slate-50 border-t border-slate-100">
                  <p className="text-[11px] font-semibold uppercase tracking-widest text-slate-400 mt-3 mb-1">{labels.mitigation}</p>
                  <p className="text-sm text-slate-700 leading-relaxed">{item.mitigation}</p>
                </div>
              )}
            </div>
          );
        })}
      </div>

      {/* Legend */}
      <div className="flex items-center gap-4 px-4 py-3 border-t border-slate-100 bg-slate-50">
        <span className="text-[11px] text-slate-400 font-medium">{labels.probability}:</span>
        <div className="flex items-center gap-1.5">
          <span className="w-2 h-2 rounded-full bg-rose-500 inline-block" />
          <span className="text-[11px] text-slate-500">≥60%</span>
        </div>
        <div className="flex items-center gap-1.5">
          <span className="w-2 h-2 rounded-full bg-amber-400 inline-block" />
          <span className="text-[11px] text-slate-500">30–59%</span>
        </div>
        <div className="flex items-center gap-1.5">
          <span className="w-2 h-2 rounded-full bg-blue-400 inline-block" />
          <span className="text-[11px] text-slate-500">&lt;30%</span>
        </div>
      </div>
    </div>
    <p className="text-[11px] text-slate-400 mt-3 leading-relaxed">{T[lang].step6.captions.risks}</p>
    </div>
  );
}
