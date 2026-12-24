"use client";

import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { Wall } from "@/components/work/Tile";
import Pic from "@/components/ui/Pic";
import { addTick, clamp } from "@/lib/scene";
import { useMotionOff } from "@/lib/motion-pref";
import { kindOf, PROJECTS, type Project } from "@/lib/work";

const FILTERS: { name: string; test: (p: Project) => boolean }[] = [
  { name: "All", test: () => true },
  { name: "Websites", test: (p) => /website|web app/i.test(p.kind) },
  { name: "Brands", test: (p) => /brand/i.test(p.kind) },
  { name: "Apps", test: (p) => /app\b|extension/i.test(p.kind) },
  { name: "Concepts", test: (p) => Boolean(p.concept) },
];

/** All the work: filter it, and see it as pictures on a wall or as a list of names with a cover that follows the pointer. */
export default function WorkBrowser() {
  const [filter, setFilter] = useState(0);
  const [view, setView] = useState<"pics" | "list">("pics");
  const shown = PROJECTS.filter(FILTERS[filter].test);

  return (
    <div>
      <div className="g-bar g-pad">
        <div role="group" aria-label="Show">
          {FILTERS.map((f, i) => (
            <button key={f.name} type="button" aria-pressed={i === filter} onClick={() => setFilter(i)}>
              {f.name}
              <sup>{PROJECTS.filter(f.test).length}</sup>
            </button>
          ))}
        </div>
        <div role="group" aria-label="View">
          <button type="button" aria-pressed={view === "pics"} onClick={() => setView("pics")}>
            Pictures
          </button>
          <button type="button" aria-pressed={view === "list"} onClick={() => setView("list")}>
            List
          </button>
          <Link href="/gallery">Gallery</Link>
        </div>
      </div>
      <div key={`${filter}${view}`}>{view === "pics" ? <div className="g-pad"><Wall projects={shown} priority={2} /></div> : <List projects={shown} />}</div>
    </div>
  );
}

function List({ projects }: { projects: Project[] }) {
  const box = useRef<HTMLDivElement>(null);
  const pic = useRef<HTMLDivElement>(null);
  const goal = useRef({ x: 0, y: 0 });
  const [on, setOn] = useState<Project | null>(null);
  const [last, setLast] = useState<Project>(projects[0]);
  const still = useMotionOff();

  useEffect(() => {
    const el = pic.current;
    if (!el || still || !window.matchMedia("(hover: hover)").matches) return;
    let x = 0;
    let y = 0;
    return addTick(() => {
      const { x: X, y: Y } = goal.current;
      x += (X - x) * 0.12;
      y += (Y - y) * 0.12;
      el.style.transform = `translate(${x}px,${y}px) rotate(${clamp((X - x) * 0.04, -9, 9)}deg)`;
    });
  }, [still]);

  return (
    <div
      ref={box}
      className="g-list g-pad"
      onPointerMove={(e) => {
        const w = pic.current?.offsetWidth ?? 0;
        const h = pic.current?.offsetHeight ?? 0;
        goal.current = { x: Math.min(e.clientX + 30, window.innerWidth - w - 20), y: clamp(e.clientY - h / 2, 80, window.innerHeight - h - 20) };
        const slug = (e.target as HTMLElement).closest<HTMLElement>("[data-slug]")?.dataset.slug;
        const p = projects.find((x) => x.slug === slug);
        if (p && p !== on) {
          setOn(p);
          setLast(p);
        }
      }}
      onPointerLeave={() => setOn(null)}
    >
      {projects.map((p) => (
        <Link key={p.slug} href={`/work/${p.slug}`} data-slug={p.slug}>
          <h2>{p.name}</h2>
          <p>{kindOf(p)}</p>
        </Link>
      ))}
      {!still && (
        <div ref={pic} className="g-follow" data-on={on ? "" : undefined} aria-hidden="true">
          <Pic src={last.wide} alt="" sizes="440px" className="block h-auto w-full" />
        </div>
      )}
    </div>
  );
}
