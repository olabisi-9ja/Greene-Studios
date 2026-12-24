import Hero from "@/components/home/Hero";
import Ring from "@/components/scenes/Ring";
import Pocket from "@/components/scenes/Pocket";
import Sheets from "@/components/scenes/Sheets";
import { Numbers, Statement } from "@/components/home/About";
import ToolMarquee from "@/components/home/ToolMarquee";
import FAQSection from "@/components/home/FAQSection";
import NextPage from "@/components/home/NextPage";
import { preload } from "react-dom";
import { FAQS } from "@/lib/data";
import { HERO_FIRST } from "@/lib/hero-words";

/**
 * Homepage. The hero's animations open into the ring of projects, which
 * unrolls into a row; then the tools, the sketch that ends up in a pocket, who
 * we are, what we do as four sheets, the numbers, questions, and the next
 * step. The footer carries the globe.
 */
export default function HomePage() {
  // the hero's first animations download alongside the page, so they're ready the
  // moment it draws (same credentials mode as BrandLottie's fetch)
  for (const name of HERO_FIRST) {
    preload(`/lottie/${name}.json`, { as: "fetch", crossOrigin: "anonymous" });
  }
  return (
    <>
      {/* the two share the screen for the first scroll, one opening out of the other */}
      <div className="relative">
        <Hero />
        <Ring />
      </div>
      <ToolMarquee />
      <Pocket />
      <Statement />
      <Sheets />
      <Numbers />
      <FAQSection />
      <NextPage />

      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: JSON.stringify({
            "@context": "https://schema.org",
            "@type": "FAQPage",
            mainEntity: FAQS.map((f) => ({
              "@type": "Question",
              name: f.question,
              acceptedAnswer: { "@type": "Answer", text: f.answer },
            })),
          }),
        }}
      />
    </>
  );
}
