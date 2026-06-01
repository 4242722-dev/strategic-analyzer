"use client";

import type { ContingencyStep, Lang } from "../types";
import { T } from "../i18n";

interface Props {
  lang: Lang;
  best: ContingencyStep[];
  base: ContingencyStep[];
  worst: ContingencyStep[];
}

interface ScenarioRowProps {
  label: string;
  steps: ContingencyStep[];
  colorScheme: {
    row: string;
    labelBg: string;
    labelText: string;
    stepBorder: string;
    stepBg: string;
    triggerText: string;
    actionText: string;
    followUpText: string;
    timingBg: string;
    timingText: string;
    costBg: string;
    costText: string;
    connector: string;
    sectionLabel: string;
  };
  labels: typeof T["en"]["step6"]["contingencyLabels"];
}

const SCHEMES = {
  best: {
    row: "bg-emerald-50 border-emerald-200",
    labelBg: "bg-emerald-600",
    labelText: "text-white",
    stepBorder: "border-emerald-200",
    stepBg: "bg-white",
    triggerText: "text-emerald-800",
    actionText: "text-slate-800",
    followUpText: "text-slate-600",
    timingBg: "bg-emerald-100",
    timingText: "text-emerald-700",
    costBg: "bg-emerald-100",
    costText: "text-emerald-800",
    connector: "bg-emerald-200",
    sectionLabel: "text-emerald-600",
  },
  base: {
    row: "bg-blue-50 border-blue-200",
    labelBg: "bg-blue-600",
    labelText: "text-white",
    stepBorder: "border-blue-200",
    stepBg: "bg-white",
    triggerText: "text-blue-800",
    actionText: "text-slate-800",
    followUpText: "text-slate-600",
    timingBg: "bg-blue-100",
    timingText: "text-blue-700",
    costBg: "bg-blue-100",
    costText: "text-blue-800",
    connector: "bg-blue-200",
    sectionLabel: "text-blue-600",
  },
  worst: {
    row: "bg-rose-50 border-rose-200",
    labelBg: "bg-rose-600",
    labelText: "text-white",
    stepBorder: "border-rose-200",
    stepBg: "bg-white",
    triggerText: "text-rose-800",
    actionText: "text-slate-800",
    followUpText: "text-slate-600",
    timingBg: "bg-rose-100",
    timingText: "text-rose-700",
    costBg: "bg-rose-100",
    costText: "text-rose-800",
    connector: "bg-rose-200",
    sectionLabel: "text-rose-600",
  },
};

function ScenarioRow({ label, steps, colorScheme: cs, labels }: ScenarioRowProps) {
  return (
    <div className={`rounded-xl border ${cs.row} overflow-hidden`}>
      <div className={`px-4 py-2 ${cs.labelBg}`}>
        <span className={`text-xs font-bold ${cs.labelText}`}>{label}</span>
      </div>

      <div className="px-4 py-3">
        <div className="flex gap-3 overflow-x-auto pb-1">
          {steps.map((step, i) => (
            <div key={i} className="flex items-start gap-3 flex-shrink-0">
              {/* Step card */}
              <div className={`rounded-lg border ${cs.stepBorder} ${cs.stepBg} p-3 w-56`}>
                {/* Timing badge */}
                <span className={`text-[10px] font-bold px-2 py-0.5 rounded-full ${cs.timingBg} ${cs.timingText} mb-3 inline-block`}>
                  {labels.timing}: {step.timing}
                </span>

                {/* Trigger */}
                <div className="mb-2">
                  <p className={`text-[10px] font-bold uppercase tracking-wide ${cs.sectionLabel} mb-0.5`}>{labels.trigger}</p>
                  <p className={`text-[11px] font-medium leading-snug ${cs.triggerText}`}>{step.trigger}</p>
                </div>

                {/* Immediate action */}
                <div className="border-t border-slate-100 pt-2 mb-2">
                  <p className={`text-[10px] font-bold uppercase tracking-wide ${cs.sectionLabel} mb-0.5`}>{labels.action}</p>
                  <p className={`text-[11px] font-semibold leading-snug ${cs.actionText}`}>{step.action}</p>
                </div>

                {/* Follow-up action */}
                <div className="border-t border-slate-100 pt-2 mb-2">
                  <p className={`text-[10px] font-bold uppercase tracking-wide ${cs.sectionLabel} mb-0.5`}>{labels.followUp}</p>
                  <p className={`text-[11px] leading-snug ${cs.followUpText}`}>{step.followUp}</p>
                </div>

                {/* Cost / risk figure */}
                <div className={`rounded-md px-2 py-1.5 ${cs.costBg} mt-1`}>
                  <p className="text-[10px] font-bold uppercase tracking-wide text-slate-400 mb-0.5">{labels.costOrRisk}</p>
                  <p className={`text-[11px] font-bold ${cs.costText}`}>{step.costOrRisk}</p>
                </div>
              </div>

              {/* Connector arrow */}
              {i < steps.length - 1 && (
                <div className="flex items-center gap-0.5 flex-shrink-0 mt-8">
                  <div className={`h-0.5 w-4 ${cs.connector}`} />
                  <svg className="w-3 h-3 text-slate-300" viewBox="0 0 12 12" fill="currentColor">
                    <path d="M4 2l4 4-4 4" stroke="currentColor" strokeWidth="1.5" fill="none" strokeLinecap="round" strokeLinejoin="round" />
                  </svg>
                </div>
              )}
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

export default function ContingencyPlan({ lang, best, base, worst }: Props) {
  const labels = T[lang].step6.contingencyLabels;

  return (
    <div>
      <div className="space-y-3">
        <ScenarioRow label={labels.best} steps={best} colorScheme={SCHEMES.best} labels={labels} />
        <ScenarioRow label={labels.base} steps={base} colorScheme={SCHEMES.base} labels={labels} />
        <ScenarioRow label={labels.worst} steps={worst} colorScheme={SCHEMES.worst} labels={labels} />
      </div>
      <p className="text-[11px] text-slate-400 mt-3 leading-relaxed">{labels.caption}</p>
    </div>
  );
}
