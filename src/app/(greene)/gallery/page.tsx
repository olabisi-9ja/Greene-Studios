import type { Metadata } from "next";
import Pan from "@/components/scenes/Pan";
import { PROJECTS } from "@/lib/work";

export const metadata: Metadata = {
  title: "Gallery",
  description: "Pictures from all of Greene Studios' work, on one wall you can drag around.",
  alternates: { canonical: "/gallery" },
};

/** Projects take turns, so the wall mixes the work instead of grouping it. */
function interleave() {
  const lists = PROJECTS.map((p) =>
    [p.tall, ...p.pics.slice(0, p.slug === "asaph" ? 9 : 5), ...p.screens.slice(0, 1)].map((src) => ({ src, name: p.name, href: `/work/${p.slug}` })),
  );
  const out: { src: string; name: string; href: string }[] = [];
  for (let i = 0; lists.some((l) => i < l.length); i++) for (const l of lists) if (l[i]) out.push(l[i]);
  return out;
}

/** Gallery: the work and nothing else. */
export default function GalleryPage() {
  return <Pan pictures={interleave()} />;
}
