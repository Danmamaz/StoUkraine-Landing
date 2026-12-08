"use client";

import { useEffect, useId, useRef, useState, type FormEvent, type KeyboardEvent, type ReactNode } from "react";
import { motion, useReducedMotion } from "framer-motion";
import { CheckCircle2, ChevronDown, Clock, Loader2 } from "lucide-react";
import type { LeadAudience, LeadFormContent, Product } from "@/content/types";
import { buttonClass } from "@/components/ui/buttonStyles";
import { submitLead } from "@/lib/lead";
import { cn, formatPhone, phoneDigits } from "@/lib/utils";
import { useLeadForm } from "./LeadFormContext";

type Props = {
  content: LeadFormContent;
  products: Pick<Product, "id" | "name" | "formLabel">[];
};

type Errors = Partial<Record<"firstName" | "lastName" | "phone" | "email", string>>;
type Status = "idle" | "sending" | "success" | "error";

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

const inputClass =
  "block w-full rounded-button border bg-sand px-4 text-[15px] text-ink placeholder:text-ink-muted/80 transition-colors focus:border-ink focus:bg-white focus:outline-none focus:ring-2 focus:ring-brand";

function Field({
  id,
  label,
  required,
  optionalHint,
  error,
  children,
}: {
  id: string;
  label: string;
  required?: boolean;
  optionalHint?: string;
  error?: string;
  children: ReactNode;
}) {
  // Label grows so inputs in a two-column row stay aligned when one label wraps
  return (
    <div className="flex flex-col">
      <label htmlFor={id} className="mb-2 block flex-1 text-[14px] font-semibold text-ink">
        {label}
        {required && <span className="text-danger"> *</span>}
        {!required && optionalHint && <span className="font-normal text-ink-muted"> {optionalHint}</span>}
      </label>
      {children}
      {error && (
        <p id={`${id}-error`} className="mt-1.5 text-[13px] font-medium text-danger">
          {error}
        </p>
      )}
    </div>
  );
}

const AUDIENCES: LeadAudience[] = ["client", "architect"];

/** Segmented «Клієнт / Архітектор» toggle (radio group, arrow keys move between options) */
function AudienceSwitch({ c, value, onChange }: { c: LeadFormContent; value: LeadAudience; onChange: (a: LeadAudience) => void }) {
  const reduce = useReducedMotion();
  const onKeyDown = (e: KeyboardEvent<HTMLDivElement>) => {
    if (!["ArrowLeft", "ArrowRight", "ArrowUp", "ArrowDown"].includes(e.key)) return;
    e.preventDefault();
    const next = AUDIENCES[(AUDIENCES.indexOf(value) + 1) % AUDIENCES.length];
    onChange(next);
    (e.currentTarget.querySelector(`[data-audience="${next}"]`) as HTMLElement | null)?.focus();
  };

  return (
    <div role="radiogroup" aria-label={c.audienceLabel} onKeyDown={onKeyDown} className="grid grid-cols-2 rounded-chip bg-sand-dark p-1">
      {AUDIENCES.map((a) => {
        const active = a === value;
        return (
          <button
            key={a}
            type="button"
            role="radio"
            aria-checked={active}
            tabIndex={active ? 0 : -1}
            data-audience={a}
            onClick={() => onChange(a)}
            className={cn(
              "relative min-h-11 rounded-chip px-4 text-[14.5px] font-semibold transition-colors duration-200",
              active ? "text-ink" : "text-ink-muted hover:text-ink",
            )}
          >
            {active && (
              <motion.span
                layoutId="audience-pill"
                aria-hidden
                transition={reduce ? { duration: 0 } : { type: "spring", stiffness: 500, damping: 38 }}
                className="absolute inset-0 rounded-chip bg-brand shadow-[0_1px_2px_rgba(35,31,32,0.15)]"
              />
            )}
            <span className="relative">{c.audiences[a].label}</span>
          </button>
        );
      })}
    </div>
  );
}

/**
 * One form, two modes switched at the top.
 * Client: first/last name*, phone* (+380 mask), e-mail, product, object type chips, notes.
 * Architect: name*, company, phone*, e-mail, object name, product, object type chips, comment.
 * «Купити» preselects the product; the architect CTAs switch the mode.
 */
export default function LeadForm({ content: c, products }: Props) {
  const { product, setProduct, audience, setAudience, focusRequest } = useLeadForm();
  const uid = useId();
  const ids = {
    firstName: `${uid}-first-name`,
    lastName: `${uid}-last-name`,
    company: `${uid}-company`,
    phone: `${uid}-phone`,
    email: `${uid}-email`,
    objectName: `${uid}-object-name`,
    product: `${uid}-product`,
    notes: `${uid}-notes`,
  };
  const isArchitect = audience === "architect";
  const mode = c.audiences[audience];

  const [firstName, setFirstName] = useState("");
  const [lastName, setLastName] = useState("");
  const [company, setCompany] = useState("");
  const [objectName, setObjectName] = useState("");
  const [objectTypes, setObjectTypes] = useState<string[]>([]);
  const [phone, setPhone] = useState("");
  const [email, setEmail] = useState("");
  const [notes, setNotes] = useState("");
  const [website, setWebsite] = useState("");
  const [errors, setErrors] = useState<Errors>({});
  const [touched, setTouched] = useState(false);
  const [status, setStatus] = useState<Status>("idle");
  const nameRef = useRef<HTMLInputElement>(null);

  // After «Купити» scrolls here, move focus to the first field without jumping the page
  useEffect(() => {
    if (!focusRequest) return;
    const t = setTimeout(() => nameRef.current?.focus({ preventScroll: true }), 600);
    return () => clearTimeout(t);
  }, [focusRequest]);

  const validate = (): Errors => {
    const e: Errors = {};
    if (firstName.trim().length < 2) e.firstName = c.fields.firstName.error;
    if (!isArchitect && lastName.trim().length < 2) e.lastName = c.fields.lastName.error;
    if (phoneDigits(phone).length !== 9) e.phone = c.fields.phone.error;
    if (email.trim() && !EMAIL_RE.test(email.trim())) e.email = c.fields.email.error;
    return e;
  };

  // Once the user tried to submit, errors update live as they fix the fields
  useEffect(() => {
    if (touched) setErrors(validate());
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [firstName, lastName, phone, email, touched, audience]);

  const onSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setTouched(true);
    const found = validate();
    setErrors(found);
    const firstInvalid = (["firstName", "lastName", "phone", "email"] as const).find((k) => found[k]);
    if (firstInvalid) {
      document.getElementById(ids[firstInvalid])?.focus();
      return;
    }
    setStatus("sending");
    try {
      const productName = products.find((p) => p.id === product)?.name;
      const res = await submitLead({
        audience,
        firstName: firstName.trim(),
        lastName: isArchitect ? undefined : lastName.trim(),
        company: (isArchitect && company.trim()) || undefined,
        phone: `+380${phoneDigits(phone)}`,
        email: email.trim() || undefined,
        objectName: (isArchitect && objectName.trim()) || undefined,
        product: productName,
        objectTypes: objectTypes.length ? objectTypes : undefined,
        notes: notes.trim() || undefined,
        website,
      });
      setStatus(res.ok ? "success" : "error");
    } catch {
      setStatus("error");
    }
  };

  const reset = () => {
    setFirstName("");
    setLastName("");
    setCompany("");
    setObjectName("");
    setObjectTypes([]);
    setPhone("");
    setEmail("");
    setNotes("");
    setProduct("");
    setErrors({});
    setTouched(false);
    setStatus("idle");
  };

  if (status === "success") {
    return (
      <div role="status" className="flex min-h-[420px] flex-col items-center justify-center text-center">
        <CheckCircle2 size={52} className="text-success" aria-hidden />
        <p className="mt-5 font-display text-[22px] font-extrabold text-ink">{c.success.title}</p>
        <p className="mt-2 max-w-sm text-ink-soft">{c.success.text}</p>
        <button type="button" onClick={reset} className={buttonClass("outline", "md", "mt-7")}>
          {c.success.again}
        </button>
      </div>
    );
  }

  const sending = status === "sending";
  const border = (key: keyof Errors) => (errors[key] ? "border-danger" : "border-line-strong/70");

  return (
    <form onSubmit={onSubmit} noValidate className="grid gap-5">
      <AudienceSwitch c={c} value={audience} onChange={setAudience} />

      <div>
        <p className="font-display text-[19px] font-extrabold leading-snug text-ink">{mode.title}</p>
        <p className="mt-1 text-small text-ink-muted">{c.requiredHint}</p>
      </div>

      <div className="grid gap-5 sm:grid-cols-2">
        <Field id={ids.firstName} label={c.fields.firstName.label} required error={errors.firstName}>
          <input
            ref={nameRef}
            id={ids.firstName}
            name="firstName"
            autoComplete="given-name"
            value={firstName}
            onChange={(e) => setFirstName(e.target.value)}
            aria-invalid={!!errors.firstName}
            aria-describedby={errors.firstName ? `${ids.firstName}-error` : undefined}
            className={cn(inputClass, "h-12", border("firstName"))}
          />
        </Field>

        {isArchitect ? (
          <Field id={ids.company} label={c.fields.company.label} optionalHint={c.optionalHint}>
            <input
              id={ids.company}
              name="company"
              autoComplete="organization"
              value={company}
              onChange={(e) => setCompany(e.target.value)}
              className={cn(inputClass, "h-12 border-line-strong/70")}
            />
          </Field>
        ) : (
          <Field id={ids.lastName} label={c.fields.lastName.label} required error={errors.lastName}>
            <input
              id={ids.lastName}
              name="lastName"
              autoComplete="family-name"
              value={lastName}
              onChange={(e) => setLastName(e.target.value)}
              aria-invalid={!!errors.lastName}
              aria-describedby={errors.lastName ? `${ids.lastName}-error` : undefined}
              className={cn(inputClass, "h-12", border("lastName"))}
            />
          </Field>
        )}
      </div>

      <div className="grid gap-5 sm:grid-cols-2">
        <Field id={ids.phone} label={c.fields.phone.label} required error={errors.phone}>
          <input
            id={ids.phone}
            name="phone"
            type="tel"
            inputMode="tel"
            autoComplete="tel"
            placeholder={c.fields.phone.placeholder}
            value={phone}
            onFocus={() => !phone && setPhone("+380 ")}
            onBlur={() => phone.trim() === "+380" && setPhone("")}
            onChange={(e) => setPhone(formatPhone(e.target.value) || "+380 ")}
            aria-invalid={!!errors.phone}
            aria-describedby={errors.phone ? `${ids.phone}-error` : undefined}
            className={cn(inputClass, "h-12 tabular-nums", border("phone"))}
          />
        </Field>

        <Field id={ids.email} label={c.fields.email.label} optionalHint={c.optionalHint} error={errors.email}>
          <input
            id={ids.email}
            name="email"
            type="email"
            autoComplete="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            aria-invalid={!!errors.email}
            aria-describedby={errors.email ? `${ids.email}-error` : undefined}
            className={cn(inputClass, "h-12", border("email"))}
          />
        </Field>
      </div>

      {isArchitect && (
        <Field id={ids.objectName} label={c.fields.objectName.label} optionalHint={c.optionalHint}>
          <input
            id={ids.objectName}
            name="objectName"
            value={objectName}
            onChange={(e) => setObjectName(e.target.value)}
            className={cn(inputClass, "h-12 border-line-strong/70")}
          />
        </Field>
      )}

      <Field id={ids.product} label={c.fields.product.label} optionalHint={c.optionalHint}>
        <div className="relative">
          <select
            id={ids.product}
            name="product"
            value={product}
            onChange={(e) => setProduct(e.target.value)}
            className={cn(inputClass, "h-12 appearance-none pr-11 border-line-strong/70")}
          >
            <option value="">{c.fields.product.emptyOption}</option>
            {products.map((p) => (
              <option key={p.id} value={p.id}>
                {p.formLabel}
              </option>
            ))}
          </select>
          <ChevronDown size={18} aria-hidden className="pointer-events-none absolute right-4 top-1/2 -translate-y-1/2 text-ink-soft" />
        </div>
      </Field>

      <fieldset>
        <legend className="mb-2.5 block text-[14px] font-semibold text-ink">
          {c.fields.objectType.label} <span className="font-normal text-ink-muted">{c.optionalHint}</span>
        </legend>
        <div className="flex flex-wrap gap-2">
          {c.fields.objectType.options.map((option) => {
            const active = objectTypes.includes(option);
            return (
              <button
                key={option}
                type="button"
                onClick={() => setObjectTypes((list) => (active ? list.filter((o) => o !== option) : [...list, option]))}
                aria-pressed={active}
                className={cn(
                  "min-h-10 rounded-chip border px-4 text-[13.5px] font-medium transition-colors duration-150",
                  active ? "border-ink bg-brand text-ink" : "border-line-strong bg-white text-ink-soft hover:border-ink hover:text-ink",
                )}
              >
                {option}
              </button>
            );
          })}
        </div>
      </fieldset>

      <Field id={ids.notes} label={c.fields.notes[audience].label} optionalHint={c.optionalHint}>
        <textarea
          id={ids.notes}
          name="notes"
          rows={4}
          placeholder={c.fields.notes[audience].placeholder}
          value={notes}
          onChange={(e) => setNotes(e.target.value)}
          className={cn(inputClass, "resize-y py-3 border-line-strong/70")}
        />
      </Field>

      {/* Honeypot: hidden from people and assistive tech, bots fill it */}
      <div aria-hidden className="absolute -left-[9999px] h-0 w-0 overflow-hidden">
        <label>
          Website
          <input tabIndex={-1} autoComplete="off" value={website} onChange={(e) => setWebsite(e.target.value)} />
        </label>
      </div>

      {status === "error" && (
        <p role="alert" className="rounded-button border border-danger/30 bg-danger/5 px-4 py-3 text-[14px] text-danger">
          {c.errorText}
        </p>
      )}

      <div className="grid gap-3">
        <button type="submit" disabled={sending} className={buttonClass("dark", "lg", "w-full text-center")}>
          {sending && <Loader2 size={18} className="animate-spin" aria-hidden />}
          {sending ? c.sendingLabel : mode.submitLabel}
        </button>
        <p className="flex items-center gap-2.5 rounded-button bg-brand-soft px-4 py-3 text-[14px] font-semibold text-ink">
          <Clock size={18} aria-hidden className="shrink-0" />
          {c.responseNote}
        </p>
      </div>
      <p className="text-[12.5px] leading-relaxed text-ink-muted">{c.privacyNote}</p>
    </form>
  );
}
