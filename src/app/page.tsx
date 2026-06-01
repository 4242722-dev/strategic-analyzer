"use client";

import { useState } from "react";
import type { Lang, WizardData } from "./types";
import LandingPage from "./components/LandingPage";
import ProgressBar from "./components/ProgressBar";
import Step1Chat from "./components/steps/Step1Chat";
import Step2Tags from "./components/steps/Step2Tags";
import Step3Frameworks from "./components/steps/Step3Frameworks";
import Step4Upload from "./components/steps/Step4Upload";
import Step5ReportType from "./components/steps/Step5ReportType";
import Step6Report from "./components/steps/Step6Report";

const INITIAL: WizardData = {
  conversation: [],
  conversationSummary: "",
  tags: [],
  frameworks: [],
  selectedFrameworkId: "",
  uploadedFiles: [],
  uploadedText: "",
  additionalContext: "",
  reportType: null,
  timeHorizon: "",
};

export default function Home() {
  const [step, setStep] = useState(0);  // 0 = landing
  const [data, setData] = useState<WizardData>(INITIAL);
  const [lang, setLang] = useState<Lang>("ko");

  function merge(partial: Partial<WizardData>) {
    setData((prev) => ({ ...prev, ...partial }));
  }

  function restart() {
    setStep(0);
    setData(INITIAL);
  }

  function toggleLang() {
    setLang((l) => (l === "en" ? "ko" : "en"));
  }

  if (step === 0) {
    return (
      <LandingPage
        lang={lang}
        onLangToggle={toggleLang}
        onStart={() => setStep(1)}
      />
    );
  }

  return (
    <div className="min-h-screen bg-slate-50 print:bg-white">
      <ProgressBar
        currentStep={step}
        lang={lang}
        onLangToggle={toggleLang}
      />

      <div className="max-w-2xl mx-auto px-4 py-8 print:px-0 print:py-0 print:max-w-full">
        <div className="bg-white rounded-2xl border border-slate-200 shadow-sm p-7 sm:p-8 print:rounded-none print:border-none print:shadow-none print:p-0">
          {step === 1 && (
            <Step1Chat
              lang={lang}
              onNext={(d) => { merge(d); setStep(2); }}
            />
          )}
          {step === 2 && (
            <Step2Tags
              lang={lang}
              conversation={data.conversation}
              conversationSummary={data.conversationSummary}
              initialTags={data.tags}
              initialTimeHorizon={data.timeHorizon}
              onNext={(d) => { merge(d); setStep(3); }}
              onBack={() => setStep(1)}
            />
          )}
          {step === 3 && (
            <Step3Frameworks
              lang={lang}
              conversationSummary={data.conversationSummary}
              tags={data.tags}
              timeHorizon={data.timeHorizon}
              initialFrameworks={data.frameworks}
              initialSelectedFrameworkId={data.selectedFrameworkId}
              onNext={(d) => { merge(d); setStep(4); }}
              onBack={() => setStep(2)}
            />
          )}
          {step === 4 && (
            <Step4Upload
              lang={lang}
              initialFiles={data.uploadedFiles}
              initialAdditionalContext={data.additionalContext}
              onNext={(d) => { merge(d); setStep(5); }}
              onBack={() => setStep(3)}
            />
          )}
          {step === 5 && (
            <Step5ReportType
              lang={lang}
              initialReportType={data.reportType}
              onNext={(d) => { merge(d); setStep(6); }}
              onBack={() => setStep(4)}
            />
          )}
          {step === 6 && (
            <Step6Report
              lang={lang}
              conversationSummary={data.conversationSummary}
              tags={data.tags}
              selectedFrameworkId={data.selectedFrameworkId}
              frameworks={data.frameworks}
              uploadedText={data.uploadedText}
              additionalContext={data.additionalContext}
              reportType={data.reportType ?? "full"}
              timeHorizon={data.timeHorizon}
              onBack={() => setStep(5)}
              onRestart={restart}
            />
          )}
        </div>
      </div>
    </div>
  );
}
