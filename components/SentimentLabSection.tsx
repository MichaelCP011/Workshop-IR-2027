import { HeroSentimentLab } from "./HeroSentimentLab";

export function SentimentLabSection() {
  return (
    <section
      id="simulator"
      className="border-b border-navy-3 bg-void text-mint"
    >
      <div className="mx-auto max-w-[1280px] px-4 py-10 sm:px-6 sm:py-14 lg:py-16">
        <div data-reveal className="mx-auto max-w-[860px]">
          <HeroSentimentLab />
        </div>
      </div>
    </section>
  );
}
