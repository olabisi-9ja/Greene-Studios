import Facts from "@/components/scenes/Facts";
import BrandLottie from "@/components/brand/BrandLottie";
import Rise from "@/components/ui/Rise";
import { PlateLink } from "@/components/ui/Tag";

/** Who we are, in one sentence. */
export function Statement() {
  return (
    <section className="g-pad grid items-center gap-10 py-28 sm:py-44 lg:grid-cols-2">
      {/* wide screens only: on a phone the sentence fills the width by itself */}
      <div className="pointer-events-none hidden lg:block" aria-hidden="true">
        <BrandLottie name="studio" className="mx-auto aspect-square w-[min(620px,88%)]" />
      </div>
      <div>
        <p data-in="" className="max-w-[26ch] text-[clamp(1.5rem,2.9vw,2.75rem)] font-semibold leading-[1.22] tracking-[-0.035em]">
          Greene Studios designs and builds brands, print, websites and apps. One team from the first sketch to launch day, so nothing gets lost between design and code.
        </p>
        <div data-in="" className="mt-10">
          <PlateLink href="/studio">More about the studio</PlateLink>
        </div>
      </div>
    </section>
  );
}

/** The plain facts of working with us, in very large figures. */
export function Numbers() {
  return (
    <section className="g-pad py-24 sm:py-36">
      <div className="mb-12 flex flex-wrap items-end justify-between gap-x-10 gap-y-6 sm:mb-16">
        <Rise className="max-w-[12ch] text-display font-semibold leading-[0.98] tracking-[-0.045em]">Working with us, in numbers.</Rise>
        <div className="pointer-events-none w-[min(320px,60vw)]" aria-hidden="true">
          <BrandLottie name="hero-brands" className="aspect-[4/3] w-full" />
        </div>
      </div>
      <Facts />
      <div className="mt-12 flex flex-wrap gap-3">
        <PlateLink href="/pricing">See pricing</PlateLink>
        <PlateLink href="/start">Find your starting point</PlateLink>
      </div>
    </section>
  );
}
