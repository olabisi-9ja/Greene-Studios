import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import Cover from "@/components/work/Cover";
import Reel from "@/components/scenes/Reel";
import Pic, { ratioOf } from "@/components/ui/Pic";
import Rise from "@/components/ui/Rise";
import { inkOf, kindOf, PROJECTS, PROJECTS_BY_SLUG, type Project } from "@/lib/work";

const SITE = process.env.NEXT_PUBLIC_SITE_URL || "https://greene-studios.vercel.app";

type Props = { params: Promise<{ slug: string }> };

export async function generateStaticParams() {
  return PROJECTS.map((p) => ({ slug: p.slug }));
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  const p = PROJECTS_BY_SLUG[slug];
  if (!p) return { title: "Not found" };
  return { title: p.name, description: `${p.name}: ${p.line} ${kindOf(p)}, by Greene Studios.`, alternates: { canonical: `/work/${slug}` }, openGraph: { images: [p.wide] } };
}

/**
 * Pictures set in rows: each takes a share of the width to match its shape,
 * so a row comes out one height and nothing is cropped. `limit` is how wide a
 * row gets (the sum of width over height) before the next one starts.
 */
function rowsOf(pics: string[], limit: number): string[][] {
  const rows: string[][] = [];
  let row: string[] = [];
  let sum = 0;
  const wide = (r: string[]) => r.reduce((s, x) => s + (ratioOf(x) ?? 1), 0);
  for (const src of pics) {
    row.push(src);
    sum = wide(row);
    if (sum >= limit) {
      rows.push(row);
      row = [];
      sum = 0;
    }
  }
  // a thin leftover joins the row above rather than standing alone
  if (row.length) {
    if (sum < limit * 0.55 && rows.length) rows[rows.length - 1].push(...row);
    else rows.push(row);
  }
  return rows;
}

function Rows({ p, limit, className }: { p: Project; limit: number; className: string }) {
  return (
    <div className={`g-rows ${className}`}>
      {rowsOf(p.pics, limit).map((row) => {
        const total = row.reduce((s, x) => s + (ratioOf(x) ?? 1), 0);
        return (
          <div key={row[0]}>
            {row.map((src) => {
              const a = ratioOf(src) ?? 1;
              return (
                <div key={src} className="g-pic" data-open="" style={{ "--a": a.toFixed(3) } as React.CSSProperties}>
                  <Pic src={src} alt={`${p.name}, ${p.kind}`} sizes={`${Math.round((a / Math.max(total, limit * 0.6)) * 100)}vw`} className="block h-auto w-full" />
                </div>
              );
            })}
            {/* one tall picture on its own isn't blown up to the full width */}
            {total < limit * 0.6 && <div className="g-space" style={{ "--a": (limit - total).toFixed(2) } as React.CSSProperties} />}
          </div>
        );
      })}
    </div>
  );
}

const colours = (p: Project) => ({ "--pc": p.bg, "--pt": inkOf(p), "--fit": `${(158 / Math.max(p.name.length, 5)).toFixed(1)}vw` }) as React.CSSProperties;

/**
 * A project: its name as large as the screen takes, on its own colour, with
 * the cover rising out of it; what it is and what we made; the pictures in
 * rows; the site's screens travelling past; then the next project.
 */
export default async function ProjectPage({ params }: Props) {
  const { slug } = await params;
  const p = PROJECTS_BY_SLUG[slug];
  if (!p) notFound();
  const next = PROJECTS[(PROJECTS.indexOf(p) + 1) % PROJECTS.length];

  return (
    <article>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: JSON.stringify([
            {
              "@context": "https://schema.org",
              "@type": "BreadcrumbList",
              itemListElement: [
                { "@type": "ListItem", position: 1, name: "Work", item: `${SITE}/work` },
                { "@type": "ListItem", position: 2, name: p.name, item: `${SITE}/work/${p.slug}` },
              ],
            },
            {
              "@context": "https://schema.org",
              "@type": "CreativeWork",
              name: p.name,
              description: p.about,
              image: `${SITE}${p.wide}`,
              url: `${SITE}/work/${p.slug}`,
              creator: { "@type": "Organization", name: "Greene Studios", url: SITE },
            },
          ]),
        }}
      />

      <header className="g-case g-case-top" style={colours(p)}>
        <Rise as="h1" now className="g-name">
          {p.name}
        </Rise>
        <div className="g-pad flex flex-wrap justify-between gap-x-10 gap-y-3 pt-[clamp(20px,2.6vw,40px)] font-semibold">
          <p className="max-w-[24ch] text-title leading-[1.2] tracking-[-0.03em]">{p.line}</p>
          <p>{kindOf(p)}</p>
        </div>
        <Cover p={p} sizes="100vw" priority />
      </header>

      <section className="g-pad grid gap-[clamp(40px,6vw,120px)] py-24 sm:py-36 lg:grid-cols-[1.7fr_1fr]">
        <p data-in="" className="text-[clamp(1.5rem,2.9vw,2.75rem)] font-semibold leading-[1.22] tracking-[-0.035em]">
          {p.about}
          {p.concept && " This is a concept, not a live client project."}
        </p>
        <div data-in="">
          <h2 className="sr-only">What we made</h2>
          <ul className="m-0 list-none p-0">
            {p.made.map((m) => (
              <li key={m} className="border-t border-[var(--brand-border)] py-3 font-semibold">
                {m}
              </li>
            ))}
          </ul>
          {p.url && (
            <a href={p.url} target="_blank" rel="noopener noreferrer" className="g-link mt-7">
              Visit the site
            </a>
          )}
        </div>
      </section>

      {p.pics.length > 0 && (
        <section className="g-pad" aria-label={`${p.name}, pictures`}>
          <Rows p={p} limit={2.3} className="g-rows-wide" />
          <Rows p={p} limit={0.95} className="g-rows-phone" />
        </section>
      )}

      {p.screens.length > 1 && <Reel images={p.screens} name={p.name} />}

      <Link href={`/work/${next.slug}`} className="g-case g-next mt-[clamp(80px,11vw,176px)]" style={colours(next)}>
        <p className="g-pad font-semibold">Next</p>
        <h2 className="g-name">{next.name}</h2>
        <Cover p={next} sizes="100vw" alt="" />
      </Link>
    </article>
  );
}
