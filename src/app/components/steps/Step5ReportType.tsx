"use client";

import { useState } from "react";
import type { Lang, ReportType } from "../../types";
import { T } from "../../i18n";

interface Props {
  lang: Lang;
  initialReportType: ReportType | null;
  onNext: (data: { reportType: ReportType }) => void;
  onBack: () => void;
}

export default function Step5ReportType({ lang, initialReportType, onNext, onBack }: Props) {
  const t = T[lang].step5;
  const [selected, setSelected] = useState<ReportType | null>(initialReportType);

  const OPTIONS: { type: ReportType; data: typeof t.simple | typeof t.full; activeBorder: string; activeBg: string; iconBg: string; activeIconBg: string; icon: React.ReactNode }[] = [
    {
      type: "simple",
      data: t.simple,
      activeBorder: "border-slate-800",
      activeBg: "bg-slate-800",
      iconBg: "bg-slate-100 text-slate-500",
      activeIconBg: "bg-slate-700 text-white",
      icon: (
        <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="1.5" d="M13 10V3L4 14h7v7l9-11h-7z" />
        </svg>
      ),
    },
    {
      type: "full",
      data: t.full,
      activeBorder: "border-blue-600",
      activeBg: "bg-blue-600",
      iconBg: "bg-blue-50 text-blue-500",
      activeIconBg: "bg-blue-500 text-white",
      icon: (
        <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="1.5" d="M9 19v-6a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2a2 2 0 002-2zm0 0V9a2 2 0 012-2h2a2 2 0 012 2v10m-6 0a2 2 0 002 2h2a2 2 0 002-2m0 0V5a2 2 0 012-2h2a2 2 0 012 2v14a2 2 0 01-2 2h-2a2 2 0 01-2-2z" />
        </svg>
      ),
    },
  ];

  return (
    <div>
      <h2 className="text-xl font-semibold text-slate-900 mb-1">{t.title}</h2>
      <p className="text-sm text-slate-500 mb-6">{t.subtitle}</p>

      <div className="grid sm:grid-cols-2 gap-4">
        {OPTIONS.map((opt) => {
          const isSelected = selected === opt.type;
          return (
            <button
              key={opt.type}
              onClick={() => setSelected(opt.type)}
              className={`text-left border-2 rounded-2xl p-5 transition-all ${
                isSelected ? `${opt.activeBorder} bg-slate-50` : "border-slate-200 bg-white hover:border-slate-300"
              }`}
            >
              <div className="flex items-start justify-between mb-4">
                <div className={`w-10 h-10 rounded-xl flex items-center justify-center transition-colors ${isSelected ? opt.activeIconBg : opt.iconBg}`}>
                  {opt.icon}
                </div>
                <div className="flex items-center gap-2">
                  <span className="text-xs text-slate-400 bg-slate-100 px-2 py-0.5 rounded-full">{opt.data.badge}</span>
                  <div className={`w-5 h-5 rounded-full border-2 flex items-center justify-center transition-colors ${isSelected ? `${opt.activeBorder} ${opt.activeBg}` : "border-slate-300"}`}>
                    {isSelected && <div className="w-2 h-2 rounded-full bg-white" />}
                  </div>
                </div>
              </div>
              <p className="font-semibold text-slate-900 mb-0.5">{opt.data.title}</p>
              <p className="text-xs text-slate-500 mb-4">{opt.data.subtitle}</p>
              <ul className="space-y-2">
                {opt.data.features.map((f, i) => (
                  <li key={i} className="flex items-start gap-2 text-xs text-slate-600">
                    <svg className="w-3.5 h-3.5 text-slate-400 flex-shrink-0 mt-0.5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5">
                      <path d="M5 13l4 4L19 7" />
                    </svg>
                    {f}
                  </li>
                ))}
              </ul>
            </button>
          );
        })}
      </div>

      <div className="flex gap-3 mt-8">
        <button onClick={onBack} className="px-6 py-3 rounded-xl border border-slate-200 text-slate-600 text-sm font-medium hover:bg-slate-50 transition-colors print:hidden">
          {t.back}
        </button>
        <button
          onClick={() => selected && onNext({ reportType: selected })}
          disabled={!selected}
          className="flex-1 py-3 bg-blue-600 hover:bg-blue-700 disabled:opacity-40 disabled:cursor-not-allowed text-white font-semibold rounded-xl transition-colors"
        >
          {t.proceed}
        </button>
      </div>
    </div>
  );
}
