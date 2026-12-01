"use client";

import { useState } from "react";
import { Check, Copy, ExternalLink, MessageSquare, Minus, Plus } from "lucide-react";
import { EVENT_INFO, FAQ_ITEMS, buildWhatsappUrl } from "@/lib/constants";

export function FaqContactSection() {
  const [openId, setOpenId] = useState<string>(FAQ_ITEMS[0].id);
  const [copiedPhone, setCopiedPhone] = useState(false);

  const handleCopyPhone = async () => {
    try {
      await navigator.clipboard.writeText(
        EVENT_INFO.humas.phoneDisplay.replace(/-/g, "")
      );
      setCopiedPhone(true);
      window.setTimeout(() => setCopiedPhone(false), 2400);
    } catch {
      setCopiedPhone(false);
    }
  };

  const humasWaHref = buildWhatsappUrl(
    `Halo ${EVENT_INFO.humas.name}, saya ingin bertanya mengenai ${EVENT_INFO.name}.`
  );

  return (
    <section
      id="faq"
      className="border-b border-[#cecec7] bg-paper text-ink"
    >
      <div className="mx-auto max-w-[1280px] px-4 py-12 sm:px-6 sm:py-16 lg:py-24">
        <div className="grid grid-cols-1 items-start gap-8 lg:grid-cols-12 lg:gap-12">
          {/* Left: Concise FAQ Accordion (7 cols) */}
          <div className="min-w-0 lg:col-span-7">
            <h2 className="font-display text-[1.45rem] leading-[1.15] font-bold text-ink sm:text-[1.95rem] lg:text-[2.5rem]">
              FAQ
            </h2>

            <div className="mt-5 divide-y divide-[#cecec7] border-y border-[#cecec7] sm:mt-7">
              {FAQ_ITEMS.map((item) => {
                const expanded = openId === item.id;
                const panelId = `faq-panel-${item.id}`;
                return (
                  <div key={item.id}>
                    <h3>
                      <button
                        type="button"
                        aria-expanded={expanded}
                        aria-controls={panelId}
                        onClick={() => setOpenId(expanded ? "" : item.id)}
                        className="flex w-full items-center justify-between gap-3 py-4 text-left transition-colors duration-200 hover:text-[#3c6100]"
                      >
                        <span className="font-display text-sm font-bold text-ink sm:text-base">
                          {item.question}
                        </span>
                        <span
                          aria-hidden="true"
                          className={`flex h-7 w-7 shrink-0 items-center justify-center rounded-[2px] border transition-colors duration-200 ${
                            expanded
                              ? "border-[#76b900] bg-[#0f100f] text-[#bff230]"
                              : "border-[#b5b5ad] bg-transparent text-ink"
                          }`}
                        >
                          {expanded ? (
                            <Minus className="h-4 w-4" />
                          ) : (
                            <Plus className="h-4 w-4" />
                          )}
                        </span>
                      </button>
                    </h3>
                    {expanded && (
                      <div
                        id={panelId}
                        className="pb-4 pr-4 text-sm leading-relaxed text-ink-muted sm:pr-8"
                      >
                        {item.answer}
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          </div>

          {/* Right: High-Contrast Humas Contact Plate (5 cols) */}
          <div className="min-w-0 lg:col-span-5 lg:pt-2">
            <div className="border border-[#262626] border-t-2 border-t-[#76b900] bg-[#0f100f] p-5 text-[#f4f4f1] sm:p-7">
              <div className="flex items-center gap-2 text-xs font-medium text-[#bff230]">
                <MessageSquare className="h-4 w-4 shrink-0" aria-hidden="true" />
                <span>Narahubung (Humas)</span>
              </div>

              <h3 className="mt-3 font-display text-xl font-bold text-[#f4f4f1] sm:text-2xl">
                {EVENT_INFO.humas.name}
              </h3>
              <p className="mt-1 text-sm text-[#a7a7a7]">
                {EVENT_INFO.humas.role}
              </p>

              <div className="mt-5 flex items-center justify-between gap-2 border border-[#2f2f2f] bg-[#181818] px-3.5 py-3 sm:mt-6 sm:px-4">
                <div className="min-w-0">
                  <div className="text-xs text-[#a7a7a7]">WhatsApp</div>
                  <div className="mt-0.5 truncate font-mono text-sm font-semibold text-[#f4f4f1] tabular-nums sm:text-base">
                    {EVENT_INFO.humas.phoneDisplay}
                  </div>
                </div>
                <button
                  type="button"
                  onClick={handleCopyPhone}
                  className="inline-flex items-center gap-1.5 rounded-[2px] border border-[#4a4a4a] bg-[#0e0e0e] px-3 py-1.5 font-mono text-xs text-[#f4f4f1] transition-colors duration-200 hover:border-[#76b900]"
                >
                  {copiedPhone ? (
                    <>
                      <Check className="h-3.5 w-3.5 text-[#bff230]" aria-hidden="true" />
                      <span>Tersalin</span>
                    </>
                  ) : (
                    <>
                      <Copy className="h-3.5 w-3.5" aria-hidden="true" />
                      <span>Salin</span>
                    </>
                  )}
                </button>
              </div>
              <span className="sr-only" aria-live="polite">
                {copiedPhone ? "Nomor Humas tersalin." : ""}
              </span>

              <div className="mt-5">
                <a
                  href={humasWaHref}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="btn-nvidia-dark w-full px-5 py-3 text-sm"
                >
                  <span>Hubungi via WhatsApp</span>
                  <ExternalLink className="h-4 w-4" aria-hidden="true" />
                </a>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
