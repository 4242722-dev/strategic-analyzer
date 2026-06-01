"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import type { Lang, Message } from "../../types";
import { T } from "../../i18n";

interface Props {
  lang: Lang;
  onNext: (data: { conversation: Message[]; conversationSummary: string }) => void;
}

export default function Step1Chat({ lang, onNext }: Props) {
  const t = T[lang].step1;

  const [messages, setMessages] = useState<Message[]>([]);
  const [input, setInput] = useState("");
  const [loading, setLoading] = useState(false);

  // Confirmation flow
  const [confirmStage, setConfirmStage] = useState(false);
  const [editableSummary, setEditableSummary] = useState("");
  const [additionInput, setAdditionInput] = useState("");
  const [confirmed, setConfirmed] = useState(false);
  const [options, setOptions] = useState<string[]>([]);
  const [showCustomInput, setShowCustomInput] = useState(false);

  const bottomRef = useRef<HTMLDivElement>(null);
  const initialized = useRef(false);

  const callChat = useCallback(
    async (msgs: Message[]) => {
      setLoading(true);
      try {
        const res = await fetch("/api/wizard/chat", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ messages: msgs, language: lang }),
        });
        const data = await res.json();
        setMessages((prev) => [...prev, { role: "ai", content: data.message }]);
        setOptions(data.options || []);
        setShowCustomInput(false);
        if (data.ready) {
          setConfirmStage(true);
          setEditableSummary(
            data.summary ||
              msgs.filter((m) => m.role === "user").map((m) => m.content).join(". ")
          );
        }
      } catch {
        setMessages((prev) => [
          ...prev,
          {
            role: "ai",
            content:
              lang === "ko"
                ? "분석하고 싶은 비즈니스 상황에 대해 말씀해 주세요."
                : "Tell me about the business situation you'd like to analyze.",
          },
        ]);
      } finally {
        setLoading(false);
      }
    },
    [lang]
  );

  useEffect(() => {
    if (initialized.current) return;
    initialized.current = true;
    callChat([]);
  }, [callChat]);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages, loading, confirmStage]);

  async function sendMessage() {
    if (!input.trim() || loading) return;
    const userMsg: Message = { role: "user", content: input.trim() };
    const updated = [...messages, userMsg];
    setMessages(updated);
    setInput("");
    setOptions([]);
    setShowCustomInput(false);
    await callChat(updated);
  }

  async function selectOption(opt: string) {
    if (loading) return;
    setOptions([]);
    setShowCustomInput(false);
    const userMsg: Message = { role: "user", content: opt };
    const updated = [...messages, userMsg];
    setMessages(updated);
    await callChat(updated);
  }

  function handleAddition() {
    if (!additionInput.trim()) return;
    const updated = editableSummary + "\n\n" + (lang === "ko" ? "추가 정보: " : "Additional: ") + additionInput.trim();
    setEditableSummary(updated);
    setMessages((prev) => [
      ...prev,
      { role: "user", content: additionInput.trim() },
      { role: "ai", content: t.acknowledgment },
    ]);
    setAdditionInput("");
    setConfirmed(true);
  }

  return (
    <div className="flex flex-col">
      <div className="mb-5">
        <h2 className="text-xl font-semibold text-slate-900">{t.title}</h2>
        <p className="text-sm text-slate-500 mt-1">{t.subtitle}</p>
      </div>

      {/* Chat window */}
      <div className="flex flex-col gap-4 max-h-72 overflow-y-auto mb-5 pr-1">
        {messages.map((m, i) => (
          <div
            key={i}
            className={`flex items-end gap-2 ${m.role === "user" ? "justify-end" : "justify-start"}`}
          >
            {m.role === "ai" && (
              <div className="w-7 h-7 rounded-full bg-[#0c1f3d] flex items-center justify-center text-white text-[10px] font-bold flex-shrink-0">
                AI
              </div>
            )}
            <div
              className={`max-w-[78%] px-4 py-3 text-sm leading-relaxed ${
                m.role === "ai"
                  ? "bg-slate-100 text-slate-800 rounded-2xl rounded-bl-sm"
                  : "bg-blue-600 text-white rounded-2xl rounded-br-sm"
              }`}
            >
              {m.content}
            </div>
          </div>
        ))}

        {loading && (
          <div className="flex items-end gap-2">
            <div className="w-7 h-7 rounded-full bg-[#0c1f3d] flex items-center justify-center text-white text-[10px] font-bold flex-shrink-0">
              AI
            </div>
            <div className="bg-slate-100 rounded-2xl rounded-bl-sm px-4 py-3.5">
              <div className="flex gap-1 items-center">
                {[0, 150, 300].map((delay) => (
                  <span
                    key={delay}
                    className="w-1.5 h-1.5 bg-slate-400 rounded-full animate-bounce"
                    style={{ animationDelay: `${delay}ms` }}
                  />
                ))}
              </div>
            </div>
          </div>
        )}
        <div ref={bottomRef} />
      </div>

      {/* Chat input area */}
      {!confirmStage && (
        <>
          {options.length > 0 ? (
            <div className="flex flex-col gap-2 mt-1">
              {options.map((opt, i) => (
                <button
                  key={i}
                  onClick={() => selectOption(opt)}
                  disabled={loading}
                  className="text-left px-4 py-3 rounded-xl border border-slate-200 bg-white text-slate-700 text-sm hover:border-blue-400 hover:bg-blue-50 transition-all disabled:opacity-40 leading-snug flex items-start gap-3"
                >
                  <span className="flex-shrink-0 w-5 h-5 rounded-full bg-slate-100 text-slate-500 text-[10px] font-bold flex items-center justify-center mt-0.5">
                    {String.fromCharCode(65 + i)}
                  </span>
                  <span>{opt}</span>
                </button>
              ))}
              <button
                onClick={() => setShowCustomInput((v) => !v)}
                disabled={loading}
                className={`text-left px-4 py-2.5 rounded-xl border border-dashed text-sm font-medium transition-all disabled:opacity-40 ${
                  showCustomInput
                    ? "border-blue-400 bg-blue-50 text-blue-700"
                    : "border-slate-300 bg-slate-50 text-slate-500 hover:border-slate-400 hover:text-slate-600"
                }`}
              >
                {t.customInput}
              </button>
              {showCustomInput && (
                <div className="flex gap-2">
                  <textarea
                    value={input}
                    onChange={(e) => setInput(e.target.value)}
                    onKeyDown={(e) => {
                      if (e.key === "Enter" && !e.shiftKey) {
                        e.preventDefault();
                        sendMessage();
                      }
                    }}
                    disabled={loading}
                    placeholder={t.placeholder}
                    className="flex-1 h-16 rounded-xl border border-slate-200 bg-slate-50 text-slate-900 px-4 py-3 text-sm resize-none focus:outline-none focus:ring-2 focus:ring-blue-500 placeholder:text-slate-400 disabled:opacity-50"
                  />
                  <button
                    onClick={sendMessage}
                    disabled={loading || !input.trim()}
                    className="self-end px-5 py-3 bg-blue-600 hover:bg-blue-700 disabled:opacity-40 disabled:cursor-not-allowed text-white text-sm font-medium rounded-xl transition-colors"
                  >
                    {t.send}
                  </button>
                </div>
              )}
            </div>
          ) : (
            <div className="flex flex-col gap-2">
              <p className="text-[11px] text-amber-700 bg-amber-50 border border-amber-200 rounded-lg px-3 py-2 leading-relaxed">
                {t.inputGuidance}
              </p>
              <div className="flex gap-2">
                <textarea
                  value={input}
                  onChange={(e) => setInput(e.target.value)}
                  onKeyDown={(e) => {
                    if (e.key === "Enter" && !e.shiftKey) {
                      e.preventDefault();
                      sendMessage();
                    }
                  }}
                  disabled={loading}
                  placeholder={t.placeholder}
                  className="flex-1 h-20 rounded-xl border border-slate-200 bg-slate-50 text-slate-900 px-4 py-3 text-sm resize-none focus:outline-none focus:ring-2 focus:ring-blue-500 placeholder:text-slate-400 disabled:opacity-50"
                />
                <button
                  onClick={sendMessage}
                  disabled={loading || !input.trim()}
                  className="self-end px-5 py-3 bg-blue-600 hover:bg-blue-700 disabled:opacity-40 disabled:cursor-not-allowed text-white text-sm font-medium rounded-xl transition-colors"
                >
                  {t.send}
                </button>
              </div>
            </div>
          )}
        </>
      )}

      {/* Confirmation stage */}
      {confirmStage && (
        <div className="space-y-4">
          {/* Editable summary */}
          <div className="bg-emerald-50 border border-emerald-200 rounded-xl p-4">
            <div className="flex items-center gap-2 mb-2">
              <svg className="w-4 h-4 text-emerald-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M5 13l4 4L19 7" />
              </svg>
              <span className="text-xs font-semibold text-emerald-700">{t.capturedTitle}</span>
            </div>
            <p className="text-[11px] text-emerald-600 mb-2">{t.summaryHint}</p>
            <textarea
              value={editableSummary}
              onChange={(e) => setEditableSummary(e.target.value)}
              placeholder={t.summaryLabel}
              rows={4}
              className="w-full rounded-lg border border-emerald-200 bg-white text-slate-800 px-3 py-2 text-sm resize-none focus:outline-none focus:ring-2 focus:ring-emerald-400 leading-relaxed"
            />
          </div>

          {/* Add-more input (shown until confirmed) */}
          {!confirmed && (
            <div className="flex gap-2">
              <textarea
                value={additionInput}
                onChange={(e) => setAdditionInput(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === "Enter" && !e.shiftKey) {
                    e.preventDefault();
                    handleAddition();
                  }
                }}
                placeholder={t.addPlaceholder}
                rows={2}
                className="flex-1 rounded-xl border border-slate-200 bg-slate-50 text-slate-900 px-4 py-2.5 text-sm resize-none focus:outline-none focus:ring-2 focus:ring-blue-500 placeholder:text-slate-400"
              />
              <div className="flex flex-col gap-2 self-end">
                <button
                  onClick={handleAddition}
                  disabled={!additionInput.trim()}
                  className="px-4 py-2 bg-blue-600 hover:bg-blue-700 disabled:opacity-40 disabled:cursor-not-allowed text-white text-xs font-medium rounded-lg transition-colors"
                >
                  {t.addSend}
                </button>
                <button
                  onClick={() => setConfirmed(true)}
                  className="px-3 py-2 bg-slate-100 hover:bg-slate-200 text-slate-600 text-xs font-medium rounded-lg transition-colors whitespace-nowrap"
                >
                  {t.nothingToAdd}
                </button>
              </div>
            </div>
          )}

          {/* Proceed button (shown after confirmed) */}
          {confirmed && (
            <button
              onClick={() =>
                onNext({ conversation: messages, conversationSummary: editableSummary })
              }
              className="w-full py-3 bg-[#0c1f3d] hover:bg-[#163360] text-white font-semibold rounded-xl transition-colors"
            >
              {t.proceed}
            </button>
          )}
        </div>
      )}
    </div>
  );
}
