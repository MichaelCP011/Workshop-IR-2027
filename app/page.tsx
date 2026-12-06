import { Navbar } from "@/components/Navbar";
import { Hero } from "@/components/Hero";
import { SentimentLabSection } from "@/components/SentimentLabSection";
import { TopicSection } from "@/components/TopicSection";
import { SpeakerCard } from "@/components/SpeakerCard";
import { RundownTimeline } from "@/components/RundownTimeline";
import { PricingCards } from "@/components/PricingCards";
import { FaqContactSection } from "@/components/FaqContactSection";
import { Footer } from "@/components/Footer";

export default function HomePage() {
  return (
    <div className="flex min-h-[100dvh] flex-col">
      <Navbar activePath="/" />
      <main id="konten-utama" className="flex-1">
        <Hero />
        <SentimentLabSection />
        <TopicSection />
        <SpeakerCard />
        <RundownTimeline />
        <PricingCards />
        <FaqContactSection />
      </main>
      <Footer />
    </div>
  );
}
