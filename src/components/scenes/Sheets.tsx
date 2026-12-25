"use client";

import Link from "next/link";
import { useRef } from "react";
import Prints from "@/components/scenes/Prints";
import Cover from "@/components/work/Cover";
import { SERVICE_GROUPS } from "@/lib/offer";
import { PROJECTS_BY_SLUG } from "@/lib/work";
import { clamp, useScene } from "@/lib/scene";

/** Each service group: the sheet's colours, and the project that shows it (print shows its own designs). */
const LOOK: Record<string, { work?: string; bg: string; ink: string }> = {
  brand: { work: "asaph", bg: "#ffd23f", ink: "#0a0a0a" },
  print: { bg: "#cfe3d4", ink: "#0b3324" },
  web: { work: "emilyville", bg: "#a8604d", ink: "#fafaf7" },
  product: { work: "comuta", bg: "#0a0a0a", ink: "#fafaf7" },
  ongoing: { work: "strike", bg: "#fafaf7", ink: "#141414" },
};

/**
 * What we do, as full-screen sheets that slide over one another. Each
 * one stays put while the next arrives, tipping back a little as it's covered.
 * A sheet taller than the screen sticks by its bottom edge, so all of it is read.
 */
export default function Sheets() {
  const root = useRef<HTMLElement>(null);

  useScene(root, (el) => {
    const sheets = [...el.querySelectorAll<HTMLElement>("[data-sheet]")];
    const size = () => sheets.forEach((s) => s.style.setProperty("--stick", `${Math.min(0, window.innerHeight - s.offsetHeight)}px`));
    size();
    return {
      size,
      tick: () =>
        sheets.forEach((s, i) => {
          const next = sheets[i + 1];
          if (!next) return;
          const q = clamp(1 - next.getBoundingClientRect().top / window.innerHeight);
          s.style.transform = q > 0 && q < 1 ? `scale(${1 - q * 0.07}) rotate(${q * (i % 2 ? 1 : -1) * 1.2}deg)` : "";
        }),
      kill: () => sheets.forEach((s) => (s.style.transform = "")),
    };
  });

  return (
    <section ref={root} className="g-sheets" aria-label="What we do">
      {SERVICE_GROUPS.map((g) => {
        const { work, bg, ink } = LOOK[g.id];
        const p = work ? PROJECTS_BY_SLUG[work] : undefined;
        return (
          <article key={g.id} data-sheet="" className="g-sheet" style={{ "--c": bg, "--k": ink } as React.CSSProperties}>
            <div className="g-sheet-text">
              <h3>{g.title}</h3>
              <ul>
                {g.items.map((x) => (
                  <li key={x}>{x}</li>
                ))}
              </ul>
            </div>
            {p ? (
              <Link href={`/work/${p.slug}`} aria-label={`${p.name}, from our work`} className="g-pic block">
                <Cover p={p} upto={900} sizes="55vw" alt="" />
              </Link>
            ) : (
              <Prints />
            )}
          </article>
        );
      })}
    </section>
  );
}
