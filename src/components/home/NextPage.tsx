import BrandLottie from "@/components/brand/BrandLottie";
import RunTrack from "@/components/scenes/RunTrack";
import Rise from "@/components/ui/Rise";
import { PlateLink } from "@/components/ui/Tag";

/** The next step, full bleed: one animation, one line, one button, and the runner crossing a field of clovers as you scroll by. */
export default function NextPage() {
  return (
    <section className="lottie-on-dark relative isolate overflow-hidden bg-[#111] text-[#fafaf7] [--logo:#5fbf8a]">
      <div className="mx-auto flex max-w-[1680px] flex-col px-5 pb-10 pt-20 sm:px-8 sm:pt-28">
        <div className="m-auto flex flex-col items-center text-center">
          <div className="pointer-events-none w-[min(420px,80vw)] [--brand-bg:#111] [--brand-text:#fafaf7]">
            <BrandLottie name="next" className="aspect-square w-full" />
          </div>
          <Rise className="g-giant mt-4 max-w-[11ch]">Got something to build?</Rise>
          <p className="mt-5 text-base text-white/70">Tell us about it. Two minutes.</p>
          <div className="mt-10">
            <PlateLink href="/contact">Start a project</PlateLink>
          </div>
        </div>
      </div>
      <RunTrack />
    </section>
  );
}
