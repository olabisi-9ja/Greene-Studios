/** A project brief from the contact form: checked and written out the same way in the browser and on the server. */
export type Brief = {
  /** What they need, as shown on the form, e.g. "Website". */
  type: string;
  budget: string;
  timeline: string;
  name: string;
  email: string;
  company: string;
  message: string;
};

/** The longest each answer can be. */
export const LIMITS: Record<keyof Brief, number> = { type: 60, budget: 80, timeline: 60, name: 120, email: 200, company: 120, message: 5000 };

export const isEmail = (v: string) => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v.trim());

/** Name, email and message are what a reply needs. */
export const hasDetails = (b: Pick<Brief, "name" | "email" | "message">) =>
  b.name.trim() !== "" && isEmail(b.email) && b.message.trim().length >= 10;

export const briefSubject = (b: Brief) => `Brief: ${b.type} for ${b.company || b.name}`;

export const briefText = (b: Brief) =>
  [
    `Brief from ${b.name}${b.company ? `, ${b.company}` : ""}`,
    "",
    `Looking for: ${b.type}`,
    `Budget: ${b.budget}`,
    `Timeline: ${b.timeline}`,
    "",
    b.message,
    "",
    `Reply to: ${b.name} <${b.email}>`,
  ].join("\n");
