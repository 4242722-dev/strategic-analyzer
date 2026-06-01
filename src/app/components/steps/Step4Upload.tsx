"use client";

import { useRef, useState } from "react";
import type { Lang, UploadedFile } from "../../types";
import { T } from "../../i18n";

interface Props {
  lang: Lang;
  initialFiles: UploadedFile[];
  initialAdditionalContext: string;
  onNext: (data: { uploadedFiles: UploadedFile[]; uploadedText: string; additionalContext: string }) => void;
  onBack: () => void;
}

function formatBytes(bytes: number) {
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
}

export default function Step4Upload({ lang, initialFiles, initialAdditionalContext, onNext, onBack }: Props) {
  const t = T[lang].step4;

  const [files, setFiles] = useState<UploadedFile[]>(initialFiles);
  const [additionalContext, setAdditionalContext] = useState(initialAdditionalContext);
  const [dragging, setDragging] = useState(false);
  const fileRef = useRef<HTMLInputElement>(null);

  async function processFiles(fileList: FileList) {
    const results: UploadedFile[] = [];
    for (const file of Array.from(fileList)) {
      const size = formatBytes(file.size);
      const isText =
        file.type.startsWith("text/") ||
        file.name.endsWith(".md") ||
        file.name.endsWith(".txt") ||
        file.name.endsWith(".csv") ||
        file.name.endsWith(".json");
      const content = isText
        ? await file.text()
        : `[${file.name} — binary file, filename noted for context]`;
      results.push({ name: file.name, content, size });
    }
    setFiles((prev) => [...prev, ...results]);
  }

  function handleDrop(e: React.DragEvent) {
    e.preventDefault();
    setDragging(false);
    if (e.dataTransfer.files.length) processFiles(e.dataTransfer.files);
  }

  const uploadedText = files.map((f) => `--- ${f.name} ---\n${f.content}`).join("\n\n");

  return (
    <div>
      <div className="flex items-start justify-between mb-1">
        <h2 className="text-xl font-semibold text-slate-900">{t.title}</h2>
        <span className="text-xs text-slate-400 bg-slate-100 px-2.5 py-1 rounded-full font-medium">{t.optionalBadge}</span>
      </div>
      <p className="text-sm text-slate-500 mb-6">{t.subtitle}</p>

      <div
        onDragOver={(e) => { e.preventDefault(); setDragging(true); }}
        onDragLeave={() => setDragging(false)}
        onDrop={handleDrop}
        onClick={() => fileRef.current?.click()}
        className={`border-2 border-dashed rounded-2xl p-8 text-center cursor-pointer transition-all mb-4 ${
          dragging ? "border-blue-500 bg-blue-50" : "border-slate-200 hover:border-slate-300 hover:bg-slate-50/80"
        }`}
      >
        <div className="w-12 h-12 bg-slate-100 rounded-2xl flex items-center justify-center mx-auto mb-3">
          <svg className="w-6 h-6 text-slate-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="1.5" d="M7 16a4 4 0 01-.88-7.903A5 5 0 1115.9 6L16 6a5 5 0 011 9.9M15 13l-3-3m0 0l-3 3m3-3v12" />
          </svg>
        </div>
        <p className="text-sm font-medium text-slate-700">{t.dropTitle}</p>
        <p className="text-xs text-slate-400 mt-1">{t.dropSubtitle}</p>
        <input ref={fileRef} type="file" multiple className="hidden" onChange={(e) => { if (e.target.files) processFiles(e.target.files); }} />
      </div>

      {files.length > 0 && (
        <div className="space-y-2 mb-5">
          {files.map((f, i) => (
            <div key={i} className="flex items-center gap-3 bg-slate-50 border border-slate-200 rounded-xl px-4 py-2.5">
              <svg className="w-4 h-4 text-slate-400 flex-shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="1.5" d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
              </svg>
              <span className="text-xs text-slate-700 flex-1 truncate">{f.name}</span>
              <span className="text-xs text-slate-400 flex-shrink-0">{f.size}</span>
              <button onClick={() => setFiles((prev) => prev.filter((_, j) => j !== i))} className="text-slate-300 hover:text-rose-500 transition-colors text-lg leading-none">×</button>
            </div>
          ))}
        </div>
      )}

      <div>
        <label className="block text-[11px] font-semibold uppercase tracking-widest text-slate-400 mb-2">{t.contextLabel}</label>
        <textarea
          value={additionalContext}
          onChange={(e) => setAdditionalContext(e.target.value)}
          placeholder={t.contextPlaceholder}
          className="w-full h-28 rounded-xl border border-slate-200 bg-slate-50 text-slate-900 px-4 py-3 text-sm resize-none focus:outline-none focus:ring-2 focus:ring-blue-500 placeholder:text-slate-400"
        />
      </div>

      <div className="flex gap-3 mt-8">
        <button onClick={onBack} className="px-6 py-3 rounded-xl border border-slate-200 text-slate-600 text-sm font-medium hover:bg-slate-50 transition-colors print:hidden">
          {t.back}
        </button>
        <button
          onClick={() => onNext({ uploadedFiles: files, uploadedText, additionalContext })}
          className="flex-1 py-3 bg-[#0c1f3d] hover:bg-[#163360] text-white font-semibold rounded-xl transition-colors"
        >
          {t.proceed}
        </button>
      </div>
    </div>
  );
}
