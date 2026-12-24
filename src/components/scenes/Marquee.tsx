"use client";

import Link from "next/link";
import { useRef } from "react";
import Cover from "@/components/work/Cover";
import Tile, { PATTERN } from "@/components/work/Tile";
import { IMAGE_DIMS } from "@/lib/image-dims";
import { FEATURED, kindOf, PROJECTS } from "@/lib/work";
import { clamp, isPhone, onDrag, useScene } from "@/lib/scene";

const EASE = "cubic-bezier(.19,1,.22,1)";
const PER_CARD = 4400; // ms for one project to take the last one's place
const mod = (a: number, n: number) => ((a % n) + n) % n;
const ratio = (src: string) => IMAGE_DIMS[src][0] / IMAGE_DIMS[src][1];

/**
 * Selected work: one row of mockups moving left for ever. Each card that
 * leaves on the left joins the back of the queue while it's out of sight, so
 * there is no first or last one. The name underneath is whichever is in the
 * middle. Scrolling hurries the row along, resting the pointer on it slows it,
 * and it can be dragged or thrown. It slides up over the hero as that draws
 * back. With animations off it's a plain wall of the same projects.
 */
export default function Marquee() {
  const root = useRef<HTMLElement>(null);

  useScene(root, (el) => {
    const $ = <T extends HTMLElement>(s: string) => el.querySelector<T>(s)!;
    const row = $("[data-row]");
    const word = $("[data-word]");
    const line = $("[data-line]");
    const cards = [...row.querySelectorAll<HTMLElement>("[data-card]")];
    let vw = 0, total = 0, lead = 0, step = 0;
    let xs: number[] = [];
    let ws: number[] = [];

    const size = () => {
      vw = row.clientWidth;
      const gap = parseFloat(getComputedStyle(row).columnGap) || 0;
      xs = cards.map((c) => c.offsetLeft);
      ws = cards.map((c) => c.offsetWidth);
      total = ws.reduce((a, w) => a + w + gap, 0);
      // how far past the left edge a card goes before it rejoins at the right:
      // always fully out of sight on both sides
      lead = Math.max(...ws) + gap;
      step = total / cards.length;
    };
    size();

    // ── the name: letters roll up and out, the next roll in ──
    let front = -1;
    let changed = -1e4;
    const roll = (i: number, now: number) => {
      if (i === front || now - changed < 420) return;
      front = i;
      changed = now;
      const { name, line: about } = FEATURED[i];
      for (const old of [...word.children] as HTMLElement[]) {
        if (old.dataset.out !== undefined) continue;
        old.dataset.out = "";
        [...old.children].forEach((l, k) =>
          l.animate([{ transform: "none" }, { transform: "translateY(-110%) rotate(-6deg)" }], { duration: 480, delay: k * 14, easing: "cubic-bezier(.7,0,.84,0)", fill: "forwards" }),
        );
        setTimeout(() => old.remove(), 900);
      }
      const next = document.createElement("span");
      for (const [k, c] of [...name].entries()) {
        const letter = document.createElement("i");
        letter.textContent = c;
        next.append(letter);
        letter.animate([{ transform: "translateY(105%) rotate(6deg)" }, { transform: "none" }], { duration: 900, delay: 240 + k * 24, easing: EASE, fill: "backwards" });
      }
      // long names step down a size so they always fit the screen
      next.style.setProperty("--chars", String(Math.max(6, name.length)));
      word.append(next);
      line.style.opacity = "0";
      setTimeout(() => {
        line.textContent = about;
        line.style.opacity = "1";
      }, 340);
    };

    let off = 0, vel = 0, pace = 1, held = false, over = false;
    let focus: number | null = null;
    let y0 = window.scrollY;
    const offDrag = onDrag(
      row,
      (dx) => {
        off -= dx;
        vel = -dx;
        focus = null;
      },
      (down) => (held = down),
    );
    const enter = (e: PointerEvent) => (over = e.pointerType === "mouse");
    const leave = () => (over = false);
    row.addEventListener("pointerenter", enter);
    row.addEventListener("pointerleave", leave);
    // tabbing to a project brings it to the middle and holds the row there
    const onFocus = (e: FocusEvent) => {
      const i = cards.indexOf((e.target as HTMLElement).closest<HTMLElement>("[data-card]")!);
      focus = i >= 0 && cards[i].matches(":focus-visible") ? i : null;
    };
    const onBlur = () => (focus = null);
    row.addEventListener("focusin", onFocus);
    row.addEventListener("focusout", onBlur);

    const tick = (now: number, dt: number) => {
      const y = window.scrollY;
      const dy = clamp(Math.abs(y - y0), 0, 90);
      y0 = y;
      if (focus !== null) {
        // the short way round
        const d = mod(xs[focus] + ws[focus] / 2 - vw / 2 - off + total / 2, total) - total / 2;
        off += d * Math.min(1, dt * 0.008);
        vel = 0;
      } else if (!held) {
        pace += ((over ? 0.25 : 1) - pace) * Math.min(1, dt * 0.005);
        off += (step / PER_CARD) * dt * pace + vel + dy * (isPhone() ? 0.25 : 0.4);
        vel *= 0.94 ** (dt / 16.7);
      }
      let at = 0, near = Infinity;
      for (let i = 0; i < cards.length; i++) {
        const x = mod(xs[i] - off + lead, total) - lead;
        cards[i].style.transform = `translate3d(${(x - xs[i]).toFixed(2)}px,0,0)`;
        const d = Math.abs(x + ws[i] / 2 - vw / 2);
        if (d < near) {
          near = d;
          at = i;
        }
      }
      if (el.getBoundingClientRect().top < window.innerHeight * 0.6) roll(at, now);
    };

    return {
      tick,
      size,
      kill: () => {
        offDrag();
        row.removeEventListener("pointerenter", enter);
        row.removeEventListener("pointerleave", leave);
        row.removeEventListener("focusin", onFocus);
        row.removeEventListener("focusout", onBlur);
        cards.forEach((c) => (c.style.transform = ""));
        word.replaceChildren();
        line.textContent = "";
      },
    };
  });

  return (
    <>
      <section ref={root} id="work" className="g-marquee" aria-label="Selected work">
        <div className="g-row" data-row="">
          {FEATURED.map((p) => (
            <Link
              key={p.slug}
              href={`/work/${p.slug}`}
              className="g-card"
              data-card=""
              draggable={false}
              prefetch={false}
              aria-label={`${p.name}, ${kindOf(p)}`}
              style={{ "--w": ratio(p.wide).toFixed(4), "--t": ratio(p.tall).toFixed(4), "--c": p.bg } as React.CSSProperties}
            >
              <Cover p={p} sizes="(max-width: 700px) 78vw, 62vw" quiet alt="" />
            </Link>
          ))}
        </div>
        <div className="g-say">
          <div aria-hidden="true">
            <p className="text-base text-[var(--brand-text-secondary)] sm:text-title">We designed</p>
            <p className="g-word" data-word="" />
            <p className="g-line" data-line="" />
          </div>
          <Link href="/work" className="g-link">
            See all {PROJECTS.length} projects
          </Link>
        </div>
      </section>

      {/* animations off, or no script: the same work, standing still */}
      <section className="g-still-only g-pad py-24" aria-label="Selected work">
        <div className="mb-12 flex flex-wrap items-end justify-between gap-6">
          <h2 className="text-display font-semibold leading-[0.95] tracking-[-0.045em]">Selected work</h2>
          <Link href="/work" className="g-link">
            See all {PROJECTS.length} projects
          </Link>
        </div>
        <div className="g-wall">
          {FEATURED.slice(0, 8).map((p, i) => (
            <Tile key={p.slug} p={p} span={PATTERN[i]} heading="h3" />
          ))}
        </div>
      </section>
    </>
  );
}
