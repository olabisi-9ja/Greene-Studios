"use client";

import Link from "next/link";
import { useRef } from "react";
import Pic from "@/components/ui/Pic";
import { IMAGE_DIMS } from "@/lib/image-dims";
import { clamp, isPhone, onDrag, useScene } from "@/lib/scene";

const mod = (a: number, n: number) => ((a % n) + n) % n;

/**
 * The gallery as a wall with no edges: drag it anywhere and it wraps round for
 * ever, throw it and it glides, leave it and it drifts. Scrolling the page
 * moves it too, columns at slightly different speeds, then carries on to the
 * footer, so nobody gets stuck. With animations off it's a plain grid.
 */
export default function Pan({ pictures }: { pictures: { src: string; name: string; href: string }[] }) {
  const root = useRef<HTMLElement>(null);

  useScene(root, (el) => {
    const stage = el.querySelector<HTMLElement>("[data-stage]")!;
    const items = [...stage.querySelectorAll<HTMLElement>("a")];
    const ratio = pictures.map(({ src }) => IMAGE_DIMS[src][1] / IMAGE_DIMS[src][0]);
    let cw = 0, W = 0, vw = 0, vh = 0;
    let H: number[] = [];
    let pos: { c: number; x: number; y: number; h: number }[] = [];
    let ox = 0, oy = 0, vx = 0, vy = 0, touched = 0, held = false;

    const size = () => {
      vw = stage.clientWidth;
      vh = stage.clientHeight;
      const g = isPhone() ? 14 : 26;
      cw = isPhone() ? vw * 0.44 : vw > 1500 ? vw * 0.2 : vw * 0.235;
      const n = Math.ceil((vw + cw * 2) / (cw + g));
      W = n * (cw + g);
      H = Array(n).fill(0);
      pos = items.map((e, i) => {
        const c = H.indexOf(Math.min(...H));
        const h = cw * ratio[i];
        const p = { c, x: c * (cw + g), y: H[c], h };
        H[c] += h + g;
        e.style.width = `${cw}px`;
        e.style.height = `${h}px`;
        return p;
      });
    };
    size();

    const offDrag = onDrag(
      stage,
      (dx, dy) => {
        ox += dx;
        oy += dy;
        vx = dx;
        vy = dy;
        touched = performance.now();
      },
      (down) => (held = down),
    );
    // tabbing brings each picture to the middle
    const onFocus = (e: FocusEvent) => {
      const i = items.indexOf(e.target as HTMLElement);
      if (i < 0 || !items[i].matches(":focus-visible")) return;
      const scrolled = scrollOf();
      ox = vw / 2 - cw / 2 - pos[i].x;
      oy = (vh / 2 - pos[i].h / 2 - pos[i].y) / speed(pos[i].c) + scrolled;
      vx = vy = 0;
      touched = performance.now() + 4000;
    };
    stage.addEventListener("focusin", onFocus);

    const speed = (c: number) => 1 + (c % 2) * 0.12;
    const scrollOf = () => -el.getBoundingClientRect().top * 0.9;

    return {
      size,
      tick: (now, dt) => {
        if (!held) {
          ox += vx;
          oy += vy;
          vx *= 0.94;
          vy *= 0.94;
          const idle = clamp((now - touched - 600) / 1500);
          ox -= idle * dt * 0.018;
          oy -= idle * dt * 0.026;
        }
        const top = oy - scrollOf();
        items.forEach((e, i) => {
          const p = pos[i];
          const x = mod(p.x + ox + cw, W) - cw;
          const y = mod(p.y + top * speed(p.c) + p.h + 400, H[p.c]) - p.h - 400;
          const seen = y < vh + 500 && x < vw;
          e.style.opacity = seen ? "1" : "0";
          e.style.pointerEvents = seen ? "" : "none";
          // the rest wait far off to the side, so the browser doesn't download them yet
          e.style.transform = seen ? `translate3d(${x.toFixed(1)}px,${y.toFixed(1)}px,0)` : "translate3d(-9999px,0,0)";
        });
      },
      kill: () => {
        offDrag();
        stage.removeEventListener("focusin", onFocus);
        items.forEach((e) => e.removeAttribute("style"));
      },
    };
  });

  return (
    <section ref={root} className="g-pan">
      <div className="g-pan-stage" data-stage="">
        <h1>Gallery</h1>
        {pictures.map(({ src, name, href }, i) => (
          <Link key={src} href={href} prefetch={false} draggable={false} aria-label={name}>
            <Pic src={src} alt="" priority={i < 4} sizes="(max-width: 700px) 32vw, 24vw" className="block h-auto w-full" />
          </Link>
        ))}
      </div>
    </section>
  );
}
