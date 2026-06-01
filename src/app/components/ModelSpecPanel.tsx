"use client";

import { useState } from "react";
import type { Lang, ModelSpec } from "../types";
import { T } from "../i18n";

interface Props {
  lang: Lang;
  modelSpec: ModelSpec;
}

export default function ModelSpecPanel({ lang, modelSpec }: Props) {
  const [open, setOpen] = useState(false);
  const labels = T[lang].step6.modelSpecLabels;

  if (!modelSpec) return null;

  return (
    <div className="border border-slate-200 rounded-xl overflow-hidden print:hidden">
      <button
        onClick={() => setOpen(!open)}
        className="w-full flex items-center justify-between px-4 py-3 text-left hover:bg-slate-50 transition-colors"
      >
        <div className="flex items-center gap-2">
          <svg className="w-3.5 h-3.5 text-slate-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="1.5" d="M13 16h-1v-4h-1m1-4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
          </svg>
          <span className="text-[11px] font-semibold uppercase tracking-widest text-slate-400">
            {open ? labels.hidePanel : labels.showPanel}
          </span>
        </div>
        <svg
          className={`w-4 h-4 text-slate-400 transition-transform ${open ? "rotate-180" : ""}`}
          viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"
        >
          <path d="M6 9l6 6 6-6" />
        </svg>
      </button>

      {open && (
        <div className="px-4 pb-4 pt-1 border-t border-slate-100 bg-slate-50 space-y-4">
          {/* Framework + why chosen */}
          <div className="pt-3 grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <p className="text-[10px] font-bold uppercase tracking-widest text-slate-400 mb-1">{labels.framework}</p>
              <p className="text-xs font-semibold text-slate-700">{modelSpec.framework}</p>
            </div>
            <div>
              <p className="text-[10px] font-bold uppercase tracking-widest text-slate-400 mb-1">{labels.whyChosen}</p>
              <p className="text-xs text-slate-600 leading-relaxed">{modelSpec.whyChosen}</p>
            </div>
          </div>

          <div className="border-t border-slate-200 pt-4 grid grid-cols-1 sm:grid-cols-3 gap-4">
            {/* Key assumptions */}
            <div>
              <p className="text-[10px] font-bold uppercase tracking-widest text-slate-400 mb-2">{labels.assumptions}</p>
              <ul className="space-y-1">
                {modelSpec.keyAssumptions?.map((a, i) => (
                  <li key={i} className="flex items-start gap-1.5 text-[11px] text-slate-600">
                    <span className="text-slate-300 mt-0.5 flex-shrink-0">·</span>
                    <span>{a}</span>
                  </li>
                ))}
              </ul>
            </div>

            {/* Data sources */}
            <div>
              <p className="text-[10px] font-bold uppercase tracking-widest text-slate-400 mb-2">{labels.dataSources}</p>
              <ul className="space-y-1">
                {modelSpec.dataSources?.map((s, i) => (
                  <li key={i} className="flex items-start gap-1.5 text-[11px] text-slate-600">
                    <span className="text-slate-300 mt-0.5 flex-shrink-0">·</span>
                    <span>{s}</span>
                  </li>
                ))}
              </ul>
            </div>

            {/* Limitations */}
            <div>
              <p className="text-[10px] font-bold uppercase tracking-widest text-amber-500 mb-2">{labels.limitations}</p>
              <ul className="space-y-1">
                {modelSpec.limitations?.map((l, i) => (
                  <li key={i} className="flex items-start gap-1.5 text-[11px] text-amber-700">
                    <span className="text-amber-300 mt-0.5 flex-shrink-0">·</span>
                    <span>{l}</span>
                  </li>
                ))}
              </ul>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
