import type { Lang } from "../types";
import { T } from "../i18n";

interface Props {
  currentStep: number;
  lang: Lang;
  onLangToggle: () => void;
}

export default function ProgressBar({ currentStep, lang, onLangToggle }: Props) {
  const t = T[lang];

  return (
    <div className="bg-[#0c1f3d] px-5 py-3 sticky top-0 z-50 print:hidden">
      <div className="max-w-2xl mx-auto flex items-center gap-4">
        {/* Step indicators */}
        <div className="flex items-center flex-1 min-w-0">
          {t.steps.map((label, i) => {
            const n = i + 1;
            const done = n < currentStep;
            const active = n === currentStep;
            return (
              <div key={i} className="flex items-center flex-1 last:flex-none min-w-0">
                <div className="flex flex-col items-center gap-1 flex-shrink-0">
                  <div
                    className={`w-6 h-6 rounded-full flex items-center justify-center text-[11px] font-bold transition-colors ${
                      done
                        ? "bg-blue-500 text-white"
                        : active
                        ? "bg-white text-[#0c1f3d]"
                        : "bg-[#1e3a5f] text-slate-400"
                    }`}
                  >
                    {done ? (
                      <svg className="w-3 h-3" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3">
                        <path d="M5 13l4 4L19 7" />
                      </svg>
                    ) : (
                      n
                    )}
                  </div>
                  <span
                    className={`text-[9px] font-medium hidden sm:block whitespace-nowrap ${
                      active ? "text-white" : done ? "text-blue-400" : "text-slate-500"
                    }`}
                  >
                    {label}
                  </span>
                </div>
                {i < t.steps.length - 1 && (
                  <div
                    className={`flex-1 h-px mx-1.5 mb-4 sm:mb-0 transition-colors ${
                      done ? "bg-blue-500" : "bg-[#1e3a5f]"
                    }`}
                  />
                )}
              </div>
            );
          })}
        </div>

        {/* Language toggle */}
        <button
          onClick={onLangToggle}
          className="flex-shrink-0 text-[11px] font-semibold px-2.5 py-1.5 rounded-lg border border-[#1e3a5f] text-slate-300 hover:text-white hover:border-slate-400 transition-colors"
        >
          {t.langToggle}
        </button>
      </div>
    </div>
  );
}
