import { getImageProps } from "next/image";
import { preload } from "react-dom";
import { IMAGE_DIMS } from "@/lib/image-dims";
import type { Project } from "@/lib/work";

/**
 * A project's cover: the wide picture, swapped for its own portrait mockup on
 * narrow screens (up to `upto` px), or always the portrait one with `tall`.
 */
export default function Cover({
  p,
  sizes,
  tall = false,
  upto = 700,
  priority = false,
  quiet = false,
  className = "",
  alt = `${p.name}: ${p.line}`,
}: {
  p: Project;
  sizes: string;
  tall?: boolean;
  upto?: number;
  priority?: boolean;
  /** let everything else on the page load first */
  quiet?: boolean;
  className?: string;
  alt?: string;
}) {
  const of = (src: string, s: string) => {
    const [width, height] = IMAGE_DIMS[src];
    const { props } = getImageProps({ src, alt, width, height, sizes: s, priority, quality: 75 });
    const { style: _drop, ...rest } = props;
    void _drop;
    return rest;
  };
  const main = of(tall ? p.tall : p.wide, sizes);
  const small = tall ? null : of(p.tall, "100vw");
  if (priority) {
    preload(main.src, { as: "image", imageSrcSet: main.srcSet, imageSizes: main.sizes, fetchPriority: "high", media: small ? `(min-width: ${upto + 1}px)` : undefined });
    if (small) preload(small.src, { as: "image", imageSrcSet: small.srcSet, imageSizes: small.sizes, fetchPriority: "high", media: `(max-width: ${upto}px)` });
  }
  return (
    <picture className="block">
      {small && <source media={`(max-width: ${upto}px)`} srcSet={small.srcSet} sizes={small.sizes} width={small.width} height={small.height} />}
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img {...main} alt={alt} fetchPriority={quiet ? "low" : main.fetchPriority} draggable={false} className={`block h-auto w-full ${className}`} />
    </picture>
  );
}
