import Link from "next/link";
import Cover from "@/components/work/Cover";
import { kindOf, type Project } from "@/lib/work";

/**
 * The rhythm of the wall: spans of a 12-column grid. A wide cover beside a
 * portrait one come out exactly the same height, so nothing is ever cropped.
 */
export const PATTERN = [8, 4, 4, 8, 12, 4, 4, 4];

/** One project on the wall: its cover, its name and what it is. */
export default function Tile({ p, span, priority = false, heading: H = "h2" }: { p: Project; span: number; priority?: boolean; heading?: "h2" | "h3" }) {
  const narrow = span === 4;
  return (
    <Link href={`/work/${p.slug}`} className="g-tile" data-span={span}>
      <div className="g-pic" data-open="" style={{ "--c": p.bg } as React.CSSProperties}>
        <Cover
          p={p}
          tall={narrow}
          upto={1000}
          priority={priority}
          alt=""
          sizes={narrow ? "(max-width:600px) 100vw,(max-width:1000px) 50vw,33vw" : span === 8 ? "66vw" : "100vw"}
        />
      </div>
      <div className="g-cap">
        <H className="m-0 text-base font-semibold leading-snug">{p.name}</H>
        <p className="m-0 text-sm text-[var(--brand-text-secondary)]">{kindOf(p)}</p>
      </div>
    </Link>
  );
}

export function Wall({ projects, priority = 0, heading }: { projects: Project[]; priority?: number; heading?: "h2" | "h3" }) {
  const n = projects.length;
  // whatever the count, the last row comes out full
  const span = (i: number) => {
    if (n > 7) {
      const tail = n % 8;
      const start = n - tail;
      if (i < start || tail === 0 || tail === 2 || tail === 4 || tail === 5) return PATTERN[i % 8];
      if (tail === 1) return 12;
      if (tail === 3) return 4;
      return i - start < 5 ? PATTERN[i - start] : tail === 6 ? 12 : i - start === 5 ? 8 : 4;
    }
    const r = n % 3;
    if (r === 0 || i < n - r) return 4;
    return r === 1 ? 12 : i === n - 2 ? 8 : 4;
  };
  return (
    <div className="g-wall">
      {projects.map((p, i) => (
        <Tile key={p.slug} p={p} span={span(i)} priority={i < priority} heading={heading} />
      ))}
    </div>
  );
}
