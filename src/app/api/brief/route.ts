import { briefSubject, briefText, hasDetails, LIMITS, type Brief } from "@/lib/brief";
import { EMAIL } from "@/lib/site";

/**
 * Emails a brief from the contact form to the studio, through Resend.
 * Settings (see .env.example): RESEND_API_KEY, and optionally BRIEF_FROM and
 * BRIEF_TO. Without a key, or if sending fails, it answers with an error and
 * the form offers the visitor's own email app instead, so no brief is lost
 * silently. The visitor is never emailed from here, so it can't be used to
 * send mail to strangers.
 */
const no = (status: number, error: string) => Response.json({ error }, { status });

/** A plain, trimmed answer; one line unless it's the message. Null if it's missing or too long. */
function read(body: Record<string, unknown>, key: keyof Brief): string | null {
  const v = body[key];
  if (typeof v !== "string") return null;
  const text = (key === "message" ? v : v.replace(/\s+/g, " ")).trim();
  return text.length > LIMITS[key] ? null : text;
}

export async function POST(req: Request) {
  // browsers say where a form post came from: only ours counts
  const site = req.headers.get("sec-fetch-site");
  if (site && site !== "same-origin") return no(403, "origin");

  const body = (await req.json().catch(() => null)) as Record<string, unknown> | null;
  if (!body || typeof body !== "object") return no(400, "invalid");

  // a field people can't see: only bots fill it in, and they're told it worked
  if (body.website) return Response.json({ ok: true });

  const brief = {} as Brief;
  for (const key of Object.keys(LIMITS) as (keyof Brief)[]) {
    const v = read(body, key);
    if (v === null) return no(400, "invalid");
    brief[key] = v;
  }
  if (!brief.type || !brief.budget || !brief.timeline || !hasDetails(brief)) return no(400, "invalid");

  const key = process.env.RESEND_API_KEY;
  if (!key) {
    console.error("brief: RESEND_API_KEY is not set, so the contact form can't send");
    return no(503, "unavailable");
  }

  try {
    const res = await fetch("https://api.resend.com/emails", {
      method: "POST",
      headers: { Authorization: `Bearer ${key}`, "Content-Type": "application/json" },
      body: JSON.stringify({
        from: process.env.BRIEF_FROM || `Greene Studios website <${EMAIL}>`,
        to: [process.env.BRIEF_TO || EMAIL],
        reply_to: brief.email,
        subject: briefSubject(brief),
        text: briefText(brief),
      }),
      signal: AbortSignal.timeout(8000),
    });
    if (res.ok) return Response.json({ ok: true });
    console.error("brief: Resend refused it", res.status, await res.text());
  } catch (e) {
    console.error("brief: couldn't reach Resend", e);
  }
  return no(502, "unsent");
}
