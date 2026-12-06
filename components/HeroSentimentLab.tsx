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
      return "border-b-2 border-neon bg-neon-tint text-neon-soft";
    case "negative":
      return "border-b-2 border-alert bg-alert-tint text-alert-soft";
    case "sarcasm":
      return "border-b-2 border-dashed border-teal bg-navy-1 text-mint";
    case "negation":
      return "border-b-2 border-muted bg-navy-2 text-white";
    case "stopword":
      return "border border-navy-3 bg-navy-1 text-muted-dim line-through decoration-border-dark";
    default:
      return "border border-navy-3 bg-navy-2 text-mint-soft";
  }
}

function getSentimentAccent(label: "Positif" | "Negatif" | "Sarkasme" | "Netral"): {
  text: string;
  border: string;
} {
  switch (label) {
    case "Positif":
      return { text: "text-neon-soft", border: "border-neon" };
    case "Sarkasme":
      return { text: "text-teal", border: "border-teal" };
    case "Negatif":
      return { text: "text-alert-soft", border: "border-alert" };
    default:
      return { text: "text-mint-soft", border: "border-border-dark" };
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
    <div className="glass overflow-hidden">
      {/* Header */}
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-navy-3 bg-navy-2 px-4 py-3 sm:px-5">
        <div className="flex items-center gap-2.5">
          <Terminal className="h-4 w-4 text-neon" aria-hidden="true" />
          <span className="font-sans text-sm font-bold text-mint">
            Simulasi Sentiment Tagger
          </span>
        </div>
        <button
          type="button"
          onClick={() => handleSelectSample(SAMPLE_POSTS[0].id, SAMPLE_POSTS[0].text)}
          className="inline-flex items-center gap-1 font-mono text-xs text-muted transition-colors duration-200 hover:text-mint"
        >
          <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
          <span>Reset</span>
        </button>
      </div>

      {/* Presets */}
      <div className="border-b border-navy-3 px-4 py-3 sm:px-5">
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
                    ? "border-neon bg-neon-tint text-neon-soft"
                    : "border-navy-3 bg-navy-2 text-mint-soft hover:border-muted-dim hover:text-white"
                }`}
              >
                {sample.label}
              </button>
            );
          })}
        </div>
      </div>

      {/* Input */}
      <div className="border-b border-navy-3 px-4 py-3.5 sm:px-5">
        <label
          htmlFor="hero-nlp-input"
          className="mb-1.5 block text-xs font-medium text-mint-soft"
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
          className="w-full resize-none rounded-[2px] border border-navy-4 bg-navy-1 px-3 py-2 text-base leading-relaxed text-mint placeholder:text-muted-dim transition-colors duration-200 focus:border-neon sm:text-sm"
        />
      </div>

      {/* Result */}
      <div className="px-4 py-4 sm:px-5" aria-live="polite">
        <div className="grid grid-cols-1 gap-3 border-b border-navy-3 pb-4 sm:grid-cols-12 sm:items-end">
          <div className={`border-l-2 ${accent.border} pl-3 sm:col-span-7`}>
            <div className="text-xs text-muted">Klasifikasi Sentimen</div>
            <div className="mt-0.5 flex flex-wrap items-baseline gap-2.5">
              <span className={`font-display text-2xl font-bold ${accent.text}`}>
                {analysis.label}
              </span>
              <span className="font-mono text-xs text-mint-soft tabular-nums">
                {analysis.confidence}%
              </span>
            </div>
            <div className="mt-0.5 text-xs text-muted">
              {analysis.emotion}
            </div>
          </div>

          <div className="space-y-1.5 sm:col-span-5">
            {[
              { name: "Positif", val: analysis.scores.positif, color: "bg-neon" },
              { name: "Negatif", val: analysis.scores.negatif, color: "bg-alert" },
              { name: "Sarkasme", val: analysis.scores.sarkasme, color: "bg-teal" },
            ].map((bar) => (
              <div
                key={bar.name}
                className="grid grid-cols-[4rem_1fr_2.25rem] items-center gap-2 sm:grid-cols-[4.5rem_1fr_2.5rem]"
              >
                <span className="font-mono text-[11px] text-muted">
                  {bar.name}
                </span>
                <div className="h-1.5 w-full bg-navy-2">
                  <div
                    className={`h-full ${bar.color} transition-[width] duration-300 ease-out`}
                    style={{ width: `${bar.val}%` }}
                  />
                </div>
                <span className="text-right font-mono text-[11px] text-mint tabular-nums">
                  {bar.val}%
                </span>
              </div>
            ))}
          </div>
        </div>

        {/* Tokens */}
        <div className="pt-3.5">
          <div className="mb-2 flex flex-wrap items-center justify-between gap-2 text-xs">
            <span className="font-medium text-mint-soft">
              Token &amp; Kata Dasar ({analysis.tokens.length})
            </span>
            <div className="flex flex-wrap items-center gap-3 font-mono text-[11px] text-muted">
              <span className="inline-flex items-center gap-1.5">
                <span aria-hidden="true" className="h-2 w-2 bg-neon" />
                Positif
              </span>
              <span className="inline-flex items-center gap-1.5">
                <span aria-hidden="true" className="h-2 w-2 bg-alert" />
                Negatif
              </span>
              <span className="inline-flex items-center gap-1.5">
                <span aria-hidden="true" className="h-2 w-2 bg-teal" />
                Sarkasme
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
                      <span className="text-[10px] text-muted">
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
