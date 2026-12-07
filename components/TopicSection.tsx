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
          <h2 className="font-sans text-[2rem] leading-[1.1] font-bold tracking-[-0.02em] text-ink sm:text-[2.75rem] lg:text-[3.5rem]">
            Fasilitas &amp; Benefit yang Diterima Setiap Peserta
          </h2>
          <p className="shrink-0 whitespace-nowrap text-xs text-ink-muted sm:text-sm">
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
                className="flex min-w-0 items-center gap-4 bg-paper p-5 sm:gap-5 sm:p-8"
              >
                <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-[12px] bg-ink text-neon-soft sm:h-14 sm:w-14 sm:rounded-[14px]">
                  <Icon className="h-5 w-5 sm:h-6 sm:w-6" aria-hidden="true" />
                </div>
                <div className="min-w-0">
                  <h3 className="font-sans text-base leading-snug font-bold text-ink sm:text-lg">
                    {benefit.title}
                  </h3>
                  <p className="mt-1 text-sm leading-relaxed text-ink-muted">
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
