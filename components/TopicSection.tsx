import { Award, BookOpen, Code2, Gift } from "lucide-react";
import { PARTICIPANT_BENEFITS } from "@/lib/constants";

const BENEFIT_ICONS = [Code2, BookOpen, Award, Gift] as const;

export function TopicSection() {
  return (
    <section
      id="fasilitas"
      className="border-b border-mint-soft bg-paper text-ink"
    >
      <div className="mx-auto max-w-[1280px] px-4 py-12 sm:px-6 sm:py-16 lg:py-24">
        <div data-reveal className="mb-7 flex flex-col justify-between gap-2 sm:mb-9 sm:flex-row sm:items-end">
          <h2 className="font-display text-[1.4rem] leading-[1.16] font-bold text-ink sm:text-[1.95rem] lg:text-[2.5rem]">
            Fasilitas &amp; Benefit yang Diterima Setiap Peserta
          </h2>
          <p className="text-xs text-ink-muted sm:text-sm">
            Berlaku untuk seluruh paket pendaftaran.
          </p>
        </div>

        {/* 2x2 Architectural Ledger (Not 3 equal-width cards) */}
        <div className="grid grid-cols-1 gap-px overflow-hidden rounded-[22px] border border-mint-soft bg-mint-soft md:grid-cols-2">
          {PARTICIPANT_BENEFITS.map((benefit, idx) => {
            const Icon = BENEFIT_ICONS[idx];
            return (
              <div
                key={benefit.title}
                data-reveal
                className="flex min-w-0 items-start gap-3.5 bg-paper p-5 sm:gap-4 sm:p-7"
              >
                <div className="mt-0.5 flex h-9 w-9 shrink-0 items-center justify-center rounded-[2px] border border-ink bg-ink text-neon-soft">
                  <Icon className="h-4 w-4" aria-hidden="true" />
                </div>
                <div className="min-w-0">
                  <h3 className="font-sans text-base font-bold text-ink sm:text-lg">
                    {benefit.title}
                  </h3>
                  <p className="mt-1.5 text-sm leading-relaxed text-ink-muted">
                    {benefit.detail}
                  </p>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}
