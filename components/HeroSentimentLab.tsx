"use client";

import { useMemo, useState } from "react";
import { RotateCcw, Terminal } from "lucide-react";
import {
  SAMPLE_POSTS,
  analyzeIndonesianSentiment,
  type TokenRole,
} from "@/lib/nlpAnalyzer";

function getTokenClasses(role: TokenRole): string {
  switch (role) {
    case "positive":
      return "border-b-2 border-[#76b900] bg-[#162200] text-[#d9ff70]";
    case "negative":
      return "border-b-2 border-[#df6500] bg-[#2a1400] text-[#ffb06e]";
    case "sarcasm":
      return "border-b-2 border-dashed border-[#df6500] bg-[#261808] text-[#ffd18c]";
    case "negation":
      return "border-b-2 border-[#a7a7a7] bg-[#232323] text-white";
    case "stopword":
      return "border border-[#2a2a2a] bg-[#141414] text-[#787878] line-through decoration-[#555555]";
    default:
      return "border border-[#2e2e2e] bg-[#161616] text-[#d4d4ce]";
  }
}

function getSentimentAccent(label: "Positif" | "Negatif" | "Sarkasme" | "Netral"): {
  text: string;
  border: string;
} {
  switch (label) {
    case "Positif":
      return { text: "text-[#bff230]", border: "border-[#76b900]" };
    case "Sarkasme":
      return { text: "text-[#ff9233]", border: "border-[#df6500]" };
    case "Negatif":
      return { text: "text-[#ff8533]", border: "border-[#df6500]" };
    default:
      return { text: "text-[#d4d4ce]", border: "border-[#5e5e5e]" };
  }
}

export function HeroSentimentLab() {
  const [selectedId, setSelectedId] = useState<string>(SAMPLE_POSTS[0].id);
  const [text, setText] = useState<string>(SAMPLE_POSTS[0].text);

  const analysis = useMemo(() => analyzeIndonesianSentiment(text), [text]);
  const accent = getSentimentAccent(analysis.label);

  const handleSelectSample = (id: string, sampleText: string) => {
    setSelectedId(id);
    setText(sampleText);
  };

  return (
    <div className="border border-[#383838] border-t-2 border-t-[#76b900] bg-[#111111] shadow-[0_0_5px_rgba(0,0,0,0.3)]">
      {/* Header */}
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[#292929] bg-[#171717] px-4 py-3 sm:px-5">
        <div className="flex items-center gap-2.5">
          <Terminal className="h-4 w-4 text-[#76b900]" aria-hidden="true" />
          <span className="font-display text-sm font-bold text-[#f4f4f1]">
            Simulasi Sentiment Tagger
          </span>
        </div>
        <button
          type="button"
          onClick={() => handleSelectSample(SAMPLE_POSTS[0].id, SAMPLE_POSTS[0].text)}
          className="inline-flex items-center gap-1 font-mono text-xs text-[#a7a7a7] transition-colors duration-200 hover:text-[#f4f4f1]"
        >
          <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
          <span>Reset</span>
        </button>
      </div>

      {/* Presets */}
      <div className="border-b border-[#262626] px-4 py-3 sm:px-5">
        <div
          className="flex flex-wrap gap-2"
          role="group"
          aria-label="Contoh komentar media sosial"
        >
          {SAMPLE_POSTS.map((sample) => {
            const active = selectedId === sample.id && text === sample.text;
            return (
              <button
                key={sample.id}
                type="button"
                onClick={() => handleSelectSample(sample.id, sample.text)}
                aria-pressed={active}
                className={`rounded-[2px] border px-2.5 py-1.5 font-mono text-xs transition-colors duration-200 ${
                  active
                    ? "border-[#76b900] bg-[#182600] text-[#bff230]"
                    : "border-[#363636] bg-[#181818] text-[#c7c7c2] hover:border-[#6e6e6e] hover:text-white"
                }`}
              >
                {sample.label}
              </button>
            );
          })}
        </div>
      </div>

      {/* Input */}
      <div className="border-b border-[#262626] px-4 py-3.5 sm:px-5">
        <label
          htmlFor="hero-nlp-input"
          className="mb-1.5 block text-xs font-medium text-[#c7c7c2]"
        >
          Teks Komentar
        </label>
        <textarea
          id="hero-nlp-input"
          name="nlp_demo_input"
          rows={2}
          value={text}
          onChange={(e) => {
            setSelectedId("custom");
            setText(e.target.value);
          }}
          placeholder="Ketik komentar berbahasa Indonesia…"
          className="w-full resize-none rounded-[2px] border border-[#3a3a3a] bg-[#0a0a0a] px-3 py-2 text-base leading-relaxed text-[#f4f4f1] placeholder:text-[#6f6f6f] transition-colors duration-200 focus:border-[#76b900] sm:text-sm"
        />
      </div>

      {/* Result */}
      <div className="px-4 py-4 sm:px-5" aria-live="polite">
        <div className="grid grid-cols-1 gap-3 border-b border-[#262626] pb-4 sm:grid-cols-12 sm:items-end">
          <div className={`border-l-2 ${accent.border} pl-3 sm:col-span-7`}>
            <div className="text-xs text-[#a7a7a7]">Klasifikasi Sentimen</div>
            <div className="mt-0.5 flex flex-wrap items-baseline gap-2.5">
              <span className={`font-display text-2xl font-bold ${accent.text}`}>
                {analysis.label}
              </span>
              <span className="font-mono text-xs text-[#c7c7c2] tabular-nums">
                {analysis.confidence}%
              </span>
            </div>
            <div className="mt-0.5 text-xs text-[#a7a7a7]">
              {analysis.emotion}
            </div>
          </div>

          <div className="space-y-1.5 sm:col-span-5">
            {[
              { name: "Positif", val: analysis.scores.positif, color: "bg-[#76b900]" },
              { name: "Negatif", val: analysis.scores.negatif, color: "bg-[#df6500]" },
              { name: "Sarkasme", val: analysis.scores.sarkasme, color: "bg-[#f59e0b]" },
            ].map((bar) => (
              <div
                key={bar.name}
                className="grid grid-cols-[4rem_1fr_2.25rem] items-center gap-2 sm:grid-cols-[4.5rem_1fr_2.5rem]"
              >
                <span className="font-mono text-[11px] text-[#a7a7a7]">
                  {bar.name}
                </span>
                <div className="h-1.5 w-full bg-[#242424]">
                  <div
                    className={`h-full ${bar.color} transition-[width] duration-300 ease-out`}
                    style={{ width: `${bar.val}%` }}
                  />
                </div>
                <span className="text-right font-mono text-[11px] text-[#e5e5e0] tabular-nums">
                  {bar.val}%
                </span>
              </div>
            ))}
          </div>
        </div>

        {/* Tokens */}
        <div className="pt-3.5">
          <div className="mb-2 flex flex-wrap items-center justify-between gap-2 text-xs">
            <span className="font-medium text-[#c7c7c2]">
              Token &amp; Kata Dasar ({analysis.tokens.length})
            </span>
            <div className="flex flex-wrap items-center gap-3 font-mono text-[11px] text-[#a7a7a7]">
              <span className="inline-flex items-center gap-1.5">
                <span aria-hidden="true" className="h-2 w-2 bg-[#76b900]" />
                Positif
              </span>
              <span className="inline-flex items-center gap-1.5">
                <span aria-hidden="true" className="h-2 w-2 bg-[#df6500]" />
                Negatif / Sarkasme
              </span>
            </div>
          </div>

          {analysis.tokens.length > 0 && (
            <div className="flex flex-wrap gap-1.5">
              {analysis.tokens.slice(0, 18).map((tok, index) => {
                const stemmed =
                  tok.stem !== tok.raw.toLowerCase() && tok.role !== "stopword";
                return (
                  <span
                    key={`${tok.raw}-${index}`}
                    translate="no"
                    className={`inline-flex items-baseline gap-1 rounded-[1px] px-2 py-0.5 font-mono text-xs ${getTokenClasses(
                      tok.role
                    )}`}
                  >
                    <span>{tok.raw}</span>
                    {stemmed && (
                      <span className="text-[10px] text-[#a7a7a7]">
                        /{tok.stem}
                      </span>
                    )}
                  </span>
                );
              })}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
