"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { useSearchParams } from "next/navigation";
import { briefSubject, briefText, hasDetails, LIMITS, type Brief } from "@/lib/brief";
import { BRAND } from "@/lib/data";
import { PACKAGES, type PackageId } from "@/lib/offer";
import { useCurrency } from "@/lib/context/CurrencyContext";

/**
 * Project brief, one question at a time: what, budget, timeline, details. Arriving from
 * /pricing or the /start quiz with ?package= preselects the first answer and
 * skips ahead to budget. Sending posts the brief to /api/brief, which emails
 * it to us; if that fails, the visitor can send it from their own email app or
 * copy it.
 */
type TypeId = PackageId | "other";

const TYPES: { id: TypeId; label: string }[] = [
  ...PACKAGES.map((p) => ({ id: p.id as TypeId, label: p.name })),
  { id: "other", label: "Something else" },
];

/** USD amounts in braces are shown in the visitor's currency */
const BUDGETS = ["Under {500}", "{500} to {1000}", "{1000} to {3000}", "{3000} or more", "A monthly amount", "Not sure yet"];
const TIMELINES = ["Within a month", "In 1 to 3 months", "In 3 months or more", "Flexible"];

type Answers = {
  type: TypeId | "";
  budget: string;
  timeline: string;
  name: string;
  email: string;
  company: string;
  message: string;
};

const EMPTY: Answers = { type: "", budget: "", timeline: "", name: "", email: "", company: "", message: "" };

const STEPS = ["What", "Budget", "Timeline", "Details"];

const field =
  "w-full border-0 border-b-2 border-white/30 bg-transparent px-0 py-3 text-title text-white placeholder:text-white/40 focus:border-[var(--logo)] focus:outline-none";

function readPackage(raw: string | null): TypeId | "" {
  return PACKAGES.some((p) => p.id === raw) ? (raw as PackageId) : "";
}

function Choices({
  name,
  options,
  value,
  onPick,
}: {
  name: string;
  options: { id: string; label: string }[];
  value: string;
  onPick: (id: string) => void;
}) {
  return (
    <div className="mt-10 space-y-5">
      {options.map((o) => {
        const on = value === o.id;
        return (
          <label key={o.id} className="group flex cursor-pointer items-center gap-5 text-title leading-snug">
            <input type="radio" name={name} checked={on} onChange={() => onPick(o.id)} className="peer sr-only" />
            <span
              aria-hidden="true"
              className={`grid size-7 shrink-0 place-items-center border-2 transition-colors peer-focus-visible:outline peer-focus-visible:outline-2 peer-focus-visible:outline-offset-2 ${
                on ? "border-[var(--logo)] bg-[var(--logo)]" : "border-white/40 group-hover:border-white"
              }`}
            >
              {on && <span className="size-2.5 bg-[#141414]" />}
            </span>
            <span className={on ? "text-white" : "text-white/80"}>{o.label}</span>
          </label>
        );
      })}
    </div>
  );
}

export default function ProjectIntake() {
  const params = useSearchParams();
  const preset = readPackage(params.get("package"));

  const [answers, setAnswers] = useState<Answers>({ ...EMPTY, type: preset });
  const [step, setStep] = useState(preset ? 1 : 0);
  const { money } = useCurrency();
  const priced = (label: string) => label.replace(/\{(\d+)\}/g, (_, usd: string) => money(Number(usd)));
  const [status, setStatus] = useState<"open" | "sending" | "sent" | "failed">("open");
  const done = status === "sent" || status === "failed";
  // people never see this field, so anything in it came from a bot
  const trap = useRef<HTMLInputElement>(null);
  const [copied, setCopied] = useState(false);

  // Each answer swaps in a block of another height. On a phone that can leave its
  // start (the question, or "Got it") off the screen: bring it back.
  const top = useRef<HTMLElement | null>(null);
  const shown = useRef(`${step}${done}`);
  useEffect(() => {
    if (shown.current === `${step}${done}`) return;
    shown.current = `${step}${done}`;
    const el = top.current;
    if (!el) return;
    const y = el.getBoundingClientRect().top;
    if (y >= 0 && y < window.innerHeight * 0.3) return;
    const clear = 140; // the round buttons at the top of the screen
    const to = y + window.scrollY - clear;
    // jump: on touch screens the smooth scroller doesn't know where the finger left the page
    if (window.__lenis) window.__lenis.scrollTo(to, { immediate: true, force: true });
    else window.scrollTo(0, to);
  }, [step, done]);

  const set = <K extends keyof Answers>(key: K, value: Answers[K]) => setAnswers((a) => ({ ...a, [key]: value }));

  const valid = [
    answers.type !== "",
    answers.budget !== "",
    answers.timeline !== "",
    hasDetails(answers),
  ];

  const typeLabel = TYPES.find((t) => t.id === answers.type)?.label ?? "";

  const brief = useMemo<Brief>(() => ({ ...answers, type: typeLabel }), [answers, typeLabel]);
  const text = briefText(brief);
  const mailto = `mailto:${BRAND.email}?subject=${encodeURIComponent(briefSubject(brief))}&body=${encodeURIComponent(text)}`;

  const send = async () => {
    setStatus("sending");
    try {
      const res = await fetch("/api/brief", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ ...brief, website: trap.current?.value ?? "" }),
        signal: AbortSignal.timeout(15000),
      });
      setStatus(res.ok ? "sent" : "failed");
    } catch {
      setStatus("failed");
    }
  };

  const copy = async () => {
    try {
      await navigator.clipboard.writeText(text);
      setCopied(true);
      setTimeout(() => setCopied(false), 2500);
    } catch {
      /* clipboard blocked; the brief is on screen to select */
    }
  };

  if (done) {
    const ok = status === "sent";
    const primary = "inline-flex h-12 items-center rounded-[4px] bg-[var(--logo)] px-6 font-semibold text-[#141414]";
    const outline = "inline-flex h-12 items-center rounded-[4px] border border-white px-6 font-semibold";
    return (
      <div aria-live="polite" ref={(el) => void (top.current = el)}>
        <p className="font-mono text-sm text-white/70">{ok ? "Brief sent" : "Not sent yet"}</p>
        <h2 className="mt-3 text-display font-semibold leading-[1.02] tracking-[-0.04em] text-white">
          {ok ? "Got it. We'll be in touch." : "That didn't go through."}
        </h2>
        <p className="mt-4 max-w-[52ch] text-base text-white/70">
          {ok ? (
            <>We&apos;ll reply to {answers.email.trim()} within hours, always within one working day. Here&apos;s what you sent.</>
          ) : (
            <>
              Your brief is safe below. Send it from your own email app, or copy it and email it to{" "}
              <a href={`mailto:${BRAND.email}`} className="text-white underline underline-offset-4">
                {BRAND.email}
              </a>
              .
            </>
          )}
        </p>
        <pre className="mt-8 max-h-72 overflow-auto whitespace-pre-wrap rounded-[4px] border border-white/20 p-5 font-mono text-sm leading-relaxed text-white/70">
          {text}
        </pre>
        <div className="mt-8 flex flex-wrap gap-3">
          {!ok && (
            <a href={mailto} className={primary}>
              Open in email
            </a>
          )}
          <button type="button" onClick={copy} className={outline}>
            {copied ? "Copied" : "Copy brief"}
          </button>
          <button
            type="button"
            onClick={() => {
              if (ok) {
                setAnswers(EMPTY);
                setStep(0);
              }
              setStatus("open");
            }}
            className="inline-flex h-12 items-center px-2 font-semibold text-white/70 underline-offset-4 hover:underline"
          >
            {ok ? "Send another" : "Back to the form"}
          </button>
        </div>
        {ok && (
          <a href="/gallery" className="mt-12 inline-flex items-center gap-2 text-base font-semibold text-white underline-offset-4 hover:underline">
            While you wait, see all our work <span aria-hidden="true">→</span>
          </a>
        )}
      </div>
    );
  }

  const last = STEPS.length - 1;

  return (
    <form
      ref={(el) => void (top.current = el)}
      onSubmit={(e) => {
        e.preventDefault();
        if (status === "sending") return;
        if (step === last) {
          if (valid[step]) void send();
        } else if (valid[step]) {
          setStep((s) => s + 1);
        }
      }}
    >
      <div className="mb-10">
        <div
          className="h-[3px] w-full bg-white/15"
          role="progressbar"
          aria-label="Brief progress"
          aria-valuemin={0}
          aria-valuemax={STEPS.length}
          aria-valuenow={step}
        >
          <div
            className="h-full bg-[var(--logo)] transition-[width] duration-500"
            style={{ width: `${((step + 1) / STEPS.length) * 100}%` }}
          />
        </div>
      </div>

      {step === 0 && (
        <fieldset className="m-0 border-0 p-0">
          <legend className="text-display font-semibold leading-[1.02] tracking-[-0.04em] text-white">
            What do you need?
          </legend>
          <Choices name="type" options={TYPES} value={answers.type} onPick={(id) => set("type", id as TypeId)} />
        </fieldset>
      )}

      {step === 1 && (
        <fieldset className="m-0 border-0 p-0">
          <legend className="text-display font-semibold leading-[1.02] tracking-[-0.04em] text-white">
            What budget are you working with?
          </legend>
          {preset && answers.type === preset && (
            <p className="mt-3 text-white/60">
              For {typeLabel}.{" "}
              <button type="button" onClick={() => setStep(0)} className="underline underline-offset-4 hover:text-white">
                Change
              </button>
            </p>
          )}
          <Choices
            name="budget"
            options={BUDGETS.map((b) => ({ id: priced(b), label: priced(b) }))}
            value={answers.budget}
            onPick={(id) => set("budget", id)}
          />
        </fieldset>
      )}

      {step === 2 && (
        <fieldset className="m-0 border-0 p-0">
          <legend className="text-display font-semibold leading-[1.02] tracking-[-0.04em] text-white">
            When do you want to start?
          </legend>
          <Choices
            name="timeline"
            options={TIMELINES.map((t) => ({ id: t, label: t }))}
            value={answers.timeline}
            onPick={(id) => set("timeline", id)}
          />
        </fieldset>
      )}

      {step === 3 && (
        <fieldset className="m-0 border-0 p-0">
          <legend className="text-display font-semibold leading-[1.02] tracking-[-0.04em] text-white">
            Tell us about it.
          </legend>
          <p className="mt-3 text-white/60">A few lines is enough.</p>
          <div className="mt-8 grid gap-5 sm:grid-cols-2">
            <label className="block">
              <span className="block text-sm text-white/60">Name</span>
              <input className={field} value={answers.name} onChange={(e) => set("name", e.target.value)} maxLength={LIMITS.name} autoComplete="name" required />
            </label>
            <label className="block">
              <span className="block text-sm text-white/60">Email</span>
              <input
                type="email"
                maxLength={LIMITS.email}
                className={field}
                value={answers.email}
                onChange={(e) => set("email", e.target.value)}
                autoComplete="email"
                required
              />
            </label>
            <label className="block sm:col-span-2">
              <span className="block text-sm text-white/60">Company (optional)</span>
              <input className={field} value={answers.company} onChange={(e) => set("company", e.target.value)} maxLength={LIMITS.company} autoComplete="organization" />
            </label>
            <label className="block sm:col-span-2">
              <span className="block text-sm text-white/60">What are you building?</span>
              <textarea
                rows={5}
                maxLength={LIMITS.message}
                className={`${field} resize-none`}
                value={answers.message}
                onChange={(e) => set("message", e.target.value)}
                placeholder="The goal, who it's for, and what a good result looks like."
                required
              />
            </label>
          </div>
          <input ref={trap} type="text" name="website" tabIndex={-1} autoComplete="off" aria-hidden="true" className="hidden" />
        </fieldset>
      )}

      <button
        type="submit"
        disabled={!valid[step] || status === "sending"}
        className="mt-12 flex h-14 w-full items-center justify-center bg-[var(--logo)] text-base font-semibold text-[#141414] transition-opacity disabled:cursor-not-allowed disabled:opacity-35"
      >
        {status === "sending" ? "Sending…" : step === last ? "Send" : "Next"}
      </button>
      {step > 0 && status !== "sending" && (
        <button type="button" onClick={() => setStep((s) => s - 1)} className="mt-5 text-white/60 underline-offset-4 hover:text-white hover:underline">
          Back
        </button>
      )}
    </form>
  );
}
