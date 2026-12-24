import type { Metadata } from "next";
import Link from "next/link";
import PageIntro from "@/components/ui/PageIntro";
import BrandLottie from "@/components/brand/BrandLottie";
import ToolMarquee from "@/components/home/ToolMarquee";
import NextPage from "@/components/home/NextPage";
import { TEAM } from "@/lib/team";
import { PROJECTS_BY_SLUG } from "@/lib/work";
import Rise from "@/components/ui/Rise";
import Road from "@/components/scenes/Road";
import Split from "@/components/scenes/Split";
import Tile from "@/components/work/Tile";
import Pic from "@/components/ui/Pic";

export const metadata: Metadata = {
  title: "Studio",
  description: "Greene Studios is a digital design studio. We design and build brands, websites and apps, from the first sketch to launch day.",
  alternates: { canonical: "/studio" },
};

const WAYS = [
  {
    title: "Find the real problem",
    body: "Before touching a screen, we work out what's actually wrong. A slow download can turn out to be a distribution problem, and that changes the whole product.",
  },
  {
    title: "Turn it into a system",
    body: "A messy idea becomes clear parts that can each be designed, built and changed on their own.",
  },
  {
    title: "Put it in people's hands",
    body: "Ship it, watch how people use it, and improve it. Design and code come from the same hands, so nothing gets lost between them.",
  },
];

/** The road to the studio, year by year. */
const JOURNEY = [
  { year: "2022", title: "Started with design", body: "Typography, layout and visual systems. Still how every product here is looked at." },
  { year: "2023", title: "Freelancing", body: "Real clients and real briefs, and learning to turn ideas into products people use." },
  { year: "2024", title: "Software", body: "Deeper into engineering, to build complete products, not just screens." },
  { year: "2025", title: "First startup", body: "MeshLearn: shipping, failing and improving in public." },
  { year: "2026", title: "Greene Studios", body: "AI, fintech and offline-first products, and a studio for founders who want design and code from one team." },
];

const RECOGNITION = [
  { award: "First place", event: "Build with Gemma", project: "Sentry", year: "2026" },
  { award: "Runner-up", event: "KWASU Tech Conference", project: "MeshLearn", year: "2026" },
];

/** Three projects to look at next. */
const PEEK = ["asaph", "comuta", "strike"].map((x) => PROJECTS_BY_SLUG[x]!);

/** Studio: who we are, the founder, how we work, a look at the work. */
export default function StudioPage() {
  const founder = TEAM[0];
  return (
    <>
      <PageIntro
        lottie="studio"
        label="Studio"
        title="Design and code, one team."
        lead="Greene Studios is a digital design studio. We design and build brands, websites and apps, from the first sketch to launch day."
      />

      <Split />

      <section className="mx-auto grid max-w-[1680px] items-center gap-12 px-5 py-24 sm:px-8 md:grid-cols-[5fr_6fr] md:gap-20">
        <div>{founder.image && <Pic src={founder.image} alt={founder.name} sizes="(min-width: 768px) 45vw, 100vw" className="block h-auto w-full rounded-[8px] bg-[var(--brand-surface-secondary)]" />}</div>
        <div>
          <p className="font-mono text-sm text-[var(--brand-text-secondary)]">{founder.role}</p>
          <h2 className="mt-3 text-display font-semibold leading-[0.98] tracking-[-0.045em]">{founder.name}</h2>
          <p className="mt-6 max-w-[46ch] text-base leading-relaxed">{founder.bio}</p>
          <Link href="/team" className="mt-8 inline-flex items-center gap-2 font-semibold underline-offset-4 hover:underline">
            Meet the team <span aria-hidden="true">→</span>
          </Link>
        </div>
      </section>

      <section className="mx-auto max-w-[1680px] px-5 py-24 sm:px-8">
        <p className="font-mono text-sm text-[var(--brand-text-secondary)]">Why Greene exists</p>
        <Rise className="mt-6 max-w-[22ch] text-display font-semibold leading-[1.02] tracking-[-0.04em]">
          To help ambitious internet products look and feel as good as they actually are.
        </Rise>
        <div className="mt-12 grid gap-8 text-base leading-relaxed text-[var(--brand-text-secondary)] md:grid-cols-2 md:gap-16">
          <p>
            Most founders build something genuinely interesting, then present it in a way that undersells it. We work with startups and founders in
            their first 18 months, when the brand is still taking shape and the design decisions will compound for years.
          </p>
          <p>
            And we don&apos;t hand over a design file and wish you luck. We build it, so good design has to work in production. Small and selective
            by choice: closer to an architect&apos;s practice than an agency.
          </p>
        </div>
        <Link href="/journal/building-greene-studios" className="mt-10 inline-flex items-center gap-2 font-semibold underline-offset-4 hover:underline">
          Read the full story <span aria-hidden="true">→</span>
        </Link>
      </section>

      <section className="mx-auto grid max-w-[1680px] items-center gap-12 px-5 py-24 sm:px-8 md:grid-cols-[6fr_5fr] md:gap-20">
        <div>
          <h2 className="text-display font-semibold leading-[0.98] tracking-[-0.045em]">How we work</h2>
          <ul className="m-0 mt-10 list-none p-0">
            {WAYS.map((w) => (
              <li key={w.title} className="border-t border-[var(--brand-border)] py-6">
                <h3 className="text-title font-semibold tracking-[-0.02em]">{w.title}</h3>
                <p className="mt-2 max-w-[48ch] text-[var(--brand-text-secondary)]">{w.body}</p>
              </li>
            ))}
          </ul>
        </div>
        <div className="pointer-events-none mx-auto w-full max-w-[420px]">
          <BrandLottie name="services" className="aspect-square w-full" />
        </div>
      </section>

      <Road title="The journey" steps={JOURNEY} />

      <section className="g-pad py-24 sm:py-36">
        <Rise className="text-display font-semibold leading-[0.98] tracking-[-0.045em]">Recognition</Rise>
        <ul className="m-0 mt-12 grid list-none gap-[var(--g-gap)] p-0 sm:grid-cols-2">
          {RECOGNITION.map((r) => (
            <li key={r.event} data-in="" className="grid gap-[clamp(40px,7vw,120px)] bg-[var(--brand-surface-secondary)] p-[clamp(24px,3vw,48px)]">
              <p className="text-display font-semibold leading-none tracking-[-0.05em]">{r.award}</p>
              <p>
                {r.event}
                <span className="mt-1 block text-sm text-[var(--brand-text-secondary)]">
                  {r.project} · {r.year}
                </span>
              </p>
            </li>
          ))}
        </ul>
      </section>

      <section className="g-pad pb-24 sm:pb-36">
        <div className="mb-12 flex flex-wrap items-end justify-between gap-6">
          <Rise className="text-display font-semibold leading-[0.98] tracking-[-0.045em]">The work</Rise>
          <div className="flex gap-8">
            <Link href="/work" className="g-link">
              Projects
            </Link>
            <Link href="/gallery" className="g-link">
              Everything
            </Link>
          </div>
        </div>
        <div className="g-wall">
          {PEEK.map((p) => (
            <Tile key={p.slug} p={p} span={4} heading="h3" />
          ))}
        </div>
      </section>

      <ToolMarquee />

      <NextPage />
    </>
  );
}
