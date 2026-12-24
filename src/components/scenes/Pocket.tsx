"use client";

import { useRef } from "react";
import Pic from "@/components/ui/Pic";
import { clamp, easeInOut, easeOut, mix, pinned, span, useScene } from "@/lib/scene";

/** Paper napkin with a pinked edge, 600 by 760. */
const NAPKIN = "M28 28L41.6 34.0L55.2 28.0L68.8 34.0L82.4 28.0L96.0 34.0L109.6 28.0L123.2 34.0L136.8 28.0L150.4 34.0L164.0 28.0L177.6 34.0L191.2 28.0L204.8 34.0L218.4 28.0L232.0 34.0L245.6 28.0L259.2 34.0L272.8 28.0L286.4 34.0L300.0 28.0L313.6 34.0L327.2 28.0L340.8 34.0L354.4 28.0L368.0 34.0L381.6 28.0L395.2 34.0L408.8 28.0L422.4 34.0L436.0 28.0L449.6 34.0L463.2 28.0L476.8 34.0L490.4 28.0L504.0 34.0L517.6 28.0L531.2 34.0L544.8 28.0L558.4 34.0L572.0 28.0L566.0 41.5L572.0 55.1L566.0 68.6L572.0 82.2L566.0 95.7L572.0 109.2L566.0 122.8L572.0 136.3L566.0 149.8L572.0 163.4L566.0 176.9L572.0 190.5L566.0 204.0L572.0 217.5L566.0 231.1L572.0 244.6L566.0 258.2L572.0 271.7L566.0 285.2L572.0 298.8L566.0 312.3L572.0 325.8L566.0 339.4L572.0 352.9L566.0 366.5L572.0 380.0L566.0 393.5L572.0 407.1L566.0 420.6L572.0 434.2L566.0 447.7L572.0 461.2L566.0 474.8L572.0 488.3L566.0 501.8L572.0 515.4L566.0 528.9L572.0 542.5L566.0 556.0L572.0 569.5L566.0 583.1L572.0 596.6L566.0 610.2L572.0 623.7L566.0 637.2L572.0 650.8L566.0 664.3L572.0 677.8L566.0 691.4L572.0 704.9L566.0 718.5L572.0 732.0L558.4 726.0L544.8 732.0L531.2 726.0L517.6 732.0L504.0 726.0L490.4 732.0L476.8 726.0L463.2 732.0L449.6 726.0L436.0 732.0L422.4 726.0L408.8 732.0L395.2 726.0L381.6 732.0L368.0 726.0L354.4 732.0L340.8 726.0L327.2 732.0L313.6 726.0L300.0 732.0L286.4 726.0L272.8 732.0L259.2 726.0L245.6 732.0L232.0 726.0L218.4 732.0L204.8 726.0L191.2 732.0L177.6 726.0L164.0 732.0L150.4 726.0L136.8 732.0L123.2 726.0L109.6 732.0L96.0 726.0L82.4 732.0L68.8 726.0L55.2 732.0L41.6 726.0L28.0 732.0L34.0 718.5L28.0 704.9L34.0 691.4L28.0 677.8L34.0 664.3L28.0 650.8L34.0 637.2L28.0 623.7L34.0 610.2L28.0 596.6L34.0 583.1L28.0 569.5L34.0 556.0L28.0 542.5L34.0 528.9L28.0 515.4L34.0 501.8L28.0 488.3L34.0 474.8L28.0 461.2L34.0 447.7L28.0 434.2L34.0 420.6L28.0 407.1L34.0 393.5L28.0 380.0L34.0 366.5L28.0 352.9L34.0 339.4L28.0 325.8L34.0 312.3L28.0 298.8L34.0 285.2L28.0 271.7L34.0 258.2L28.0 244.6L34.0 231.1L28.0 217.5L34.0 204.0L28.0 190.5L34.0 176.9L28.0 163.4L34.0 149.8L28.0 136.3L34.0 122.8L28.0 109.2L34.0 95.7L28.0 82.2L34.0 68.6L28.0 55.1L34.0 41.5L28.0 28.0Z";

/** The rough app screen drawn on it, stroke by stroke. */
const SKETCH = [
  "M212 113C262 106 338 109 384 114C414 118 425 134 426 162C429 290 424 450 427 600C427 634 413 648 384 650C330 654 262 653 216 649C188 647 174 634 174 606C171 452 176 300 173 166C173 134 184 116 212 113Z",
  "M262 128C286 124 318 125 338 128C346 136 342 146 334 147C312 150 284 149 266 147C256 144 254 134 262 128Z",
  "M192 172C250 166 350 169 408 172C414 184 414 202 407 212C340 217 256 215 193 212C185 202 186 182 192 172Z",
  "M370 186H394M370 196H394",
  "M206 192C208 182 224 182 225 192C226 202 208 204 206 192Z",
  "M236 330C226 250 270 226 300 226C338 226 374 254 364 334C360 400 330 438 300 438C268 438 242 398 236 330Z",
  "M236 340C214 420 206 460 186 480M364 340C382 410 392 452 414 474M300 226C270 250 250 280 238 326M300 226C336 256 354 286 363 326",
  "M262 322C270 314 280 314 286 322M314 322C322 314 332 314 338 322M300 328C296 350 294 358 304 360M272 388C288 404 314 404 330 386",
  "M192 500H282C292 502 294 528 282 532H194C182 530 180 504 192 500ZM206 516H262M190 562C226 556 262 566 340 560M190 590C240 584 290 594 372 588M190 618C216 612 250 622 300 616",
  "M512 300C486 300 462 310 440 330M440 330L446 312M440 330L460 330M470 250H540M470 268H522",
];

const stitch = { fill: "none", stroke: "#e0a13a", strokeWidth: 4, strokeDasharray: "15 8", strokeLinecap: "round" } as const;

const Twill = () => (
  <defs>
    <pattern id="g-twill" width="7" height="7" patternUnits="userSpaceOnUse" patternTransform="rotate(32)">
      <path d="M0 0H7M0 3.5H7" stroke="#fff" strokeOpacity=".1" strokeWidth="1.3" />
    </pattern>
  </defs>
);

/**
 * From napkin sketch to pocket, tied to the scroll: a screen is drawn on a
 * napkin, turns into the real app on a phone, and the phone slides into a
 * denim pocket while the sentence lights up a piece at a time.
 */
export default function Pocket() {
  const root = useRef<HTMLElement>(null);

  useScene(root, (el) => {
    const $ = <T extends Element>(s: string) => el.querySelector<T>(s)!;
    const pin = $<HTMLElement>("[data-pin]");
    const words = [...el.querySelectorAll<HTMLElement>("h2 > span")];
    const nap = $<SVGElement>("[data-nap]");
    const phone = $<HTMLElement>("[data-phone]");
    const denim = $<SVGElement>("[data-denim]");
    const front = $<SVGElement>("[data-front]");
    const strokes = [...el.querySelectorAll<SVGPathElement>("[data-sketch] path")].map((p) => [p, p.getTotalLength()] as const);
    const all = strokes.reduce((s, [, l]) => s + l, 0);

    const tick = () => {
      const p = pinned(el, pin);
      // the drawing starts as the section arrives, so the napkin is never blank
      const lead = clamp(1 - el.getBoundingClientRect().top / window.innerHeight);
      const draw = mix(0, 0.22, span(lead, 0.45, 1)) * all + span(p, 0, 0.3) * 0.78 * all;
      let run = 0;
      for (const [path, l] of strokes) {
        path.style.strokeDasharray = `${l + 1}`;
        path.style.strokeDashoffset = `${clamp(l - (draw - run), 0, l) + (draw <= run ? 1 : 0)}`;
        run += l;
      }
      const real = easeInOut(span(p, 0.36, 0.5));
      const fall = easeInOut(span(p, 0.42, 0.62));
      const rise = easeOut(span(p, 0.5, 0.74));
      const down = easeInOut(span(p, 0.72, 0.95));
      nap.style.transform = `translateY(${fall * 70}%) rotate(${-5 - fall * 22}deg) scale(${mix(1, 0.8, fall)})`;
      nap.style.opacity = String(1 - span(p, 0.55, 0.66));
      phone.style.opacity = String(span(p, 0.34, 0.42));
      phone.style.transform = `translateY(${-20 * rise + down * 17}%) rotate(${mix(mix(-5, 0, real), 4, down)}deg) scale(${1 + Math.sin(real * Math.PI) * 0.05})`;
      denim.style.transform = front.style.transform = `translateY(${(1 - rise) * 110}%)`;
      denim.style.opacity = front.style.opacity = rise > 0 ? "1" : "0";
      [span(lead, 0.5, 0.9), span(p, 0.04, 0.16), span(p, 0.38, 0.48), span(p, 0.74, 0.9)].forEach((v, i) => words[i].style.setProperty("--o", String(mix(0.2, 1, v))));
    };
    tick();
    return { tick };
  });

  return (
    <section ref={root} className="g-pocket">
      <div className="g-pocket-pin" data-pin="">
        <h2>
          <span>Products that start as a</span> <span>napkin sketch</span> <span>and end up in</span> <span>people&apos;s pockets.</span>
        </h2>
        <div className="g-art" aria-hidden="true">
          <svg className="g-nap" data-nap="" viewBox="0 0 600 760">
            <path fill="#000" fillOpacity=".16" transform="translate(0 16)" d={NAPKIN} />
            <path fill="#fbfaf4" d={NAPKIN} />
            <path d="M300 28V732M28 380H572" stroke="#d9d5c7" strokeWidth="2.5" />
            <path d="M302.5 28V732M28 382.5H572" stroke="#fff" strokeWidth="2" />
            <rect x="50" y="50" width="500" height="660" rx="10" fill="none" stroke="#d9d5c7" strokeWidth="2" strokeDasharray="2 9" strokeLinecap="round" />
            <g data-sketch="" fill="none" stroke="#2b2b2b" strokeWidth="4.5" strokeLinecap="round" strokeLinejoin="round">
              {SKETCH.map((d) => (
                <path key={d} d={d} />
              ))}
            </g>
          </svg>
          <svg data-denim="" viewBox="0 0 600 760">
            <Twill />
            <path fill="#1c2f4a" d="M-60 330H660V900H-60Z" />
            <path fill="url(#g-twill)" d="M-60 330H660V900H-60Z" />
            <path fill="#101d30" d="M88 392H512V560H88Z" />
          </svg>
          <div className="g-phone" data-phone="">
            <Pic src="/images/real/aipal/live-mobile-2026.webp" alt="" sizes="(max-width: 900px) 45vw, 20vw" />
          </div>
          <svg data-front="" viewBox="0 0 600 760">
            <path fill="#2a466c" d="M84 418H516V900H84Z" />
            <path fill="url(#g-twill)" d="M84 418H516V900H84Z" />
            <path fill="#22395a" d="M84 418H516V468H84Z" />
            <path {...stitch} d="M96 430H504M96 456H504M98 474V900M110 474V900M502 474V900M490 474V900" />
            <path {...stitch} strokeWidth="3.5" d="M126 600C210 690 390 690 474 600M126 622C210 712 390 712 474 622" />
            {[98, 502].map((x) => (
              <g key={x}>
                <circle cx={x} cy="432" r="9" fill="#c98a4b" />
                <circle cx={x} cy="432" r="4" fill="#7d4e22" />
              </g>
            ))}
            <path fill="#5a3b22" d="M398 520h72v50h-72z" />
            <path d="M434 526c5 4 8 9 7 14c5-1 10 2 14 6c-4 5-9 7-14 6c1 5-2 10-7 13c-5-3-8-8-7-13c-5 1-10-1-14-6c4-4 9-7 14-6c-1-5 2-10 7-14z" fill="#ffd23f" />
          </svg>
        </div>
      </div>
    </section>
  );
}
