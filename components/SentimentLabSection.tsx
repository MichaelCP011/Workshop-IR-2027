import { AboutWorkshop } from "./AboutWorkshop";
import { HeroSentimentLab } from "./HeroSentimentLab";

export function SentimentLabSection() {
  return (
    <section
      id="tentang"
      className="border-b border-navy-3 bg-void text-mint"
    >
      <div className="mx-auto max-w-[1280px] px-4 py-12 sm:px-6 sm:py-16 lg:py-20">
        {/* Mobile: Tentang dulu, baru simulasi. Desktop: Tentang di kiri, simulasi di kanan. */}
        <div className="grid grid-cols-1 items-start gap-10 lg:grid-cols-12 lg:gap-12">
          <div className="lg:col-span-5">
            <AboutWorkshop />
          </div>
          <div id="simulator" data-reveal className="min-w-0 scroll-mt-24 lg:sticky lg:top-24 lg:col-span-7">
            <HeroSentimentLab />
          </div>
        </div>
      </div>
    </section>
  );
}
