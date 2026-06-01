"use client";

import { useEffect, useRef, useState } from "react";
import type { Framework, Lang, Tag, TimeHorizon } from "../../types";
import { T } from "../../i18n";

interface Props {
  lang: Lang;
  conversationSummary: string;
  tags: Tag[];
  timeHorizon: TimeHorizon;
  initialFrameworks: Framework[];
  initialSelectedFrameworkId: string;
  onNext: (data: { selectedFrameworkId: string; frameworks: Framework[] }) => void;
  onBack: () => void;
}

export default function Step3Frameworks({ lang, conversationSummary, tags, timeHorizon, initialFrameworks, initialSelectedFrameworkId, onNext, onBack }: Props) {
  const t = T[lang].step3;

  const [frameworks, setFrameworks] = useState<Framework[]>(initialFrameworks);
  const [selected, setSelected] = useState(initialSelectedFrameworkId);
  const [expanded, setExpanded] = useState<string | null>(null);
  const [loading, setLoading] = useState(initialFrameworks.length === 0);
  const [error, setError] = useState(false);
  const fetched = useRef(false);

  useEffect(() => {
    if (fetched.current) return;
    fetched.current = true;
    if (initialFrameworks.length > 0) return;
    fetchFrameworks();
  }, []);

  async function fetchFrameworks() {
    setLoading(true);
    setError(false);
    try {
      const res = await fetch("/api/wizard/frameworks", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ summary: conversationSummary, tags, timeHorizon, language: lang }),
      });
      const data = await res.json();
      setFrameworks(data.frameworks || []);
      const rec = (data.frameworks || []).find((f: Framework) => f.recommended);
      if (rec) setSelected(rec.id);
    } catch {
      setError(true);
    } finally {
      setLoading(false);
    }
  }

  return (
    <div>
      <h2 className="text-xl font-semibold text-slate-900 mb-1">{t.title}</h2>
      <p className="text-sm text-slate-500 mb-6">{t.subtitle}</p>

      {loading ? (
        <div className="space-y-3 animate-pulse">
          {[...Array(4)].map((_, i) => <div key={i} className="h-20 bg-slate-100 rounded-xl" />)}
        </div>
      ) : error ? (
        <div className="text-center py-10">
          <p className="text-sm text-slate-500 mb-3">{t.failed}</p>
          <button onClick={fetchFrameworks} className="text-sm text-blue-600 hover:underline">{t.retry}</button>
        </div>
      ) : (
        <div className="space-y-3">
          {frameworks.map((fw) => {
            const isSelected = selected === fw.id;
            const isExpanded = expanded === fw.id;
            return (
              <div
                key={fw.id}
                onClick={() => setSelected(fw.id)}
                className={`rounded-xl border-2 cursor-pointer transition-all overflow-hidden ${
                  isSelected ? "border-[#0c1f3d] bg-slate-50" : "border-slate-200 bg-white hover:border-slate-300"
                }`}
              >
                <div className="px-4 py-3.5 flex items-start gap-3">
                  <div className={`w-5 h-5 rounded-full border-2 flex items-center justify-center flex-shrink-0 mt-0.5 transition-colors ${
                    isSelected ? "border-[#0c1f3d] bg-[#0c1f3d]" : "border-slate-300"
                  }`}>
                    {isSelected && <div className="w-2 h-2 rounded-full bg-white" />}
                  </div>

                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-2 flex-wrap mb-0.5">
                      <span className="text-sm font-semibold text-slate-900">{fw.name}</span>
                      {fw.recommended && (
                        <span className="text-[10px] font-bold uppercase tracking-wider px-2 py-0.5 bg-blue-600 text-white rounded-full">
                          {t.aiPick}
                        </span>
                      )}
                    </div>
                    <p className="text-xs text-slate-500 leading-relaxed">{fw.description}</p>
                    {isSelected && fw.recommendationReason && (
                      <p className="text-xs text-[#0c1f3d] mt-1 italic opacity-80">"{fw.recommendationReason}"</p>
                    )}
                  </div>

                  <button
                    onClick={(e) => { e.stopPropagation(); setExpanded(isExpanded ? null : fw.id); }}
                    className="flex-shrink-0 text-slate-400 hover:text-slate-600 mt-0.5 p-1 -mr-1 transition-colors"
                  >
                    <svg className={`w-4 h-4 transition-transform ${isExpanded ? "rotate-180" : ""}`} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                      <path d="M6 9l6 6 6-6" />
                    </svg>
                  </button>
                </div>

                {isExpanded && (
                  <div className="px-4 pb-4 pt-2 border-t border-slate-100 grid grid-cols-2 gap-4">
                    <div>
                      <p className="text-[10px] font-bold uppercase tracking-wider text-emerald-600 mb-2">{t.pros}</p>
                      <ul className="space-y-1.5">
                        {fw.pros.map((p, i) => (
                          <li key={i} className="flex gap-1.5 text-xs text-slate-600">
                            <span className="text-emerald-500 font-bold flex-shrink-0">+</span>{p}
                          </li>
                        ))}
                      </ul>
                    </div>
                    <div>
                      <p className="text-[10px] font-bold uppercase tracking-wider text-rose-600 mb-2">{t.cons}</p>
                      <ul className="space-y-1.5">
                        {fw.cons.map((c, i) => (
                          <li key={i} className="flex gap-1.5 text-xs text-slate-600">
                            <span className="text-rose-500 font-bold flex-shrink-0">−</span>{c}
                          </li>
                        ))}
                      </ul>
                    </div>
                  </div>
                )}
              </div>
            );
          })}
        </div>
      )}

      <div className="flex gap-3 mt-8">
        <button onClick={onBack} className="px-6 py-3 rounded-xl border border-slate-200 text-slate-600 text-sm font-medium hover:bg-slate-50 transition-colors print:hidden">
          {t.back}
        </button>
        <button
          onClick={() => onNext({ selectedFrameworkId: selected, frameworks })}
          disabled={!selected || loading}
          className="flex-1 py-3 bg-[#0c1f3d] hover:bg-[#163360] disabled:opacity-40 disabled:cursor-not-allowed text-white font-semibold rounded-xl transition-colors"
        >
          {t.proceed}
        </button>
      </div>
    </div>
  );
}
