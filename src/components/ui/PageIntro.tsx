import type { ReactNode } from "react";
import BrandLottie from "@/components/brand/BrandLottie";
import Rise from "@/components/ui/Rise";

/**
 * The opening of an inner page, centred like the home hero: an animation,
 * a small label, the title and one line under it.
 */
export default function PageIntro({
  lottie,
  label,
  title,
  lead,
  shape = "aspect-square",
}: {
  /** a /public/lottie animation */
  lottie?: string;
  label: string;
  title: string;
  lead?: ReactNode;
  /** the animation's box, when it isn't square */
  shape?: string;
}) {
  return (
    <header className="mx-auto flex max-w-[1680px] flex-col items-center px-5 pb-16 pt-32 text-center sm:px-8 sm:pt-40">
      {lottie && (
        <div className="pointer-events-none mb-6 w-[min(320px,70vw)]">
          <BrandLottie name={lottie} className={`mx-auto w-full ${shape}`} />
        </div>
      )}
      <p className="font-mono text-sm text-[var(--brand-text-secondary)]">{label}</p>
      <Rise as="h1" now className="g-giant mt-4 max-w-[14ch]">{title}</Rise>
      {lead && <p className="mt-6 max-w-[52ch] text-base text-[var(--brand-text-secondary)]">{lead}</p>}
    </header>
  );
}
