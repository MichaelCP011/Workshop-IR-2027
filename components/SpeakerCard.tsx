import { Building2 } from "lucide-react";
import { SPEAKER_INFO } from "@/lib/constants";

export function SpeakerCard() {
  return (
    <section
      id="pemateri"
      className="border-b border-[#262626] bg-void text-[#f4f4f1]"
    >
      <div className="mx-auto max-w-[1280px] px-4 py-12 sm:px-6 sm:py-16 lg:py-24">
        <div className="grid grid-cols-1 items-center gap-8 lg:grid-cols-12 lg:gap-12">
          {/* Left Portrait Plate (4 cols — capped on mobile so it doesn't blow up full screen) */}
          <div className="mx-auto w-full max-w-[260px] sm:max-w-[300px] lg:col-span-4 lg:mx-0 lg:max-w-none">
            <div className="border border-[#363636] border-t-2 border-t-[#76b900] bg-[#121212]">
              <div className="relative aspect-square w-full overflow-hidden bg-[#181818]">
                <img
                  src={SPEAKER_INFO.photoPath}
                  alt={`Profil pemateri ${SPEAKER_INFO.name}, ${SPEAKER_INFO.role} ${SPEAKER_INFO.organization}`}
                  width={500}
                  height={500}
                  loading="lazy"
                  className="h-full w-full object-cover"
                />
              </div>
              <div className="border-t border-[#292929] px-4 py-3 sm:px-5 sm:py-3.5">
                <div className="flex items-center gap-2 text-xs text-[#a7a7a7]">
                  <Building2
                    className="h-3.5 w-3.5 shrink-0 text-[#76b900]"
                    aria-hidden="true"
                  />
                  <span translate="no">{SPEAKER_INFO.organization}</span>
                </div>
              </div>
            </div>
          </div>

          {/* Right Minimal Formal Bio (8 cols — NO Fokus Pembahasan) */}
          <div className="min-w-0 lg:col-span-8">
            <p className="border-l-2 border-[#76b900] pl-3 text-xs font-medium text-[#c7c7c2] sm:text-sm">
              Pemateri Workshop
            </p>
            <h2 className="mt-3 font-display text-[1.5rem] leading-[1.15] font-bold text-[#f4f4f1] sm:mt-4 sm:text-[2.1rem] lg:text-[2.75rem]">
              {SPEAKER_INFO.name}
            </h2>
            <p className="mt-2 font-mono text-xs text-[#bff230] sm:text-sm">
              {SPEAKER_INFO.role} —{" "}
              <span translate="no">{SPEAKER_INFO.organization}</span>
            </p>
            <p className="mt-4 max-w-[60ch] text-sm leading-relaxed text-[#b5b5af] sm:mt-5 sm:text-base">
              {SPEAKER_INFO.summary}
            </p>
          </div>
        </div>
      </div>
    </section>
  );
}
