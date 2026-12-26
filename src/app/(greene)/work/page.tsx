import type { Metadata } from "next";
import Link from "next/link";
import PageIntro from "@/components/ui/PageIntro";
import Rise from "@/components/ui/Rise";
import WorkBrowser from "@/components/work/WorkBrowser";
import NextPage from "@/components/home/NextPage";
import { PROJECTS } from "@/lib/work";
import { SHIPPED } from "@/lib/shipped";

export const metadata: Metadata = {
  title: "Work",
  description: `${PROJECTS.length} projects by Greene Studios: brands, websites and apps, and the sites we have running live.`,
  alternates: { canonical: "/work" },
};

/** Work: every project on a wall of covers (or as a list), then the sites running live. */
export default function WorkPage() {
  // sites already on the wall link from their own project page
  const live = SHIPPED.filter((s) => !PROJECTS.some((p) => p.url && new URL(p.url).host === new URL(s.url).host));
  return (
    <>
      <PageIntro
        lottie="work"
        shape="aspect-[2/3] !w-[min(230px,50vw)]"
        label={`${PROJECTS.length} projects`}
        title="Work"
        lead="Brands, websites and apps. The ones marked concept are ideas and proposals, not live client projects."
      />

      <WorkBrowser />

      <section className="g-pad py-24 sm:py-36">
        <Rise className="text-display font-semibold leading-none tracking-[-0.045em]">More live sites</Rise>
        <ul className="m-0 mt-10 list-none border-t border-[var(--brand-border)] p-0">
          {live.map((p) => (
            <li key={p.slug}>
              <a
                href={p.url}
                target="_blank"
                rel="noopener noreferrer"
                className="grid grid-cols-[1fr_auto] gap-x-8 gap-y-1 border-b border-[var(--brand-border)] py-5 transition-colors hover:text-[var(--logo)] sm:grid-cols-[1fr_1.4fr_auto] sm:items-baseline"
              >
                <span className="text-title font-semibold tracking-[-0.02em]">{p.name}</span>
                <span className="col-span-2 text-[var(--brand-text-secondary)] max-sm:row-start-2 sm:col-span-1">{p.summary}</span>
                <span aria-hidden="true">↗</span>
              </a>
            </li>
          ))}
        </ul>
        <Link href="/gallery" className="group g-giant mt-24 flex items-end justify-between gap-6 hover:text-[var(--logo)]">
          See everything
          <span aria-hidden="true" className="transition-transform duration-500 ease-[cubic-bezier(0.19,1,0.22,1)] group-hover:translate-x-3">
            →
          </span>
        </Link>
      </section>

      <NextPage />
    </>
  );
}
