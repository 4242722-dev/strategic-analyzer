"use client";

import { useEffect, useRef, useState } from "react";
import type { Lang, Message, Tag, TimeHorizon } from "../../types";
import { T } from "../../i18n";

interface Props {
  lang: Lang;
  conversation: Message[];
  conversationSummary: string;
  initialTags: Tag[];
  initialTimeHorizon: TimeHorizon;
  onNext: (data: { tags: Tag[]; timeHorizon: TimeHorizon }) => void;
  onBack: () => void;
}

// Rotating color palette — assigned by category index, not by name
const PALETTE = [
  { idle: "border-blue-200 text-blue-700 bg-blue-50",       active: "border-blue-600 bg-blue-600 text-white" },
  { idle: "border-violet-200 text-violet-700 bg-violet-50", active: "border-violet-600 bg-violet-600 text-white" },
  { idle: "border-emerald-200 text-emerald-700 bg-emerald-50", active: "border-emerald-600 bg-emerald-600 text-white" },
  { idle: "border-rose-200 text-rose-700 bg-rose-50",       active: "border-rose-600 bg-rose-600 text-white" },
  { idle: "border-amber-200 text-amber-700 bg-amber-50",    active: "border-amber-600 bg-amber-600 text-white" },
  { idle: "border-teal-200 text-teal-700 bg-teal-50",       active: "border-teal-600 bg-teal-600 text-white" },
  { idle: "border-indigo-200 text-indigo-700 bg-indigo-50", active: "border-indigo-600 bg-indigo-600 text-white" },
  { idle: "border-orange-200 text-orange-700 bg-orange-50", active: "border-orange-600 bg-orange-600 text-white" },
  { idle: "border-pink-200 text-pink-700 bg-pink-50",       active: "border-pink-600 bg-pink-600 text-white" },
  { idle: "border-cyan-200 text-cyan-700 bg-cyan-50",       active: "border-cyan-600 bg-cyan-600 text-white" },
];

const HORIZON_OPTIONS: Array<"short" | "mid" | "long" | "xlong"> = ["short", "mid", "long", "xlong"];

export default function Step2Tags({ lang, conversation, conversationSummary, initialTags, initialTimeHorizon, onNext, onBack }: Props) {
  const t = T[lang].step2;

  const [tags, setTags] = useState<Tag[]>(initialTags);
  const [loading, setLoading] = useState(initialTags.length === 0);
  const [error, setError] = useState(false);
  const [customLabel, setCustomLabel] = useState("");
  const [timeHorizon, setTimeHorizon] = useState<TimeHorizon>(initialTimeHorizon);
  const [horizonError, setHorizonError] = useState(false);
  const fetched = useRef(false);

  useEffect(() => {
    if (fetched.current) return;
    fetched.current = true;
    if (initialTags.length > 0) return;
    fetchTags();
  }, []);

  async function fetchTags() {
    setLoading(true);
    setError(false);
    try {
      const res = await fetch("/api/wizard/tags", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ summary: conversationSummary, conversation, language: lang }),
      });
      const data = await res.json();
      setTags((data.tags || []).map((tag: Omit<Tag, "aiRecommended">) => ({
        ...tag,
        aiRecommended: tag.selected,
      })));
    } catch {
      setError(true);
    } finally {
      setLoading(false);
    }
  }

  function toggle(id: string) {
    setTags((prev) => prev.map((tag) => (tag.id === id ? { ...tag, selected: !tag.selected } : tag)));
  }

  function addCustom(category: string) {
    if (!customLabel.trim()) return;
    setTags((prev) => [
      ...prev,
      { id: `custom-${Date.now()}`, category, label: customLabel.trim(), selected: true, aiRecommended: false },
    ]);
    setCustomLabel("");
  }

  function handleNext() {
    if (!timeHorizon) {
      setHorizonError(true);
      return;
    }
    onNext({ tags, timeHorizon });
  }

  const categories = Array.from(new Set(tags.map((tag) => tag.category)));
  const selectedCount = tags.filter((tag) => tag.selected).length;

  return (
    <div>
      <h2 className="text-xl font-semibold text-slate-900 mb-1">{t.title}</h2>
      <p className="text-sm text-slate-500 mb-6">{t.subtitle}</p>

      {/* Time Horizon Selector */}
      <div className="mb-7">
        <p className="text-[11px] font-semibold uppercase tracking-widest text-slate-400 mb-3">
          {t.timeHorizonLabel}
        </p>
        <div className="grid grid-cols-2 gap-2">
          {HORIZON_OPTIONS.map((h) => {
            const opt = t.timeHorizon[h];
            const isActive = timeHorizon === h;
            return (
              <button
                key={h}
                onClick={() => { setTimeHorizon(h); setHorizonError(false); }}
                className={`flex flex-col items-center px-3 py-3.5 rounded-xl border-2 transition-all ${
                  isActive
                    ? "border-[#0c1f3d] bg-[#0c1f3d] text-white"
                    : "border-slate-200 bg-white text-slate-700 hover:border-slate-300 hover:bg-slate-50"
                }`}
              >
                <span className={`text-base font-bold ${isActive ? "text-white" : "text-slate-800"}`}>{opt.label}</span>
                <span className={`text-[11px] mt-0.5 ${isActive ? "text-white/70" : "text-slate-400"}`}>{opt.sub}</span>
              </button>
            );
          })}
        </div>
        {horizonError && (
          <p className="text-xs text-rose-500 mt-2">{t.timeHorizonRequired}</p>
        )}
      </div>

      {/* Tags */}
      {loading ? (
        <div className="space-y-5 animate-pulse">
          {[...Array(4)].map((_, i) => (
            <div key={i}>
              <div className="h-3 bg-slate-100 rounded mb-2.5 w-32" />
              <div className="flex flex-wrap gap-2">
                {[...Array(4)].map((_, j) => (
                  <div key={j} className="h-8 rounded-full bg-slate-100" style={{ width: `${60 + j * 18}px` }} />
                ))}
              </div>
            </div>
          ))}
        </div>
      ) : error ? (
        <div className="text-center py-10">
          <p className="text-sm text-slate-500 mb-3">{t.failed}</p>
          <button onClick={fetchTags} className="text-sm text-blue-600 hover:underline">{t.retry}</button>
        </div>
      ) : (
        <div className="space-y-5">
          {categories.map((cat, catIdx) => {
            const style = PALETTE[catIdx % PALETTE.length];
            return (
              <div key={cat}>
                <p className="text-[11px] font-semibold uppercase tracking-widest text-slate-400 mb-2">
                  {cat}
                </p>
                <div className="flex flex-wrap gap-2">
                  {tags.filter((tag) => tag.category === cat).map((tag) => (
                    <button
                      key={tag.id}
                      onClick={() => toggle(tag.id)}
                      className={`relative px-3 py-1.5 rounded-full border text-xs font-medium transition-all ${
                        tag.selected ? style.active : style.idle
                      }`}
                    >
                      {tag.label}
                      {tag.aiRecommended && tag.selected && (
                        <span className="absolute -top-1.5 -right-1.5 text-[9px] font-bold bg-blue-500 text-white rounded-full w-4 h-4 flex items-center justify-center leading-none">
                          AI
                        </span>
                      )}
                    </button>
                  ))}

                  {/* Inline add for this category */}
                  <div className="flex items-center gap-1">
                    <input
                      type="text"
                      placeholder={t.addPlaceholder}
                      className="text-[11px] border border-slate-200 rounded-full px-3 py-1.5 bg-white text-slate-700 focus:outline-none focus:ring-1 focus:ring-blue-400 w-28 placeholder:text-slate-300"
                      onKeyDown={(e) => {
                        if (e.key === "Enter") {
                          const val = (e.target as HTMLInputElement).value.trim();
                          if (val) {
                            setTags((prev) => [
                              ...prev,
                              { id: `custom-${Date.now()}`, category: cat, label: val, selected: true, aiRecommended: false },
                            ]);
                            (e.target as HTMLInputElement).value = "";
                          }
                        }
                      }}
                    />
                  </div>
                </div>
              </div>
            );
          })}

          {/* Global custom tag adder */}
          <div className="pt-3 border-t border-slate-100">
            <p className="text-[11px] font-semibold uppercase tracking-widest text-slate-400 mb-2">{t.addTagLabel}</p>
            <div className="flex gap-2 flex-wrap">
              <input
                type="text"
                value={customLabel}
                onChange={(e) => setCustomLabel(e.target.value)}
                onKeyDown={(e) => { if (e.key === "Enter" && categories[0]) addCustom(categories[0]); }}
                placeholder={t.addPlaceholder}
                className="flex-1 min-w-[140px] text-xs border border-slate-200 rounded-lg px-3 py-2 bg-slate-50 text-slate-900 focus:outline-none focus:ring-2 focus:ring-blue-500 placeholder:text-slate-400"
              />
              {categories.slice(0, 4).map((cat, i) => (
                <button
                  key={cat}
                  onClick={() => addCustom(cat)}
                  disabled={!customLabel.trim()}
                  className={`text-[11px] font-medium px-3 py-2 rounded-lg border transition-colors disabled:opacity-40 disabled:cursor-not-allowed ${PALETTE[i % PALETTE.length].active}`}
                >
                  + {cat.length > 8 ? cat.slice(0, 7) + "…" : cat}
                </button>
              ))}
            </div>
          </div>
        </div>
      )}

      <div className="flex gap-3 mt-8">
        <button
          onClick={onBack}
          className="px-6 py-3 rounded-xl border border-slate-200 text-slate-600 text-sm font-medium hover:bg-slate-50 transition-colors"
        >
          {t.back}
        </button>
        <button
          onClick={handleNext}
          disabled={selectedCount === 0 || loading}
          className="flex-1 py-3 bg-[#0c1f3d] hover:bg-[#163360] disabled:opacity-40 disabled:cursor-not-allowed text-white font-semibold rounded-xl transition-colors"
        >
          {t.proceed}{" "}
          {selectedCount > 0 && (
            <span className="opacity-60 text-sm font-normal">
              ({selectedCount} {t.selectedSuffix})
            </span>
          )}
        </button>
      </div>
    </div>
  );
}
