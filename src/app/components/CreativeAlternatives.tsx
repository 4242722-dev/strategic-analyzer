"use client";

import { useState } from "react";
import type { CreativeAlternative, Lang } from "../types";
import { T } from "../i18n";

interface Props {
  lang: Lang;
  items: CreativeAlternative[];
}

export default function CreativeAlternatives({ lang, items }: Props) {
  const labels = T[lang].step6.creativeLabels;
  const [openIndex, setOpenIndex] = useState<number | null>(null);

  if (!items?.length) return null;

  return (
    <div>
      <div className="bg-white border border-slate-200 rounded-2xl overflow-hidden divide-y divide-slate-100">
        {items.map((alt, i) => {
          const isOpen = openIndex === i;
          return (
            <div key={i}>
              <button
                onClick={() => setOpenIndex(isOpen ? null : i)}
                className="w-full px-4 py-3.5 flex items-start gap-3 text-left hover:bg-slate-50 transition-colors"
              >
                {/* Index badge */}
                <span className="flex-shrink-0 mt-0.5 w-5 h-5 rounded-full bg-violet-100 text-violet-700 text-[10px] font-bold flex items-center justify-center">
                  {i + 1}
                </span>

                <div className="flex-1 min-w-0">
                  <p className="text-sm font-semibold text-slate-800 leading-snug">{alt.title}</p>
                  {!isOpen && (
                    <p className="text-[11px] text-slate-400 mt-0.5 truncate">{alt.estimatedImpact}</p>
                  )}
                </div>

                <svg
                  className={`w-4 h-4 text-slate-300 flex-shrink-0 mt-0.5 transition-transform ${isOpen ? "rotate-180" : ""}`}
                  viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"
                >
                  <path d="M6 9l6 6 6-6" />
                </svg>
              </button>

              {isOpen && (
                <div className="px-4 pb-4 bg-slate-50 border-t border-slate-100 space-y-3">
                  {/* Why overlooked */}
                  <div className="pt-3">
                    <p className="text-[10px] font-bold uppercase tracking-widest text-violet-500 mb-1">{labels.rationale}</p>
                    <p className="text-[12px] text-slate-600 leading-relaxed">{alt.rationale}</p>
                  </div>

                  {/* Trade-off */}
                  <div className="border-t border-slate-200 pt-3">
                    <p className="text-[10px] font-bold uppercase tracking-widest text-amber-500 mb-1">{labels.tradeoff}</p>
                    <p className="text-[12px] text-slate-600 leading-relaxed">{alt.tradeoff}</p>
                  </div>

                  {/* Estimated impact */}
                  <div className="border-t border-slate-200 pt-3">
                    <p className="text-[10px] font-bold uppercase tracking-widest text-emerald-600 mb-1">{labels.estimatedImpact}</p>
                    <p className="text-[12px] font-semibold text-slate-800 leading-relaxed">{alt.estimatedImpact}</p>
                  </div>
                </div>
              )}
            </div>
          );
        })}
      </div>
      <p className="text-[11px] text-slate-400 mt-3 leading-relaxed">{labels.caption}</p>
    </div>
  );
}
