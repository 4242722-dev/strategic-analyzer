"use client";

import { useEffect, useRef, useState } from "react";
import type { Analysis, Framework, Lang, ReportType, Tag, TimeHorizon } from "../../types";
import { T } from "../../i18n";
import SwotGrid from "../SwotGrid";
import ActionTimeline from "../ActionTimeline";
import PriorityMatrix from "../PriorityMatrix";
import ScenarioAnalysis from "../ScenarioAnalysis";
import RiskMatrix from "../RiskMatrix";
import ContingencyPlan from "../ContingencyPlan";
import CreativeAlternatives from "../CreativeAlternatives";
import ModelSpecPanel from "../ModelSpecPanel";
import DecisionTreeViz from "../DecisionTreeViz";
import PestelGrid from "../PestelGrid";
import PorterDiagram from "../PorterDiagram";

interface Props {
  lang: Lang;
  conversationSummary: string;
  tags: Tag[];
  selectedFrameworkId: string;
  frameworks: Framework[];
  uploadedText: string;
  additionalContext: string;
  reportType: ReportType;
  timeHorizon: TimeHorizon;
  onBack: () => void;
  onRestart: () => void;
}

function SectionLabel({ children }: { children: React.ReactNode }) {
  return (
    <h3 className="text-[11px] font-semibold uppercase tracking-widest text-slate-400 mb-3">{children}</h3>
  );
}

type EvidenceLevelKey = "high" | "medium" | "low";

const EVIDENCE_COLORS: Record<EvidenceLevelKey, { badge: string; dot: string; text: string }> = {
  high:   { badge: "bg-emerald-500/20 border-emerald-500/30", dot: "bg-emerald-400", text: "text-emerald-300" },
  medium: { badge: "bg-amber-500/20 border-amber-500/30",   dot: "bg-amber-400",   text: "text-amber-300"   },
  low:    { badge: "bg-rose-500/20 border-rose-500/30",     dot: "bg-rose-400",    text: "text-rose-300"    },
};

// Uncertainty is inverted: high uncertainty = bad = rose
const UNCERTAINTY_COLORS: Record<EvidenceLevelKey, { badge: string; dot: string; text: string }> = {
  high:   { badge: "bg-rose-500/20 border-rose-500/30",     dot: "bg-rose-400",    text: "text-rose-300"    },
  medium: { badge: "bg-amber-500/20 border-amber-500/30",   dot: "bg-amber-400",   text: "text-amber-300"   },
  low:    { badge: "bg-emerald-500/20 border-emerald-500/30", dot: "bg-emerald-400", text: "text-emerald-300" },
};

function levelLabel(level: EvidenceLevelKey, dc: typeof T["en"]["step6"]["decisionCard"]): string {
  if (level === "high") return dc.levelHigh;
  if (level === "medium") return dc.levelMedium;
  return dc.levelLow;
}

function DecisionCard({ analysis, t }: { analysis: Analysis; t: typeof T["en"]["step6"] }) {
  const dc = t.decisionCard;
  const [evidenceOpen, setEvidenceOpen] = useState(false);
  const [uncertaintyOpen, setUncertaintyOpen] = useState(false);

  const ev = analysis.evidenceStrength;
  const uc = analysis.uncertaintyLevel;
  const evLevel = (ev?.level ?? "medium") as EvidenceLevelKey;
  const ucLevel = (uc?.level ?? "medium") as EvidenceLevelKey;
  const evColors = EVIDENCE_COLORS[evLevel];
  const ucColors = UNCERTAINTY_COLORS[ucLevel];

  return (
    <div className="bg-[#0c1f3d] rounded-xl overflow-hidden text-white">
      {/* Decision + Recommendation */}
      <div className="px-5 py-5">
        <p className="text-[11px] font-semibold uppercase tracking-widest text-white/40 mb-1">{dc.decisionLabel}</p>
        <p className="text-base font-bold text-white leading-snug mb-4">{analysis.decision}</p>
        <div className="border-t border-white/10 pt-4">
          <p className="text-[11px] font-semibold uppercase tracking-widest text-white/40 mb-2">{dc.recommendationLabel}</p>
          <p className="text-sm text-white/85 leading-relaxed">{analysis.recommendation}</p>
        </div>
      </div>

      {/* Two indicator badges */}
      <div className="grid grid-cols-2 gap-px border-t border-white/10">
        {/* Evidence Strength badge */}
        <div className="px-4 py-3">
          <p className="text-[10px] font-semibold uppercase tracking-widest text-white/40 mb-2">{dc.evidenceLabel}</p>
          <div className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full border ${evColors.badge} mb-2`}>
            <span className={`w-1.5 h-1.5 rounded-full flex-shrink-0 ${evColors.dot}`} />
            <span className={`text-xs font-bold ${evColors.text}`}>{levelLabel(evLevel, dc)}</span>
          </div>
          <button
            onClick={() => setEvidenceOpen(!evidenceOpen)}
            className="block text-[10px] text-white/30 hover:text-white/60 transition-colors"
          >
            {evidenceOpen ? dc.hideDetail : dc.showDetail} ›
          </button>
          {evidenceOpen && ev?.reasoning && (
            <div className="mt-2 pt-2 border-t border-white/10">
              <p className="text-[10px] font-semibold uppercase tracking-widest text-white/30 mb-1">{dc.evidenceReasoningLabel}</p>
              <p className="text-[11px] text-white/60 leading-relaxed">{ev.reasoning}</p>
            </div>
          )}
        </div>

        {/* Uncertainty Level badge */}
        <div className="px-4 py-3 border-l border-white/10">
          <p className="text-[10px] font-semibold uppercase tracking-widest text-white/40 mb-2">{dc.uncertaintyLabel}</p>
          <div className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full border ${ucColors.badge} mb-2`}>
            <span className={`w-1.5 h-1.5 rounded-full flex-shrink-0 ${ucColors.dot}`} />
            <span className={`text-xs font-bold ${ucColors.text}`}>{levelLabel(ucLevel, dc)}</span>
          </div>
          <button
            onClick={() => setUncertaintyOpen(!uncertaintyOpen)}
            className="block text-[10px] text-white/30 hover:text-white/60 transition-colors"
          >
            {uncertaintyOpen ? dc.hideDetail : dc.showDetail} ›
          </button>
          {uncertaintyOpen && uc?.factors?.length > 0 && (
            <div className="mt-2 pt-2 border-t border-white/10">
              <p className="text-[10px] font-semibold uppercase tracking-widest text-white/30 mb-1">{dc.uncertaintyFactorsLabel}</p>
              <ul className="space-y-1">
                {uc.factors.map((f, i) => (
                  <li key={i} className="flex items-start gap-1.5 text-[11px] text-white/60">
                    <span className="text-white/30 mt-0.5 flex-shrink-0">·</span>
                    <span>{f}</span>
                  </li>
                ))}
              </ul>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

// Frameworks that have their own dedicated visualization — SWOT replaced by it
const FRAMEWORK_VIZ_IDS = new Set(["decision-tree", "porter", "pestel"]);

// Frameworks where SWOT is the primary output — always show it
const SWOT_PRIMARY_IDS = new Set(["swot", "mckinsey-7s", "jobs-to-be-done", "ansoff", "blue-ocean"]);

function FrameworkVisual({ lang, analysis, t }: { lang: Lang; analysis: Analysis; t: typeof T["en"]["step6"] }) {
  const fd = analysis.frameworkData;
  if (!fd) return null;

  return (
    <div>
      <SectionLabel>{t.sections.frameworkViz}</SectionLabel>
      {fd.type === "decision-tree" && fd.decisionTree && (
        <DecisionTreeViz lang={lang} nodes={fd.decisionTree.nodes} />
      )}
      {fd.type === "pestel" && fd.pestel && (
        <PestelGrid lang={lang} factors={fd.pestel.factors} summary={fd.pestel.summary} />
      )}
      {fd.type === "porter" && fd.porter && (
        <PorterDiagram
          lang={lang}
          forces={fd.porter.forces}
          industryAttractiveness={fd.porter.industryAttractiveness}
          summary={fd.porter.summary}
        />
      )}
    </div>
  );
}

function SimpleReport({ lang, analysis, t }: { lang: Lang; analysis: Analysis; t: typeof T["en"]["step6"] }) {
  return (
    <div className="space-y-7">
      <div>
        <SectionLabel>{t.sections.decision}</SectionLabel>
        <DecisionCard analysis={analysis} t={t} />
      </div>

      {analysis.scenarios && (
        <div>
          <SectionLabel>{t.sections.scenarios}</SectionLabel>
          <ScenarioAnalysis lang={lang} best={analysis.scenarios.best} base={analysis.scenarios.base} worst={analysis.scenarios.worst} />
        </div>
      )}

      {analysis.risks?.length > 0 && (
        <div>
          <SectionLabel>{t.sections.risks}</SectionLabel>
          <RiskMatrix lang={lang} risks={analysis.risks.slice(0, 3)} />
        </div>
      )}

      {analysis.contingencyPlans && (
        <div>
          <SectionLabel>{t.sections.contingency}</SectionLabel>
          <ContingencyPlan lang={lang} best={analysis.contingencyPlans.best} base={analysis.contingencyPlans.base} worst={analysis.contingencyPlans.worst} />
        </div>
      )}

      <div>
        <SectionLabel>{t.sections.topActions}</SectionLabel>
        <ActionTimeline lang={lang} actions={analysis.actions.slice(0, 3)} />
      </div>

      {analysis.creativeAlternatives?.length > 0 && (
        <div>
          <SectionLabel>{t.sections.creative}</SectionLabel>
          <CreativeAlternatives lang={lang} items={analysis.creativeAlternatives} />
        </div>
      )}

      {analysis.modelSpec && (
        <ModelSpecPanel lang={lang} modelSpec={analysis.modelSpec} />
      )}
    </div>
  );
}

function FullReport({ lang, analysis, t, frameworkId }: { lang: Lang; analysis: Analysis; t: typeof T["en"]["step6"]; frameworkId: string }) {
  const [summaryOpen, setSummaryOpen] = useState(true);
  const hasViz = FRAMEWORK_VIZ_IDS.has(frameworkId) && !!analysis.frameworkData;
  const showSwot = !hasViz || SWOT_PRIMARY_IDS.has(frameworkId);

  return (
    <div className="space-y-8">
      <div>
        <SectionLabel>{t.sections.decision}</SectionLabel>
        <DecisionCard analysis={analysis} t={t} />
      </div>

      <div className="bg-white border border-slate-200 rounded-xl overflow-hidden">
        <button
          onClick={() => setSummaryOpen(!summaryOpen)}
          className="w-full flex items-center gap-3 px-5 py-4 text-left hover:bg-slate-50 transition-colors"
        >
          <span className="text-[11px] font-semibold uppercase tracking-widest text-slate-400 flex-1">{t.sections.summary}</span>
          <svg className={`w-4 h-4 text-slate-400 transition-transform ${summaryOpen ? "rotate-180" : ""}`} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
            <path d="M6 9l6 6 6-6" />
          </svg>
        </button>
        {summaryOpen && (
          <div className="px-5 pb-5">
            <p className="text-sm text-slate-700 leading-relaxed">{analysis.summary}</p>
          </div>
        )}
      </div>

      {/* Framework-specific visualization (replaces SWOT for viz frameworks) */}
      {hasViz && <FrameworkVisual lang={lang} analysis={analysis} t={t} />}

      {analysis.scenarios && (
        <div>
          <SectionLabel>{t.sections.scenarios}</SectionLabel>
          <ScenarioAnalysis lang={lang} best={analysis.scenarios.best} base={analysis.scenarios.base} worst={analysis.scenarios.worst} />
        </div>
      )}

      {analysis.risks?.length > 0 && (
        <div>
          <SectionLabel>{t.sections.risks}</SectionLabel>
          <RiskMatrix lang={lang} risks={analysis.risks} />
        </div>
      )}

      {analysis.contingencyPlans && (
        <div>
          <SectionLabel>{t.sections.contingency}</SectionLabel>
          <ContingencyPlan lang={lang} best={analysis.contingencyPlans.best} base={analysis.contingencyPlans.base} worst={analysis.contingencyPlans.worst} />
        </div>
      )}

      {/* SWOT: only for non-viz frameworks or SWOT-primary frameworks */}
      {showSwot && analysis.swot && (
        <div>
          <SectionLabel>{t.sections.swot}</SectionLabel>
          <SwotGrid lang={lang} swot={analysis.swot} />
        </div>
      )}

      {analysis.creativeAlternatives?.length > 0 && (
        <div>
          <SectionLabel>{t.sections.creative}</SectionLabel>
          <CreativeAlternatives lang={lang} items={analysis.creativeAlternatives} />
        </div>
      )}

      <div>
        <SectionLabel>{t.sections.actions}</SectionLabel>
        <ActionTimeline lang={lang} actions={analysis.actions} />
      </div>

      {analysis.priorityMatrix?.length > 0 && (
        <div>
          <SectionLabel>{t.sections.matrix}</SectionLabel>
          <PriorityMatrix lang={lang} items={analysis.priorityMatrix} />
        </div>
      )}

      {analysis.modelSpec && (
        <ModelSpecPanel lang={lang} modelSpec={analysis.modelSpec} />
      )}
    </div>
  );
}

export default function Step6Report(props: Props) {
  const t = T[props.lang].step6;

  const [analysis, setAnalysis] = useState<Analysis | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const fetched = useRef(false);

  const selectedFramework = props.frameworks.find((f) => f.id === props.selectedFrameworkId);

  useEffect(() => {
    if (fetched.current) return;
    fetched.current = true;
    generate();
  }, []);

  async function generate() {
    setLoading(true);
    setError("");
    setAnalysis(null);
    try {
      const res = await fetch("/api/analyze", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          conversationSummary: props.conversationSummary,
          tags: props.tags,
          framework: selectedFramework?.name || "Scenario Analysis",
          frameworkId: props.selectedFrameworkId,
          additionalContext: [props.uploadedText, props.additionalContext].filter(Boolean).join("\n\n"),
          reportType: props.reportType,
          language: props.lang,
          timeHorizon: props.timeHorizon,
        }),
      });
      const data = await res.json();
      if (!res.ok) setError(data.error ?? "Analysis failed");
      else setAnalysis(data.analysis);
    } catch {
      setError(t.failed);
    } finally {
      setLoading(false);
    }
  }

  return (
    <div id="report-root">
      <div className="flex items-center justify-between mb-6">
        <div>
          <h2 className="text-xl font-semibold text-slate-900">{t.reportTitle}</h2>
          <p className="text-xs text-slate-400 mt-0.5">
            {selectedFramework?.name || "Scenario Analysis"} ·{" "}
            {props.reportType === "simple" ? t.simpleLabel : t.fullLabel}
          </p>
        </div>
        <div className="flex items-center gap-2 print:hidden">
          {!loading && !error && analysis && (
            <button
              onClick={() => window.print()}
              className="flex items-center gap-1.5 text-xs text-slate-600 hover:text-slate-900 border border-slate-200 px-3 py-1.5 rounded-lg hover:bg-slate-50 transition-colors"
            >
              <svg className="w-3.5 h-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="1.5" d="M17 17h2a2 2 0 002-2v-4a2 2 0 00-2-2H5a2 2 0 00-2 2v4a2 2 0 002 2h2m2 4h6a2 2 0 002-2v-4a2 2 0 00-2-2H9a2 2 0 00-2 2v4a2 2 0 002 2zm8-12V5a2 2 0 00-2-2H9a2 2 0 00-2 2v4h10z" />
              </svg>
              {t.exportPdf}
            </button>
          )}
          {!loading && !error && (
            <button
              onClick={props.onRestart}
              className="text-xs text-slate-500 hover:text-slate-700 border border-slate-200 px-3 py-1.5 rounded-lg hover:bg-slate-50 transition-colors"
            >
              {t.newAnalysis}
            </button>
          )}
        </div>
      </div>

      {loading && (
        <div className="py-16 text-center">
          <div className="inline-flex items-center gap-3 text-slate-600 mb-3">
            <div className="w-5 h-5 border-2 border-slate-200 border-t-blue-600 rounded-full animate-spin" />
            <span className="text-sm font-medium">{t.loadingTitle}</span>
          </div>
          <p className="text-xs text-slate-400">{t.loadingSubtitle}</p>
          <div className="mt-8 space-y-4 animate-pulse max-w-lg mx-auto">
            <div className="h-28 bg-slate-100 rounded-xl" />
            <div className="grid grid-cols-3 gap-3">
              {[...Array(3)].map((_, i) => <div key={i} className="h-36 bg-slate-100 rounded-xl" />)}
            </div>
            <div className="h-20 bg-slate-100 rounded-xl" />
          </div>
        </div>
      )}

      {error && (
        <div className="text-center py-12">
          <p className="text-sm text-rose-600 mb-4">{error}</p>
          <button onClick={generate} className="text-sm text-blue-600 hover:underline">{t.retry}</button>
        </div>
      )}

      {analysis && !loading && (
        <>
          {props.reportType === "simple"
            ? <SimpleReport lang={props.lang} analysis={analysis} t={t} />
            : <FullReport lang={props.lang} analysis={analysis} t={t} frameworkId={props.selectedFrameworkId} />
          }

          <div className="flex gap-3 mt-8 print:hidden">
            <button onClick={props.onBack} className="px-6 py-3 rounded-xl border border-slate-200 text-slate-600 text-sm font-medium hover:bg-slate-50 transition-colors">
              {t.back}
            </button>
            <button onClick={props.onRestart} className="flex-1 py-3 bg-[#0c1f3d] hover:bg-[#163360] text-white font-semibold rounded-xl transition-colors">
              {t.restart}
            </button>
          </div>
        </>
      )}
    </div>
  );
}
