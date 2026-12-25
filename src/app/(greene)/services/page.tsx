import type { Metadata } from "next";
import Link from "next/link";
import { SERVICES } from "@/lib/data";
import PageIntro from "@/components/ui/PageIntro";
import Price from "@/components/ui/Price";
import Sheets from "@/components/scenes/Sheets";
import Rise from "@/components/ui/Rise";
import NextPage from "@/components/home/NextPage";

export const metadata: Metadata = {
  title: "Services",
  description: "Brand identity, flyers and print, websites, web and mobile apps, and ongoing design and development, from Greene Studios.",
  alternates: { canonical: "/services" },
};

/** Services: the five groups as sheets led by our work, then every service on its own line. */
export default function ServicesPage() {
  return (
    <>
      <PageIntro
        lottie="services-intro"
        label="Services"
        title="What we can do for you."
        lead="Brands, print, websites and apps, designed and built by one team."
      />

      <Sheets />

      <section className="py-24 sm:py-36">
        <div className="g-pad mb-12 flex flex-wrap items-end justify-between gap-6 sm:mb-16">
          <Rise className="text-display font-semibold leading-[0.98] tracking-[-0.045em]">Every service</Rise>
          <Link href="/pricing" className="g-link">
            See packages and prices
          </Link>
        </div>
        <ul className="g-prices">
          {SERVICES.map((s) => (
            <li key={s.id}>
              <Link href={s.href}>
                <h3>{s.title}</h3>
                <p>{s.shortDesc || s.description}</p>
                <em>
                  <Price usd={s.fromUsd} from />
                </em>
              </Link>
            </li>
          ))}
        </ul>
      </section>

      <NextPage />
    </>
  );
}
