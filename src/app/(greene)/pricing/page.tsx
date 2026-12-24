import type { Metadata } from "next";
import Till from "@/components/services/Till";
import PageIntro from "@/components/ui/PageIntro";
import Price from "@/components/ui/Price";
import Rise from "@/components/ui/Rise";
import NextPage from "@/components/home/NextPage";
import { ADD_ONS } from "@/lib/offer";
import { FAQS } from "@/lib/data";

export const metadata: Metadata = {
  title: "Pricing",
  description:
    "Four ways to work with Greene Studios: brand identity, website, product build and monthly retainer, with price ranges and timelines.",
  alternates: { canonical: "/pricing" },
};

/** Pricing: the four packages as a till that prints a receipt, the smaller jobs, and the usual questions. */
export default function PricingPage() {
  return (
    <>
      <PageIntro
        lottie="pricing"
        label="Pricing"
        title="Choose how we work together."
        lead="Every project is quoted after a short call. Prices are converted from USD at today's rate; change the currency at the bottom of the page."
      />

      <section className="g-pad" aria-label="Packages">
        <Till />
        <p className="mt-14 text-sm text-[var(--brand-text-secondary)]">
          Every project is quoted after a short call. Two rounds of revisions included. You own all the files.
        </p>
      </section>

      <section className="g-pad py-24 sm:py-36">
        <Rise className="mb-12 text-display font-semibold leading-[0.98] tracking-[-0.045em]">Just need one thing?</Rise>
        <ul className="g-jobs">
          {ADD_ONS.map((a) => (
            <li key={a.name}>
              <span>{a.name}</span>
              <span>
                <Price usd={a.usd} from />
              </span>
            </li>
          ))}
        </ul>
      </section>

      <section className="g-pad bg-[var(--brand-surface-secondary)] py-24 sm:py-36" aria-labelledby="pricing-faq">
        <div className="grid items-start gap-12 lg:grid-cols-[1fr_1.6fr]">
          <Rise id="pricing-faq" className="text-display font-semibold leading-[0.98] tracking-[-0.045em]">
            Questions
          </Rise>
          <div className="border-t border-[var(--brand-border)]">
            {FAQS.slice(0, 5).map((faq) => (
              <details key={faq.question} className="group border-b border-[var(--brand-border)] py-5">
                <summary className="flex cursor-pointer list-none items-center justify-between gap-6 text-base font-semibold [&::-webkit-details-marker]:hidden">
                  {faq.question}
                  <span className="font-mono text-title text-[var(--brand-text-secondary)] transition-transform group-open:rotate-45" aria-hidden="true">
                    +
                  </span>
                </summary>
                <p className="mt-3 max-w-2xl leading-relaxed text-[var(--brand-text-secondary)]">{faq.answer}</p>
              </details>
            ))}
          </div>
        </div>
      </section>

      <NextPage />
    </>
  );
}
