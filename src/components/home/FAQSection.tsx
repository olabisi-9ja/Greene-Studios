"use client";

import { useState } from "react";
import { FAQS } from "@/lib/data";
import { cn } from "@/lib/utils";
import BrandLottie from "@/components/brand/BrandLottie";
import Rise from "@/components/ui/Rise";

/** Questions: one open at a time, big type, plain answers. */
export default function FAQSection() {
  const [open, setOpen] = useState<number | null>(0);

  return (
    <section className="g-pad bg-[var(--brand-surface-secondary)] py-24 sm:py-36">
      <div className="grid items-start gap-12 lg:grid-cols-[1fr_1.6fr] lg:gap-[clamp(32px,5vw,96px)]">
        <div className="flex items-end justify-between gap-6 lg:sticky lg:top-28 lg:flex-col lg:items-start">
          <Rise className="max-w-[10ch] text-display font-semibold leading-[0.98] tracking-[-0.045em]">Asked before every project.</Rise>
          <div className="pointer-events-none w-[min(200px,34vw)] shrink-0 lg:w-[min(300px,24vw)]">
            <BrandLottie name="questions" className="aspect-square w-full" />
          </div>
        </div>
        <div className="border-t border-[var(--brand-border)]">
          {FAQS.map((faq, i) => {
            const isOpen = open === i;
            return (
              <div key={faq.question} className="border-b border-[var(--brand-border)]">
                <h3 className="m-0">
                  <button
                    type="button"
                    onClick={() => setOpen(isOpen ? null : i)}
                    className="flex w-full cursor-pointer items-center justify-between gap-6 py-6 text-left"
                    aria-expanded={isOpen}
                    aria-controls={`faq-${i}`}
                  >
                    <span className="text-title font-semibold tracking-[-0.03em]">{faq.question}</span>
                    <svg
                      viewBox="0 0 22 22"
                      aria-hidden="true"
                      className={cn("size-[22px] shrink-0 text-[var(--logo)] transition-transform duration-500 ease-[cubic-bezier(0.19,1,0.22,1)]", isOpen && "rotate-[135deg]")}
                    >
                      <path d="M11 0V22M0 11H22" stroke="currentColor" strokeWidth="3" />
                    </svg>
                  </button>
                </h3>
                <div
                  id={`faq-${i}`}
                  className={cn(
                    "grid transition-[grid-template-rows,visibility] duration-500 ease-[cubic-bezier(0.16,1,0.3,1)]",
                    isOpen ? "visible grid-rows-[1fr]" : "invisible grid-rows-[0fr]",
                  )}
                >
                  <div className="overflow-hidden">
                    <p className="max-w-[62ch] pb-7 text-base leading-relaxed text-[var(--brand-text-secondary)]">{faq.answer}</p>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}
