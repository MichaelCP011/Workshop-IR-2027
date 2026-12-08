"use client";

import { useState } from "react";
import { Check, Copy, ExternalLink, MessageSquare, Minus, Plus } from "lucide-react";
import { EVENT_INFO, FAQ_ITEMS, buildWhatsappUrl } from "@/lib/constants";

export function FaqContactSection() {
  const [openId, setOpenId] = useState<string>(FAQ_ITEMS[0].id);
  const [copiedId, setCopiedId] = useState<string | null>(null);

  const handleCopyPhone = async (contactId: string, phoneDisplay: string) => {
    try {
      await navigator.clipboard.writeText(phoneDisplay.replace(/-/g, ""));
      setCopiedId(contactId);
      window.setTimeout(() => setCopiedId(null), 2400);
    } catch {
      setCopiedId(null);
    }
  };

  const humasContacts = EVENT_INFO.humas.contacts.map((contact) => ({
    ...contact,
    waHref: buildWhatsappUrl(
      `Halo ${contact.name}, saya ingin bertanya mengenai ${EVENT_INFO.name}.`,
      contact.whatsappNumber
    ),
  }));

  return (
    <section
      id="faq"
      className="border-b border-mint-soft bg-paper text-ink"
    >
      <div className="mx-auto max-w-[1280px] px-4 py-12 sm:px-6 sm:py-16 lg:py-24">
        <div className="grid grid-cols-1 items-start gap-8 lg:grid-cols-12 lg:gap-12">
          {/* Left: Concise FAQ Accordion (7 cols) */}
          <div data-reveal className="min-w-0 lg:col-span-7">
            <h2 className="font-sans text-[2rem] leading-[1.1] font-bold tracking-[-0.02em] text-ink sm:text-[2.75rem] lg:text-[3.5rem]">
              FAQ
            </h2>

            <div className="mt-5 divide-y divide-mint-soft border-y border-mint-soft sm:mt-7">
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
                        className="flex w-full items-center justify-between gap-3 py-4 text-left transition-colors duration-200 hover:text-neon-ink"
                      >
                        <span className="font-sans text-sm font-bold text-ink sm:text-base">
                          {item.question}
                        </span>
                        <span
                          aria-hidden="true"
                          className={`flex h-7 w-7 shrink-0 items-center justify-center rounded-[2px] border transition-colors duration-200 ${
                            expanded
                              ? "border-neon bg-ink text-neon-soft"
                              : "border-mint-soft bg-transparent text-ink"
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
          <div data-reveal className="min-w-0 lg:col-span-5 lg:pt-2">
            <div className="overflow-hidden rounded-[22px] border border-navy-3 border-t-2 border-t-neon bg-ink p-5 text-mint sm:p-7">
              <div className="flex items-center gap-2 text-xs font-medium text-neon-soft">
                <MessageSquare className="h-4 w-4 shrink-0" aria-hidden="true" />
                <span>Narahubung (Humas)</span>
              </div>

              <h3 className="mt-3 font-sans text-xl font-bold text-mint sm:text-2xl">
                {humasContacts.map((contact) => contact.name).join(" & ")}
              </h3>
              <p className="mt-1 text-sm text-muted">
                {EVENT_INFO.humas.role}
              </p>

              <div className="mt-5 space-y-5 sm:mt-6">
                {humasContacts.map((contact) => (
                  <div key={contact.id}>
                    <div className="flex items-center justify-between gap-2 border border-navy-3 bg-navy-2 px-3.5 py-3 sm:px-4">
                      <div className="min-w-0">
                        <div className="text-xs text-muted">WhatsApp · {contact.name}</div>
                        <div className="mt-0.5 truncate font-sans text-sm font-semibold text-mint tabular-nums sm:text-base">
                          {contact.phoneDisplay}
                        </div>
                      </div>
                      <button
                        type="button"
                        onClick={() => handleCopyPhone(contact.id, contact.phoneDisplay)}
                        className="inline-flex items-center gap-1.5 rounded-[2px] border border-border-dark bg-navy-1 px-3 py-1.5 font-sans text-xs text-mint transition-colors duration-200 hover:border-neon"
                      >
                        {copiedId === contact.id ? (
                          <>
                            <Check className="h-3.5 w-3.5 text-neon-soft" aria-hidden="true" />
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
                    <a
                      href={contact.waHref}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="btn-primary mt-2.5 w-full px-5 py-3 text-sm"
                    >
                      <span>Hubungi {contact.name} via WhatsApp</span>
                      <ExternalLink className="h-4 w-4" aria-hidden="true" />
                    </a>
                  </div>
                ))}
              </div>
              <span className="sr-only" aria-live="polite">
                {copiedId ? "Nomor Humas tersalin." : ""}
              </span>

              <a
                href={`mailto:${EVENT_INFO.humas.email}`}
                className="mt-5 block text-sm text-mint-soft transition-colors duration-200 hover:text-neon-soft"
              >
                {EVENT_INFO.humas.email}
              </a>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
