import { Building2 } from "lucide-react";
import { SPEAKER_INFO } from "@/lib/constants";

export function SpeakerCard() {
  return (
    <section
      id="pemateri"
      className="relative overflow-hidden border-b border-navy-3 bg-void text-mint"
    >
      <div
        aria-hidden="true"
        data-parallax="-8"
        className="curtain curtain-rtl absolute inset-y-0 right-0 w-[min(20vw,240px)] opacity-45"
      />
      <div className="relative mx-auto max-w-[1280px] px-4 py-12 sm:px-6 sm:py-16 lg:py-24">
        <div className="grid grid-cols-1 items-center gap-8 lg:grid-cols-12 lg:gap-12">
          {/* Left Portrait Plate (4 cols — capped on mobile so it doesn't blow up full screen) */}
          <div data-reveal className="mx-auto w-full max-w-[260px] sm:max-w-[300px] lg:col-span-4 lg:mx-0 lg:max-w-none">
            <div className="glass glass-strong overflow-hidden">
              <div className="relative aspect-square w-full overflow-hidden bg-[radial-gradient(circle_at_50%_40%,var(--color-teal)_0%,transparent_75%)]">
                <img
                  src={SPEAKER_INFO.photoPath}
                  alt={`Profil pemateri ${SPEAKER_INFO.name}, ${SPEAKER_INFO.role} ${SPEAKER_INFO.organization}`}
                  width={500}
                  height={500}
                  loading="lazy"
                  className="h-full w-full object-cover object-top"
                />
              </div>
              <div className="border-t border-navy-3 px-4 py-3 sm:px-5 sm:py-3.5">
                <div className="flex items-center gap-2 text-xs text-muted">
                  <Building2
                    className="h-3.5 w-3.5 shrink-0 text-neon"
                    aria-hidden="true"
                  />
                  <span translate="no">{SPEAKER_INFO.organization}</span>
                </div>
              </div>
            </div>
          </div>

          {/* Right Minimal Formal Bio (8 cols — NO Fokus Pembahasan) */}
          <div data-reveal className="min-w-0 lg:col-span-8">
            <p className="border-l-2 border-neon pl-3 text-xs font-medium text-mint-soft sm:text-sm">
              Pemateri Workshop
            </p>
            <h2 className="mt-3 font-signature text-[2.2rem] leading-[1.2] font-normal text-white sm:mt-4 sm:text-[3rem] lg:text-[3.75rem]">
              {SPEAKER_INFO.name}
            </h2>
            <p className="mt-2 font-mono text-xs text-neon-soft sm:text-sm">
              {SPEAKER_INFO.role} —{" "}
              <span translate="no">{SPEAKER_INFO.organization}</span>
            </p>
            <p className="mt-4 max-w-[60ch] text-sm leading-relaxed text-mint-soft sm:mt-5 sm:text-base">
              {SPEAKER_INFO.summary}
            </p>
          </div>
        </div>
      </div>
    </section>
  );
}
