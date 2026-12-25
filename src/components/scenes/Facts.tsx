"use client";

import { useCurrency } from "@/lib/context/CurrencyContext";
import { PACKAGES } from "@/lib/offer";

/** The plain facts of working with us. Every number is from the offer itself. */
const FACTS: { label: string; value?: string; usd?: number }[] = [
  { label: "Brand identity, starting price", usd: PACKAGES.find((p) => p.id === "identity")!.priceUsd },
  { label: "Ways to work with us", value: "4" },
  { label: "Weeks to launch a website", value: "1–3" },
  { label: "Revision rounds included", value: "2" },
  { label: "Days of support after launch", value: "30" },
];

const DIGITS = [0, 1, 2, 3, 4, 5, 6, 7, 8, 9];

/** Facts as a list with very large figures that roll to their number like an odometer. */
export default function Facts() {
  const { money } = useCurrency();
  return (
    <dl className="g-facts">
      {FACTS.map((f) => {
        const text = f.usd ? money(f.usd) : f.value!;
        return (
          <div key={f.label}>
            <dt>{f.label}</dt>
            <dd data-odo="" style={{ "--len": text.length } as React.CSSProperties}>
              <span className="sr-only">{text}</span>
              {[...text].map((c, i) =>
                /\d/.test(c) ? (
                  <span key={i} className="g-odo" aria-hidden="true">
                    <b style={{ "--d": Number(c) } as React.CSSProperties}>
                      {DIGITS.map((n) => (
                        <span key={n}>{n}</span>
                      ))}
                    </b>
                  </span>
                ) : (
                  <span key={i} aria-hidden="true">
                    {c}
                  </span>
                ),
              )}
            </dd>
          </div>
        );
      })}
    </dl>
  );
}
