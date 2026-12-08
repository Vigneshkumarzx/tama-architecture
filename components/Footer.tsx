"use client";

import { useId, useRef, useState, type FormEvent } from "react";
import { useLenis } from "@/components/SmoothScrollProvider";

const mono = "font-mono text-[11px] leading-none tracking-[0.08em] uppercase";

const STUDIO = {
  name: "TAMA ARCHITECTURES",
  coordinates: "11.2333° N, 77.1000° E",
  address: ["6/1999G11, Sri Srinivasa Complex", "Mayilkal, Annur", "Coimbatore - 641653"],
  established: "Est. 2016",
  whatsappDisplay: "+91 96558 59595",
  whatsappNumber: "919655859595", // wa.me format: country code + number, digits only
  phoneDisplay: "+91 96003 65797",
  phoneTel: "+919600365797",
  email: "tama.architectures711@gmail.com",
  instagramHandle: "@tama_architectures",
  instagramUrl: "https://instagram.com/tama_architectures",
};

const whatsappUrl = (text?: string) =>
  `https://wa.me/${STUDIO.whatsappNumber}${text ? `?text=${encodeURIComponent(text)}` : ""}`;

const formatArea = (raw: string) => Number(raw.replace(/,/g, "")).toLocaleString("en-IN");

function buildInquiry(f: Fields, ref: string) {
  return [
    `${STUDIO.name} — Project Inquiry`,
    `Ref: ${ref}`,
    "",
    `Name: ${f.name.trim()}`,
    `Contact: ${f.contact.trim()}`,
    `Site location: ${f.site.trim()}`,
    `Plot area: ${formatArea(f.area)} sq.ft`,
    `Typology: ${f.typology}`,
    "",
    "Brief:",
    f.brief.trim(),
  ].join("\n");
}

// Static: `new Date()` during render breaks Cache Components prerendering. Bump yearly.
const COPYRIGHT_YEAR = 2026;

const TYPOLOGIES =["Residential", "Industrial", "Commercial", "Turnkey"] as const;
type TypologyOption = (typeof TYPOLOGIES)[number];

interface Fields {
  name: string;
  contact: string;
  site: string;
  area: string;
  typology: TypologyOption | "";
  brief: string;
}
type FieldKey = keyof Fields;
type Errors = Partial<Record<FieldKey, string>>;

const EMPTY: Fields = { name: "", contact: "", site: "", area: "", typology: "", brief: "" };
const BRIEF_MAX = 1200;
const FIELD_ORDER: FieldKey[] = ["name", "contact", "site", "area", "typology", "brief"];

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

function validate(f: Fields): Errors {
  const e: Errors = {};
  if (f.name.trim().length < 2) e.name = "Enter the client or organisation name.";

  const contact = f.contact.trim();
  const digits = contact.replace(/[\s()+-]/g, "");
  const isPhone = /^\d{10,13}$/.test(digits);
  if (!EMAIL_RE.test(contact) && !isPhone) e.contact = "Enter an email or a 10-digit phone number.";

  if (f.site.trim().length < 3) e.site = "Enter the site town or locality.";

  const area = Number(f.area.replace(/,/g, ""));
  if (!f.area.trim()) e.area = "Enter the plot area in sq.ft.";
  else if (!Number.isFinite(area) || area < 100 || area > 5_000_000)
    e.area = "Use a plot area between 100 and 5,000,000 sq.ft.";

  if (!f.typology) e.typology = "Select a typology.";

  const brief = f.brief.trim();
  if (brief.length < 20) e.brief = "Describe the brief in at least 20 characters.";
  else if (brief.length > BRIEF_MAX) e.brief = `Keep the brief under ${BRIEF_MAX} characters.`;

  return e;
}

const makeRef = () =>
  `ARCH-${new Date().getFullYear()}-${String(Math.floor(1000 + Math.random() * 9000))}`;

/* ------------------------------------------------------------------ */

function Field({
  id,
  label,
  error,
  className = "",
  children,
}: {
  id: string;
  label: string;
  error?: string;
  className?: string;
  children: React.ReactNode;
}) {
  return (
    <div className={className}>
      <label htmlFor={id} className={`block text-limestone/60 ${mono}`}>
        {label}
      </label>
      {children}
      <p id={`${id}-error`} className={`mt-2 min-h-[11px] text-brass ${mono}`}>
        {error}
      </p>
    </div>
  );
}

const inputClass =
  "mt-3 block w-full rounded-none border-0 border-b border-limestone/25 bg-transparent px-0 py-2.5 text-[15px] text-limestone placeholder:text-limestone/30 outline-none transition-colors duration-200 ease-arch focus:border-brass aria-[invalid=true]:border-brass";

function ConsultationForm() {
  const uid = useId();
  const fid = (k: string) => `${uid}-${k}`;
  const [fields, setFields] = useState<Fields>(EMPTY);
  const [touched, setTouched] = useState<Partial<Record<FieldKey, boolean>>>({});
  const [submitted, setSubmitted] = useState<{ ref: string; fields: Fields; url: string } | null>(
    null,
  );
  const formRef = useRef<HTMLFormElement>(null);
  const confirmRef = useRef<HTMLHeadingElement>(null);

  const errors = validate(fields);
  const shown = (k: FieldKey) => (touched[k] ? errors[k] : undefined);

  const set = (k: FieldKey) => (value: string) => setFields((f) => ({ ...f, [k]: value }));
  const touch = (k: FieldKey) => () => setTouched((t) => ({ ...t, [k]: true }));

  const aria = (k: FieldKey) => ({
    "aria-invalid": Boolean(shown(k)),
    "aria-describedby": `${fid(k)}-error`,
  });

  const onSubmit = (e: FormEvent) => {
    e.preventDefault();
    setTouched(Object.fromEntries(FIELD_ORDER.map((k) => [k, true])));
    const firstInvalid = FIELD_ORDER.find((k) => errors[k]);
    if (firstInvalid) {
      const el = formRef.current?.querySelector<HTMLElement>(`[data-field="${firstInvalid}"]`);
      el?.focus();
      return;
    }
    // Hand the formatted brief to WhatsApp; the client still presses send there.
    // Opened synchronously inside the submit gesture so popup blockers allow it.
    const ref = makeRef();
    const url = whatsappUrl(buildInquiry(fields, ref));
    window.open(url, "_blank", "noopener,noreferrer");
    setSubmitted({ ref, fields, url });
    requestAnimationFrame(() => confirmRef.current?.focus());
  };

  const reset = () => {
    setFields(EMPTY);
    setTouched({});
    setSubmitted(null);
  };

  if (submitted) {
    const f = submitted.fields;
    return (
      <div className="rounded-none border border-limestone/20 p-6 md:p-10" aria-live="polite">
        <p className={`text-brass ${mono}`}>
          Dossier transmitted to WhatsApp — Ref #{submitted.ref}
        </p>
        <h3
          ref={confirmRef}
          tabIndex={-1}
          className="mt-8 font-serif text-4xl leading-[1] tracking-[-0.03em] outline-none md:text-5xl"
        >
          Brief ready, {f.name.trim().split(/\s+/)[0]}.
        </h3>
        <p className="mt-5 max-w-[46ch] text-[14px] leading-[1.6] text-limestone/70">
          Your brief is filled into a WhatsApp chat with the studio. Press send there to deliver
          it. If WhatsApp didn&rsquo;t open,{" "}
          <a
            href={submitted.url}
            target="_blank"
            rel="noopener noreferrer"
            className="text-limestone underline decoration-brass underline-offset-4"
          >
            open the chat again
          </a>
          .
        </p>
        <dl className="mt-10 border-t border-limestone/15">
          {[
            ["Site", f.site],
            ["Plot area", `${formatArea(f.area)} SQ.FT`],
            ["Typology", f.typology],
            ["Contact", f.contact],
          ].map(([k, v]) => (
            <div key={k} className="grid grid-cols-3 gap-4 border-b border-limestone/15 py-3">
              <dt className={`text-limestone/50 ${mono}`}>{k}</dt>
              <dd className="col-span-2 text-[14px]">{v}</dd>
            </div>
          ))}
        </dl>
        <button
          type="button"
          onClick={reset}
          className={`mt-10 rounded-none border border-limestone/40 px-5 py-3 text-limestone transition-[transform,border-color] duration-200 ease-arch hover:border-limestone active:scale-[0.98] focus-visible:outline-1 focus-visible:outline-offset-2 focus-visible:outline-brass ${mono}`}
        >
          Log another project
        </button>
      </div>
    );
  }

  return (
    <form
      ref={formRef}
      noValidate
      onSubmit={onSubmit}
      aria-labelledby={fid("title")}
      className="rounded-none border border-limestone/20 p-6 md:p-10"
    >
      <div className={`flex items-baseline justify-between border-b border-limestone/15 pb-4 ${mono}`}>
        <h3 id={fid("title")} className="text-limestone">
          Project consultation form
        </h3>
        <span className="text-limestone/40">Sheet C-01</span>
      </div>

      <div className="mt-8 grid grid-cols-1 gap-x-8 gap-y-6 md:grid-cols-2">
        <Field id={fid("name")} label="Client name" error={shown("name")}>
          <input
            id={fid("name")}
            data-field="name"
            type="text"
            autoComplete="name"
            value={fields.name}
            onChange={(e) => set("name")(e.target.value)}
            onBlur={touch("name")}
            className={inputClass}
            {...aria("name")}
          />
        </Field>

        <Field id={fid("contact")} label="Email / Phone" error={shown("contact")}>
          <input
            id={fid("contact")}
            data-field="contact"
            type="text"
            autoComplete="email"
            value={fields.contact}
            onChange={(e) => set("contact")(e.target.value)}
            onBlur={touch("contact")}
            className={inputClass}
            {...aria("contact")}
          />
        </Field>

        <Field id={fid("site")} label="Site location" error={shown("site")}>
          <input
            id={fid("site")}
            data-field="site"
            type="text"
            placeholder="e.g. Vadavalli, Coimbatore"
            value={fields.site}
            onChange={(e) => set("site")(e.target.value)}
            onBlur={touch("site")}
            className={inputClass}
            {...aria("site")}
          />
        </Field>

        <Field id={fid("area")} label="Plot area (sq.ft)" error={shown("area")}>
          <input
            id={fid("area")}
            data-field="area"
            type="text"
            inputMode="numeric"
            placeholder="e.g. 2,400"
            value={fields.area}
            onChange={(e) => set("area")(e.target.value.replace(/[^\d,]/g, ""))}
            onBlur={touch("area")}
            className={`${inputClass} tabular-nums`}
            {...aria("area")}
          />
        </Field>

        <fieldset className="md:col-span-2" aria-describedby={`${fid("typology")}-error`}>
          <legend className={`text-limestone/60 ${mono}`}>Typology</legend>
          <div className="mt-3 grid grid-cols-2 border-t border-l border-limestone/25 sm:grid-cols-4">
            {TYPOLOGIES.map((t, i) => (
              <label
                key={t}
                className={`relative cursor-pointer border-r border-b border-limestone/25 px-4 py-3.5 text-limestone/70 transition-colors duration-200 ease-arch hover:text-limestone has-[:checked]:bg-limestone has-[:checked]:text-ink has-[:focus-visible]:outline-1 has-[:focus-visible]:-outline-offset-2 has-[:focus-visible]:outline-brass ${mono}`}
              >
                <input
                  type="radio"
                  name={fid("typology")}
                  value={t}
                  data-field={i === 0 ? "typology" : undefined}
                  checked={fields.typology === t}
                  onChange={() => {
                    set("typology")(t);
                    touch("typology")();
                  }}
                  className="sr-only"
                />
                {t}
              </label>
            ))}
          </div>
          <p id={`${fid("typology")}-error`} className={`mt-2 min-h-[11px] text-brass ${mono}`}>
            {shown("typology")}
          </p>
        </fieldset>

        <Field id={fid("brief")} label="Brief" error={shown("brief")} className="md:col-span-2">
          <textarea
            id={fid("brief")}
            data-field="brief"
            rows={4}
            maxLength={BRIEF_MAX + 200}
            placeholder="Programme, number of floors, budget band, target start."
            value={fields.brief}
            onChange={(e) => set("brief")(e.target.value)}
            onBlur={touch("brief")}
            className={`${inputClass} resize-none`}
            {...aria("brief")}
          />
          <span className={`mt-2 block text-right text-limestone/40 tabular-nums ${mono}`}>
            {fields.brief.trim().length} / {BRIEF_MAX}
          </span>
        </Field>
      </div>

      <div className="mt-8 flex flex-col-reverse items-start gap-5 border-t border-limestone/15 pt-6 sm:flex-row sm:items-center sm:justify-between">
        <p className={`text-limestone/40 ${mono}`}>All fields required</p>
        <button
          type="submit"
          className={`group relative overflow-hidden rounded-none border border-limestone bg-limestone px-6 py-4 text-ink transition-transform duration-150 active:scale-[0.98] focus-visible:outline-1 focus-visible:outline-offset-2 focus-visible:outline-brass ${mono}`}
        >
          <span
            aria-hidden="true"
            className="absolute inset-0 origin-bottom scale-y-0 bg-brass transition-transform duration-300 ease-arch group-hover:scale-y-100"
          />
          <span className="relative">Send dossier via WhatsApp →</span>
        </button>
      </div>
    </form>
  );
}

/* ------------------------------------------------------------------ */

export default function Footer() {
  const lenis = useLenis();

  const backToTop = () => {
    const focusTop = () =>
      document.querySelector<HTMLElement>("header a")?.focus({ preventScroll: true });
    if (lenis) {
      lenis.scrollTo(0, { duration: 1.6, onComplete: focusTop });
    } else {
      const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
      window.scrollTo({ top: 0, behavior: reduce ? "auto" : "smooth" });
      focusTop();
    }
  };

  return (
    <footer
      id="contact"
      aria-labelledby="contact-title"
      className="scroll-mt-20 bg-ink text-limestone"
    >
      <div className="container-arch pt-28 pb-8 md:pt-40">
        {/* Section header — same 3/9 split and type scale as 02–04 */}
        <header className="grid grid-cols-4 gap-y-6 md:grid-cols-12">
          <p className={`col-span-4 pt-3 text-brass md:col-span-3 ${mono}`}>
            05 / Commission &amp; Inquiry
          </p>
          <h2
            id="contact-title"
            className="col-span-4 max-w-[18ch] font-serif text-5xl leading-[0.95] tracking-[-0.03em] md:col-span-9 md:text-7xl"
          >
            Initiate a Spatial &amp; Structural Dialogue
          </h2>
        </header>

        <div className="mt-20 grid grid-cols-4 gap-y-16 md:grid-cols-12">
          {/* Left — 5 cols */}
          <div className="col-span-4 flex flex-col md:col-span-5 md:pr-12">
            <dl className="border-t border-limestone/15">
              <div className="grid grid-cols-3 gap-4 border-b border-limestone/15 py-4">
                <dt className={`text-limestone/50 ${mono}`}>Coordinates</dt>
                <dd className={`col-span-2 ${mono}`}>{STUDIO.coordinates}</dd>
              </div>
              <div className="grid grid-cols-3 gap-4 border-b border-limestone/15 py-4">
                <dt className={`text-limestone/50 ${mono}`}>Studio</dt>
                <dd className="col-span-2 text-[14px] leading-[1.6]">
                  <address className="not-italic">
                    {STUDIO.address.map((line) => (
                      <span key={line} className="block">
                        {line}
                      </span>
                    ))}
                  </address>
                  <span className={`mt-2 block text-limestone/60 ${mono}`}>{STUDIO.established}</span>
                </dd>
              </div>
              {(
                [
                  ["WhatsApp", STUDIO.whatsappDisplay, whatsappUrl(), "opens WhatsApp in a new tab"],
                  ["Phone", STUDIO.phoneDisplay, `tel:${STUDIO.phoneTel}`, null],
                  ["Email", STUDIO.email, `mailto:${STUDIO.email}`, null],
                  ["Instagram", STUDIO.instagramHandle, STUDIO.instagramUrl, "opens Instagram in a new tab"],
                ] as const
              ).map(([label, text, href, newTabNote], i, rows) => (
                <div
                  key={label}
                  className={`grid grid-cols-3 gap-4 py-4 ${i < rows.length - 1 ? "border-b border-limestone/15" : ""}`}
                >
                  <dt className={`text-limestone/50 ${mono}`}>{label}</dt>
                  <dd className="col-span-2 min-w-0 text-[14px]">
                    <a
                      href={href}
                      {...(newTabNote ? { target: "_blank", rel: "noopener noreferrer" } : {})}
                      className="block w-fit max-w-full break-words underline decoration-limestone/30 underline-offset-4 transition-colors duration-200 ease-arch hover:decoration-brass"
                    >
                      {text}
                      {newTabNote && <span className="sr-only"> ({newTabNote})</span>}
                    </a>
                  </dd>
                </div>
              ))}
            </dl>
          </div>

          {/* Right — 7 cols */}
          <div className="col-span-4 md:col-span-7">
            <ConsultationForm />
          </div>
        </div>

        {/* Bottom bar */}
        <div
          className={`mt-28 grid grid-cols-1 gap-5 border-t border-limestone/15 pt-6 text-limestone/50 md:mt-40 md:grid-cols-12 md:items-center ${mono}`}
        >
          <p className="md:col-span-4">© {COPYRIGHT_YEAR} {STUDIO.name}</p>
          <p className="leading-[1.5] md:col-span-5">
            Drawings, areas and structural data shown are indicative and not for construction.
          </p>
          <div className="flex flex-wrap items-center gap-x-8 gap-y-3 md:col-span-3 md:justify-end">
            <button
              type="button"
              onClick={backToTop}
              className="min-h-11 text-limestone transition-[transform,color] duration-200 ease-arch hover:text-brass active:scale-[0.98] focus-visible:outline-1 focus-visible:outline-offset-4 focus-visible:outline-brass"
            >
              Back to elevation 0.00M ↑
            </button>
          </div>
        </div>
      </div>
    </footer>
  );
}
