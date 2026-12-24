"use client";

import Link from "next/link";
import { useRef, useState } from "react";
import Price from "@/components/ui/Price";
import { PACKAGES } from "@/lib/offer";
import { scrollPage } from "@/lib/scene";
import { useMotionOff } from "@/lib/motion-pref";

/**
 * The four packages as a list, and the chosen one printed out as a receipt:
 * what's included, how long it takes, what it costs.
 */
export default function Till() {
  const [on, setOn] = useState(1);
  const [printed, setPrinted] = useState(false);
  const tabs = useRef<(HTMLButtonElement | null)[]>([]);
  const slot = useRef<HTMLDivElement>(null);
  const still = useMotionOff();
  const p = PACKAGES[on];

  const pick = (i: number, focus = false) => {
    setOn(i);
    setPrinted(true);
    if (focus) tabs.current[i]?.focus();
    // stacked on small screens: bring the receipt into view
    else if (window.innerWidth <= 900 && slot.current) scrollPage(slot.current.getBoundingClientRect().top + window.scrollY - 84);
  };

  return (
    <div className="g-till">
      <div>
        <div role="tablist" aria-label="Packages" aria-orientation="vertical" className="g-plans">
          {PACKAGES.map((x, i) => (
            <button
              key={x.id}
              ref={(el) => {
                tabs.current[i] = el;
              }}
              type="button"
              role="tab"
              id={`plan-${x.id}`}
              aria-controls="bill"
              aria-selected={i === on}
              tabIndex={i === on ? 0 : -1}
              onClick={() => pick(i)}
              onKeyDown={(e) => {
                const d = { ArrowDown: 1, ArrowRight: 1, ArrowUp: -1, ArrowLeft: -1 }[e.key];
                if (!d) return;
                e.preventDefault();
                pick((i + d + PACKAGES.length) % PACKAGES.length, true);
              }}
            >
              <b>{x.name}</b>
              <em>
                <Price usd={x.priceUsd} from={x.priceFrom} per={x.pricePer} />
              </em>
              <span>{x.pitch}</span>
            </button>
          ))}
        </div>
        <p className="mt-8">
          <Link href="/start" className="g-link">
            Not sure? Answer six questions
          </Link>
        </p>
      </div>

      <div ref={slot} className="g-slot">
        <div id="bill" role="tabpanel" aria-labelledby={`plan-${p.id}`}>
          <div key={p.id} className={`g-bill ${printed && !still ? "g-print" : ""}`}>
            {p.note && <p className="mb-2 text-sm font-semibold text-[#0f5132]">{p.note}</p>}
            <h2 className="text-title font-semibold tracking-[-0.03em]">{p.name}</h2>
            <p className="mt-2 text-sm text-[#5b5b55]">{p.outcome}</p>
            <ul>
              {p.includes.map((x) => (
                <li key={x}>{x}</li>
              ))}
            </ul>
            <dl>
              <dt>Time</dt>
              <dd>{p.timeline}</dd>
              <dt>{p.priceFrom ? "From" : "Price"}</dt>
              <dd className="g-total">
                <Price usd={p.priceUsd} />
                {p.pricePer && <small> / {p.pricePer}</small>}
              </dd>
            </dl>
            <Link href={`/contact?package=${p.id}`} className="g-bill-btn">
              {p.cta} <span aria-hidden="true">→</span>
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}
