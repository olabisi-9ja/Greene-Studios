import { FORM_KEY } from "./site";

/** A project brief from the contact form: how it's checked, written out and sent. */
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

/** The longest each typed answer can be. */
export const LIMITS = { name: 120, email: 200, company: 120, message: 5000 };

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

/**
 * Emails a brief to us through Web3Forms, straight from the browser (their free
 * plan doesn't take requests from servers). True only once they've accepted it.
 */
export async function sendBrief(b: Brief): Promise<boolean> {
  const body = new FormData();
  for (const [k, v] of Object.entries({
    access_key: FORM_KEY,
    subject: briefSubject(b),
    from_name: "Greene Studios website",
    name: b.name,
    // replies go here
    email: b.email.trim(),
    company: b.company || "Not given",
    looking_for: b.type,
    budget: b.budget,
    timeline: b.timeline,
    message: b.message,
  }))
    body.append(k, v);
  try {
    const res = await fetch("https://api.web3forms.com/submit", { method: "POST", body, signal: AbortSignal.timeout(15000) });
    const said = (await res.json()) as { success?: boolean };
    return res.ok && said.success === true;
  } catch {
    return false;
  }
}
