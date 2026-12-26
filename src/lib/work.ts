import { IMAGE_DIMS } from "@/lib/image-dims";
/**
 * The studio's work, in the order it is shown. Pictures live in
 * public/images/real/<slug>/ and are found by name, so adding one is a matter
 * of dropping the file in and running npm run images:dims:
 *   wide, tall     the cover, landscape and portrait
 *   01, 02 …       presentation pictures
 *   s01, s02 …     screens of the site, shown in the scrolling row
 *   live-desktop, live-mobile   screenshots of the live site; a newer capture gets
 *                               a new name (-2026), since pictures are cached by name
 * Copy is kept short and factual; edit it freely.
 */
type Entry = {
  slug: string;
  name: string;
  kind: string;
  /** The project's own colour, behind its case page and covers. */
  bg: string;
  /** Whether that colour is dark enough to need light text. */
  dark: boolean;
  /** Not a live client project: an idea of ours, or a proposal. Always labelled as such. */
  concept?: boolean;
  /** What kind of concept, when the usual sentence on the project page isn't enough. */
  note?: string;
  /** One line under the name. */
  line: string;
  /** A short paragraph for the project page. */
  about: string;
  /** What we made. */
  made: string[];
  url?: string;
  /** What the link says, when it isn't to our own work. */
  urlLabel?: string;
};

export type Project = Entry & {
  /** Cover, landscape. */
  wide: string;
  /** Cover, portrait: phones and narrow tiles. */
  tall: string;
  pics: string[];
  screens: string[];
};

const ENTRIES: Entry[] = [
  {
    slug: "aipal",
    name: "AiPal",
    kind: "Brand identity · App design · Website",
    bg: "#9DB094",
    dark: false,
    line: "A voice-first personal assistant, from the mark to the app's design.",
    about: "AiPal helps people stay organised and supported by talking to it. We made the brand and the site that sells it, and designed the app's screens, in one calm green system. We didn't build the app itself.",
    made: ["Logo and app icon", "App design", "Website", "Brand system"],
    url: "https://www.aipalassist.com/",
  },
  {
    slug: "asaph",
    name: "Asaph",
    kind: "Brand identity · Signage",
    bg: "#1546B8",
    dark: true,
    line: "A solar brand that stays on when the grid goes.",
    about: "Asaph installs solar. We made the mark, the colours and everything that carries them: the van, the helmets, the stickers on the inverters and the paperwork.",
    made: ["Logo and colours", "Van, helmets and uniforms", "Signs and stickers", "Stationery"],
  },
  {
    slug: "comuta",
    name: "Comuta",
    kind: "Brand · Mobile app · Website",
    bg: "#C3EE62",
    dark: false,
    line: "Book your seat, not a whole car.",
    about: "Comuta is shared commuting. Riders book a seat ahead of time on a trip a verified driver is already making. The app and the website are built around that one idea.",
    made: ["Rider and driver app", "Website", "Illustrations"],
    url: "https://comuta.com.ng/",
  },
  {
    slug: "emilyville",
    name: "Emily Ville Estate",
    kind: "Website",
    bg: "#A8604D",
    dark: true,
    line: "New homes, prices up front, a visit one tap away.",
    about: "Emily Ville is a gated, seven-hectare estate. The site shows the homes, the plan and the streets between them, then makes it easy to come and see.",
    made: ["Website design and build", "Homes and estate plan", "Visit booking"],
    url: "https://emilyville.com.ng/",
  },
  {
    slug: "strike",
    name: "Strike",
    kind: "Brand identity · Apparel · E-commerce",
    bg: "#A3A39D",
    dark: false,
    line: "Heavyweight streetwear, built for concrete.",
    about: "A clothing label with a hard edge. The wordmark, the apparel graphics and an online store that feels like the clothes.",
    made: ["Wordmark", "Apparel graphics", "E-commerce website"],
    url: "https://strike.greenestudios.org/",
  },
  {
    slug: "ta",
    name: "TA",
    kind: "E-commerce website",
    bg: "#5D402C",
    dark: true,
    line: "Sweatpants and shorts, cut wide.",
    about: "A store for wide-leg sweatpants and fleece shorts, delivered across Nigeria. Pick a colour and the whole screen changes with it. Buy from the cart, or order on WhatsApp.",
    made: ["Website design and build", "Product pages", "WhatsApp ordering"],
    url: "https://ta.greenestudios.org/",
  },
  {
    slug: "adetayo",
    name: "Adetayo Studios",
    kind: "Website",
    bg: "#F0BE12",
    dark: false,
    line: "An artist's studio, hung like an exhibition.",
    about: "Portraits in red, violet and gold, on a site that gets out of their way. The work comes first, then the process, then the artist.",
    made: ["Website design and build", "Gallery", "Studio journal"],
    url: "https://adetayo.greenestudios.org/",
  },
  {
    slug: "roar",
    name: "Roar",
    kind: "App design",
    bg: "#43105A",
    dark: true,
    concept: true,
    note: "This is a concept for the hackathon, not an app you can download.",
    line: "Every fan is another angle.",
    about: "An idea for a hackathon by the Premier League in partnership with Microsoft. Fans film the match from their seats; Roar would sort those clips into moments, add games to play while you watch, and let you call for help from your section.",
    made: ["App design", "Brand", "Games and leaderboards"],
  },
  {
    slug: "crypto-with-shola",
    name: "Crypto with Shola",
    kind: "Brand · Website",
    bg: "#F2643A",
    dark: false,
    line: "Live trading and mentorship, without the hype.",
    about: "A crypto educator's home online: lessons, signals and a community to join. Warm, plain and easy to trust.",
    made: ["CWS mark", "Website", "Membership pages"],
    url: "https://shola.greenestudios.org/",
  },
  {
    slug: "phay",
    name: "Phay Shot It",
    kind: "Website",
    bg: "#6E7A4A",
    dark: true,
    line: "A photographer's site where every picture gets the whole screen.",
    about: "Portraits, moments, culture and style. The pictures run edge to edge and the words stay small, so nothing competes with the faces.",
    made: ["Website design and build", "Photo stories", "Booking"],
    url: "https://phay.greenestudios.org/",
  },
  {
    slug: "payvault",
    name: "PayVault",
    kind: "Brand identity · Website",
    bg: "#0F6B4B",
    dark: true,
    concept: true,
    line: "A secure fintech brand that looks as safe as it is.",
    about: "Payments that keep working when the network does not. A shield mark, a strict type system and a site built around trust.",
    made: ["Logo", "Website design", "Brand applications"],
    url: "https://payvault.greenestudios.org/",
  },
  {
    slug: "couchlight",
    name: "Couchlight",
    kind: "Product · Browser extension · Website",
    bg: "#C22347",
    dark: true,
    line: "Different rooms. Same film.",
    about: "Press play once and it plays for everyone, with chat, reactions and video calls beside it. No account, no ads and no paid version.",
    made: ["Web app", "Browser extension", "Brand"],
    url: "https://couchlight.abeladigun11.workers.dev/",
  },
  {
    slug: "teedan",
    name: "Tee-Dan",
    kind: "Website",
    bg: "#8FB9D6",
    dark: false,
    line: "Solar and backup power, by day and by night.",
    about: "One switch turns the page from day to night and shows what the system does for you. Then it works out what your own home or business needs.",
    made: ["Website design and build", "Day and night mode", "Assessment tool"],
    url: "https://teedan.greenestudios.org/",
  },
  {
    slug: "safe",
    name: "S.A.F.E.",
    kind: "Product design · Web app · Mobile app",
    bg: "#DDD8D0",
    dark: false,
    line: "A safety dashboard and SOS app, built for quick decisions.",
    about: "Security teams watch the dashboard; people in trouble press one button on their phone. Both had to be clear under pressure.",
    made: ["Web dashboard", "Mobile SOS app", "Design system"],
    url: "https://safe-kwasu.vercel.app/",
  },
  {
    slug: "sentry",
    name: "Sentry",
    kind: "Product design · Web app",
    bg: "#5B6470",
    dark: true,
    line: "Built in one night. First place.",
    about: "An AI safety platform that reads incident reports, sorts them by urgency and helps people respond. It won Build with Gemma in 2026.",
    made: ["Product design", "Web dashboard", "Mobile SOS"],
    url: "https://sentry-7r67.onrender.com",
  },
  {
    slug: "olabisi",
    name: "Olabisi Adigun",
    kind: "Website",
    bg: "#2B47E0",
    dark: true,
    line: "Designs it. Builds it.",
    about: "The founder's own site: the work, how the decisions get made, and a way to ask about both.",
    made: ["Website design and build", "Writing"],
    url: "https://olabisiadigun.xyz/",
  },
  {
    slug: "greene",
    name: "Greene Studios",
    kind: "Brand identity",
    bg: "#D9B02B",
    dark: false,
    line: "Our own identity: the runner, the type and the posts.",
    about: "The studio's own brand: the running mark with the clover pen, Montserrat, the greens and Clover Yellow, and the posts and guide that carry them.",
    made: ["Logo and runner", "Social posts", "Brand guide"],
  },
  {
    slug: "haulta",
    name: "Haulta",
    kind: "Website",
    bg: "#F2B21B",
    dark: false,
    concept: true,
    line: "Big loads, light work.",
    about: "A website for a company that sells pallet trucks, stackers and forklifts. You start with the job, not the name of the machine, and it narrows things down to the right one.",
    made: ["Logo and colours", "Website design", "Machine finder", "Picture style"],
    note: "Haulta and the people in its pictures are made up: this is a concept, not a client project.",
  },
  {
    slug: "redwhale",
    name: "Red Whale",
    kind: "Hero section redesign",
    bg: "#17573C",
    dark: true,
    concept: true,
    line: "Gifts worth unwrapping.",
    note: "Red Whale is a real store with its own site. We redesigned only the first section of its home page, as a concept; the live site isn't our work.",
    about: "A festive opening for a gadget store's home page. Pick who you're shopping for and the wrapping paper opens on the right gift.",
    made: ["Hero section", "Gift finder"],
    url: "https://www.redwhale.ng/",
    urlLabel: "See the store's live site",
  },
  {
    slug: "bloom",
    name: "Bloom",
    kind: "Brand identity · Healthcare",
    bg: "#1C6E78",
    dark: true,
    concept: true,
    line: "Care that keeps up with you.",
    about: "People open healthcare software on their worst day. Large type, big touch targets, and colour that never carries meaning on its own.",
    made: ["Brand system", "Website design"],
  },
  {
    slug: "luminary",
    name: "Luminary",
    kind: "Brand identity · Analytics",
    bg: "#2D5BE3",
    dark: true,
    concept: true,
    line: "Every number, one keystroke away.",
    about: "Analytics for the person who has the tool open for eight hours, not eight minutes. Neutral graphite, so the data is the only thing with colour.",
    made: ["Brand system", "Website design"],
  },
  {
    slug: "vera",
    name: "Vera",
    kind: "Brand identity · Skin and bath",
    bg: "#CDB899",
    dark: false,
    concept: true,
    line: "Made from things you can name.",
    about: "A palette taken from clay, sand and moss, one serif given room to breathe, and nothing on the page that snaps.",
    made: ["Brand system", "Website design"],
  },
];

const files = Object.keys(IMAGE_DIMS);
// pictures are cached for a week by name, so redone ones move to a new folder
const FOLDER: Record<string, string> = { greene: "greene-org", sentry: "sentry-2", adetayo: "adetayo-4", strike: "strike-2", haulta: "haulta-2" };
const folder = (slug: string) => FOLDER[slug] ?? slug;
const found = (slug: string, name: RegExp) => files.filter((f) => f.startsWith(`/images/real/${folder(slug)}/`) && name.test(f)).sort();

export const PROJECTS: Project[] = ENTRIES.map((p) => ({
  ...p,
  wide: `/images/real/${folder(p.slug)}/wide.webp`,
  tall: `/images/real/${folder(p.slug)}/tall.webp`,
  pics: [...found(p.slug, /\/\d+\.webp$/), ...found(p.slug, /\/live-mobile(-\d+)?\.webp$/)],
  screens: [...found(p.slug, /\/live-desktop(-\d+)?\.webp$/), ...found(p.slug, /\/s\d+\.webp$/)],
}));

export const PROJECTS_BY_SLUG: Record<string, Project | undefined> = Object.fromEntries(PROJECTS.map((p) => [p.slug, p]));

/** What it is, with concepts marked. */
export const kindOf = (p: Project) => (p.concept ? `${p.kind} · Concept` : p.kind);

/** Text colour that reads on the project's own colour. */
export const inkOf = (p: Project) => (p.dark ? "#fafaf7" : "#141414");

/** Another landscape cover for the home page strip, where the cards are smaller than a full-width cover. */
const STRIP_COVER: Record<string, string> = { asaph: "/images/real/asaph/15.webp" };

/** The projects in the home page marquee, in order. */
export const FEATURED = ["aipal", "asaph", "comuta", "adetayo", "emilyville", "roar", "ta", "phay", "redwhale", "strike", "crypto-with-shola"].map(
  (s): Project => ({ ...PROJECTS_BY_SLUG[s]!, wide: STRIP_COVER[s] ?? PROJECTS_BY_SLUG[s]!.wide }),
);
