"use client";

import { useState } from "react";
import type { Action, Lang } from "../types";
import { T } from "../i18n";

interface Props {
  lang: Lang;
  actions: Action[];
}

const WHEN_DOT: Record<string, string> = {
  Immediate:    "bg-rose-500 ring-rose-200",
  "Short-term": "bg-amber-500 ring-amber-200",
  "Long-term":  "bg-blue-500 ring-blue-200",
};
const WHEN_LABEL: Record<string, string> = {
  Immediate:    "text-rose-600",
  "Short-term": "text-amber-600",
  "Long-term":  "text-blue-600",
};
const PRIORITY_CLS: Record<string, string> = {
  high:   "bg-rose-100 text-rose-700",
  medium: "bg-amber-100 text-amber-700",
  low:    "bg-zinc-100 text-zinc-500",
};

export default function ActionTimeline({ lang, actions }: Props) {
  const t = T[lang].step6;
  const [open, setOpen] = useState<number | null>(null);

  return (
    <div className="relative pl-8">
      <div className="absolute left-3 top-2 bottom-2 w-px bg-slate-200" />
      <div className="space-y-3">
        {actions.map((action, i) => {
          const dotCls = WHEN_DOT[action.when] ?? "bg-slate-400 ring-slate-200";
          const whenCls = WHEN_LABEL[action.when] ?? "text-slate-500";
          const priorityCls = PRIORITY_CLS[action.priority] ?? PRIORITY_CLS.low;
          const whenLabel = t.actionWhen[action.when] ?? action.when;
          const priorityLabel = t.actionPriority[action.priority] ?? action.priority;

          return (
            <div key={i} className="relative">
              <div className={`absolute -left-5 top-4 w-3.5 h-3.5 rounded-full ring-2 ${dotCls} z-10`} />
              <div className="bg-white border border-slate-200 rounded-xl overflow-hidden">
                <button
                  onClick={() => setOpen(open === i ? null : i)}
                  className="w-full flex items-start gap-3 px-4 py-3.5 text-left hover:bg-slate-50 transition-colors"
                >
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-2 flex-wrap mb-1">
                      <span className="text-sm font-semibold text-slate-900">{action.title}</span>
                      <span className={`text-[11px] px-2 py-0.5 rounded-full font-medium ${priorityCls}`}>{priorityLabel}</span>
                    </div>
                    <div className="flex items-center gap-2 text-xs">
                      <span className={`font-medium ${whenCls}`}>{whenLabel}</span>
                      <span className="text-slate-300">·</span>
                      <span className="text-slate-500 truncate">{action.impact}</span>
                    </div>
                  </div>
                  <svg className={`w-4 h-4 text-slate-400 flex-shrink-0 mt-0.5 transition-transform ${open === i ? "rotate-180" : ""}`} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                    <path d="M6 9l6 6 6-6" />
                  </svg>
                </button>
                {open === i && (
                  <div className="px-4 pb-4 pt-2 border-t border-slate-100">
                    <p className="text-sm text-slate-600 leading-relaxed">{action.detail}</p>
                  </div>
                )}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
