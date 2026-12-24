"use client";

import Link from "next/link";
import { useRef } from "react";
import Cover from "@/components/work/Cover";
import Tile, { PATTERN } from "@/components/work/Tile";
import { CLOVER } from "@/components/scenes/clover";
import { IMAGE_DIMS } from "@/lib/image-dims";
import { kindOf, PROJECTS, RING } from "@/lib/work";
import { clamp, easeInOut, easeOut, isPhone, mix, onDrag, scrollPage, span, useScene } from "@/lib/scene";

const EASE = "cubic-bezier(.19,1,.22,1)";

// the three moves, in screen heights scrolled from the top of the page
const OPEN = 1; // the hero lets go and the ring opens out of its centre
const REST = 0.2; // the ring just turns
const UNROLL = 0.95; // it unrolls into a row, which then travels sideways

/**
 * Selected work, as the ring from the sketch. It shares the screen with the
 * hero: as the hero's illustration draws back, the projects open out from
 * behind it and go round. The one at the front is named in the middle; drag to
 * spin. Scrolling on unrolls the ring into a row that travels sideways to the
 * last card. With animations off it's a plain wall of the same projects.
 */
export default function Ring() {
  const root = useRef<HTMLElement>(null);

  useScene(root, (el) => {
    const $ = <T extends HTMLElement>(s: string) => el.querySelector<T>(s)!;
    const stage = $("[data-stage]");
    const say = $("[data-say]");
    const word = $("[data-word]");
    const line = $("[data-line]");
    const title = $("[data-title]");
    const cards = [...el.querySelectorAll<HTMLElement>("[data-card]")];
    const N = cards.length - 1; // the last card leads to all the work
    let vw = 0, vh = 0, h = 0, travel = 0;
    let ws: number[] = [];
    let xs: number[] = [];

    const size = () => {
      vw = document.documentElement.clientWidth;
      vh = stage.clientHeight;
      const phone = isPhone();
      h = phone ? Math.min(vh * 0.62, vw * 0.84 * 1.25) : Math.min(vh * 0.66, (vw * 0.68) / 1.6);
      const gap = vw * (phone ? 0.045 : 0.028);
      const w0 = h * (phone ? 0.8 : 1.6);
      const pad = phone ? (vw - w0) / 2 : Math.max(32, vw * 0.033);
      ws = cards.map((_, i) => {
        if (i === N) return w0;
        const [w, t] = IMAGE_DIMS[phone ? RING[i].tall : RING[i].wide];
        return (h * w) / t;
      });
      let x = pad;
      xs = ws.map((w) => {
        const mid = x + w / 2;
        x += w + gap;
        return mid;
      });
      cards.forEach((c, i) => {
        c.style.width = `${ws[i]}px`;
        c.style.height = `${h}px`;
      });
      cards[N].style.setProperty("--end", `${w0 * (phone ? 0.15 : 0.1)}px`);
      travel = Math.max(0, x - gap + pad - vw);
      el.style.height = `${vh * (OPEN + REST + UNROLL + 1) + travel}px`;
    };
    size();

    // ── the name in the middle: letters roll up and out, the next roll in ──
    let front = -1;
    const roll = (i: number) => {
      if (i === front || i === N) return;
      front = i;
      const { name, line: about } = RING[i];
      const next = document.createElement("span");
      for (const [k, c] of [...name].entries()) {
        const letter = document.createElement("i");
        letter.textContent = c;
        next.append(letter);
        letter.animate([{ transform: "translateY(105%) rotate(6deg)" }, { transform: "none" }], { duration: 900, delay: 240 + k * 24, easing: EASE, fill: "backwards" });
      }
      for (const old of [...word.children] as HTMLElement[]) {
        [...old.children].forEach((l, k) =>
          l.animate([{ transform: "none" }, { transform: "translateY(-110%) rotate(-6deg)" }], { duration: 480, delay: k * 14, easing: "cubic-bezier(.7,0,.84,0)", fill: "forwards" }),
        );
        setTimeout(() => old.remove(), 1000);
      }
      // long names step down a size so they always clear the cards at the sides
      next.style.setProperty("--chars", String(Math.max(6, name.length)));
      word.append(next);
      line.style.opacity = "0";
      setTimeout(() => {
        line.textContent = about;
        line.style.opacity = "1";
      }, 340);
    };

    // ── hands: drag spins the ring, or pulls the row along once it's out ──
    let spin = 0.35, vel = 0, held = false, un = 0;
    let px = 0, py = 0, tx = 0, ty = 0;
    const offDrag = onDrag(
      stage,
      (dx) => {
        if (un > 0.6) return scrollPage(window.scrollY - dx * 1.25, true);
        vel = (dx / vw) * 3.2;
        spin += vel;
      },
      (down) => (held = down),
    );
    const onMove = (e: PointerEvent) => {
      if (e.pointerType !== "mouse") return;
      tx = e.clientX / vw - 0.5;
      ty = e.clientY / vh - 0.5;
    };
    stage.addEventListener("pointermove", onMove);
    // tabbing to a project scrolls the row to it
    const onFocus = (e: FocusEvent) => {
      const i = cards.indexOf(e.target as HTMLElement);
      if (i < 0 || !cards[i].matches(":focus-visible")) return;
      const top = el.getBoundingClientRect().top + window.scrollY;
      scrollPage(top + vh * (OPEN + REST + UNROLL) + clamp(xs[i] - vw / 2, 0, travel));
    };
    stage.addEventListener("focusin", onFocus);

    const place = (_: number, dt: number) => {
      const phone = isPhone();
      const y = Math.max(0, -el.getBoundingClientRect().top);
      const open = span(y, vh * 0.22, vh * OPEN);
      un = clamp((y - vh * (OPEN + REST)) / (vh * UNROLL));
      const slide = clamp(y - vh * (OPEN + REST + UNROLL), 0, travel);
      if (!held) {
        // it turns a little faster while it opens, then settles
        spin += dt * 0.00011 * (1 - un) * (open > 0 ? 1 + (1 - open) * 5 : 0) + vel;
        vel *= 0.94;
      }
      px += (tx - px) * 0.06;
      py += (ty - py) * 0.06;

      const Rx = phone ? vw * 0.64 : Math.min(vw * 0.41, vh * 0.86);
      const Ry = vh * (phone ? 0.315 : 0.335);
      const small = phone ? 0.36 : 0.31;
      let best = -2, at = front;
      cards.forEach((c, i) => {
        const end = i === N;
        const a = (i / N) * 2 * Math.PI + spin;
        const z = Math.cos(a);
        if (!end && z > best) {
          best = z;
          at = i;
        }
        const born = easeOut(clamp(open * 1.5 - i * 0.05));
        const u = easeInOut(clamp(un * 1.5 - (phone ? 0 : i * 0.05)));
        const rx = Math.sin(a) * Rx * born + px * -30 * z;
        const ry = (z * Ry + py * -26 * z) * born;
        const rs = small * mix(0.66, 1.12, (z + 1) / 2) * born;
        const sx = xs[i] - slide - vw / 2;
        const X = end ? sx + (1 - u) * vw : mix(rx, sx, u);
        const Y = end ? 0 : mix(ry, vh * (phone ? 0.035 : -0.015), u);
        const s = end ? 1 : mix(rs, 1, u);
        const tilt = end ? 0 : mix(Math.sin(a) * -16 - px * 10, 0, u);
        const seen = born > 0.004 && X > -vw / 2 - ws[i] && X < vw / 2 + ws[i];
        // see-through rather than hidden, so every project can still be tabbed to
        c.style.opacity = seen ? "1" : "0";
        c.style.pointerEvents = seen && open > 0.5 ? "" : "none";
        if (!seen) return;
        c.style.transform = `translate(-50%,-50%) translate3d(${X.toFixed(1)}px,${Y.toFixed(1)}px,0) scale(${s.toFixed(4)}) rotate(${tilt.toFixed(2)}deg)`;
        c.style.zIndex = String(Math.round(20 + z * 10 * (1 - u) + (u > 0.5 ? i : 0)));
        c.style.setProperty("--cap", span(u, 0.8, 1).toFixed(2));
      });
      if (open > 0.35 && un < 0.3) roll(at);

      const inn = easeOut(span(open, 0.55, 0.95));
      const out = span(un, 0, 0.42);
      say.style.opacity = String(inn * (1 - out));
      say.style.transform = `translateY(calc(-50% + ${((1 - inn) * 50 - out * 60).toFixed(1)}px)) scale(${(1 + out * 0.12).toFixed(3)})`;
      const g = easeOut(span(un, 0.6, 1));
      title.style.opacity = String(g);
      title.style.transform = `translateY(${((1 - g) * 40).toFixed(1)}px)`;
      stage.style.cursor = open > 0.5 ? "" : "default";
    };
    place(0, 16);
    return {
      tick: place,
      size,
      kill: () => {
        offDrag();
        stage.removeEventListener("pointermove", onMove);
        stage.removeEventListener("focusin", onFocus);
        el.style.height = "";
      },
    };
  });

  return (
    <>
      <section ref={root} id="work" className="g-ring" aria-label="Selected work">
        <div className="g-stage" data-stage="">
          <div className="g-say" data-say="" aria-hidden="true">
            <p className="text-base text-[var(--brand-text-secondary)] sm:text-title">We designed</p>
            <p className="g-word" data-word="" />
            <p className="g-line" data-line="" />
          </div>
          <p className="g-sel" data-title="" aria-hidden="true">
            Selected work
          </p>
          {RING.map((p) => (
            <Link key={p.slug} href={`/work/${p.slug}`} className="g-card" data-card="" draggable={false} prefetch={false}>
              <Cover p={p} sizes="(max-width: 700px) 84vw, 66vw" quiet alt="" />
              <span className="g-card-cap">
                <b>{p.name}</b>
                <i>{kindOf(p)}</i>
              </span>
            </Link>
          ))}
          <Link href="/work" className="g-card g-card-end" data-card="" draggable={false}>
            <svg viewBox="0 0 100 100" aria-hidden="true">
              <path d={CLOVER} />
            </svg>
            <span>See all {PROJECTS.length} projects</span>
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
          {RING.slice(0, 8).map((p, i) => (
            <Tile key={p.slug} p={p} span={PATTERN[i]} heading="h3" />
          ))}
        </div>
      </section>
    </>
  );
}
