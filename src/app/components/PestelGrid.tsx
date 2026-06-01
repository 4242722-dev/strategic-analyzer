"use client";

import type { Lang, PestelFactor } from "../types";
import { T } from "../i18n";

interface Props {
  lang: Lang;
  factors: PestelFactor[];
  summary: string;
}

const CATEGORY_COLORS: Record<string, { bg: string; badge: string; badgeText: string; bar: string }> = {
  P:  { bg: "bg-blue-50",   badge: "bg-blue-600",   badgeText: "text-white", bar: "bg-blue-500" },
  E:  { bg: "bg-emerald-50", badge: "bg-emerald-600", badgeText: "text-white", bar: "bg-emerald-500" },
  S:  { bg: "bg-violet-50",  badge: "bg-violet-600",  badgeText: "text-white", bar: "bg-violet-500" },
  T:  { bg: "bg-cyan-50",    badge: "bg-cyan-700",    badgeText: "text-white", bar: "bg-cyan-500" },
  En: { bg: "bg-teal-50",    badge: "bg-teal-600",    badgeText: "text-white", bar: "bg-teal-500" },
  L:  { bg: "bg-orange-50",  badge: "bg-orange-600",  badgeText: "text-white", bar: "bg-orange-500" },
};

const DEFAULT_COLOR = { bg: "bg-slate-50", badge: "bg-slate-500", badgeText: "text-white", bar: "bg-slate-400" };

function ScoreBar({ score }: { score: number }) {
  const clamped = Math.max(-3, Math.min(3, score));
  const isPositive = clamped >= 0;
  const pct = Math.abs(clamped) / 3 * 50;

  return (
    <div className="flex items-center gap-2 mt-2">
      <span className="text-[9px] text-slate-400 w-4 text-right">−3</span>
      <div className="flex-1 h-2 bg-slate-200 rounded-full overflow-hidden relative">
        {/* Center line */}
        <div className="absolute left-1/2 top-0 bottom-0 w-px bg-slate-400" />
        {/* Score fill */}
        {isPositive ? (
          <div
            className="absolute top-0 bottom-0 bg-emerald-500 rounded-r-full"
            style={{ left: "50%", width: `${pct}%` }}
          />
        ) : (
          <div
            className="absolute top-0 bottom-0 bg-rose-500 rounded-l-full"
            style={{ right: "50%", width: `${pct}%` }}
          />
        )}
      </div>
      <span className="text-[9px] text-slate-400 w-4">+3</span>
      <span className={`text-[10px] font-bold w-8 text-right ${isPositive ? "text-emerald-600" : "text-rose-600"}`}>
        {clamped > 0 ? `+${clamped}` : clamped}
      </span>
    </div>
  );
}

export default function PestelGrid({ lang, factors, summary }: Props) {
  const labels = T[lang].step6.pestelLabels;

  if (!factors?.length) return null;

  return (
    <div>
      <div className="grid grid-cols-2 gap-3">
        {factors.map((f, i) => {
          const colors = CATEGORY_COLORS[f.category] ?? DEFAULT_COLOR;
          return (
            <div key={i} className={`rounded-xl border border-slate-200 overflow-hidden ${colors.bg}`}>
              <div className="px-3 py-2.5">
                {/* Category badge + title */}
                <div className="flex items-start gap-2 mb-2">
                  <span className={`flex-shrink-0 w-6 h-6 rounded-md text-[11px] font-black flex items-center justify-center ${colors.badge} ${colors.badgeText}`}>
                    {f.category}
                  </span>
                  <div>
                    <p className="text-[10px] text-slate-400 leading-none">{f.categoryFull}</p>
                    <p className="text-[12px] font-semibold text-slate-800 leading-snug mt-0.5">{f.title}</p>
                  </div>
                </div>

                {/* Impact */}
                <p className="text-[11px] text-slate-600 leading-relaxed mb-1">{f.impact}</p>

                {/* Score bar */}
                <ScoreBar score={f.score} />

                {/* Implications */}
                {f.implications && (
                  <div className="mt-2 pt-2 border-t border-slate-200">
                    <p className="text-[10px] font-bold uppercase tracking-wide text-slate-400 mb-0.5">{labels.implications}</p>
                    <p className="text-[11px] text-slate-700 leading-snug">{f.implications}</p>
                  </div>
                )}
              </div>
            </div>
          );
        })}
      </div>

      {summary && (
        <div className="mt-3 px-4 py-3 bg-slate-100 rounded-xl">
          <p className="text-[11px] font-semibold text-slate-600 leading-relaxed">{summary}</p>
        </div>
      )}

      <p className="text-[11px] text-slate-400 mt-2 leading-relaxed">{labels.caption}</p>
    </div>
  );
}
