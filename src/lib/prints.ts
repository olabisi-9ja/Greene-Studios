/**
 * Print designs shown flat, as designed, not in a mockup. To add one: put the
 * picture in public/images/real/print, run npm run images:dims, add a line here.
 * Leave out street addresses, phone numbers and anything else private.
 * "small" pieces sit together beside the last tall one: cards two to a row,
 * stickers three.
 */
export const PRINTS: { src: string; name: string; small?: "card" | "sticker" }[] = [
  { src: "/images/real/print/invitation.webp", name: "Convocation invitation" },
  { src: "/images/real/print/graduate.webp", name: "Graduation poster" },
  { src: "/images/real/print/appreciation.webp", name: "Appreciation page" },
  { src: "/images/real/print/jotter.webp", name: "Jotter page" },
  { src: "/images/real/print/card-front.webp", name: "Business card, front", small: "card" },
  { src: "/images/real/print/card-back.webp", name: "Business card, back", small: "card" },
  { src: "/images/real/print/sticker-blue.webp", name: "Sticker, blue", small: "sticker" },
  { src: "/images/real/print/sticker-green.webp", name: "Sticker, green", small: "sticker" },
  { src: "/images/real/print/sticker-yellow.webp", name: "Sticker, yellow", small: "sticker" },
];
