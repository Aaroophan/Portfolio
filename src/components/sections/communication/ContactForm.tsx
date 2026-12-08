"use client";
import { useId, useState, useSyncExternalStore, type FormEvent } from "react";

import { CONTACT_LIMITS, composeEmail, validateContactDraft, type ContactDraft, type ContactField, type DraftErrors } from "@/lib/compose-email";
import { CopyAction } from "../../ui/CopyAction";
import { ExternalLink, PortfolioIcon, ActionButton } from "../../ui/Buttons";
import { TechnicalCorners } from "../../ui/TechnicalCorners";

const subscribe = () => () => {};
const initial: ContactDraft = { name: "", email: "", subject: "", message: "" };
const fields = [
  { key: "name", label: "Name", placeholder: "Your Name", icon: "User", type: "text", autocomplete: "name" },
  { key: "email", label: "Email", placeholder: "your@email.com", icon: "Mail", type: "email", autocomplete: "email" },
  { key: "subject", label: "Subject", placeholder: "What's this about?", icon: "MessageSquare", type: "text", autocomplete: "off" },
  { key: "message", label: "Message", placeholder: "How can I help you?", icon: "MessageSquare", type: "text", autocomplete: "off" },
] as const;
export function ContactForm({ destination, composeLabel, standalone }: { destination: string; composeLabel: string; standalone: boolean }) {
  const id = useId();
  const enhanced = useSyncExternalStore(subscribe, () => true, () => false);
  const [draft, setDraft] = useState<ContactDraft>(initial);
  const [errors, setErrors] = useState<DraftErrors>({});
  const [feedback, setFeedback] = useState<"idle" | "opened" | "copy">("idle");
  const [copyText, setCopyText] = useState("");
  const Heading = standalone ? "h2" : "h3";
  function update(field: ContactField, value: string) {
    setDraft(previous => ({ ...previous, [field]: value }));
    setErrors(previous => ({ ...previous, [field]: undefined }));
    setFeedback("idle"); setCopyText("");
  }
  function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const nextErrors = validateContactDraft(draft);
    setErrors(nextErrors);
    const first = fields.find(field => nextErrors[field.key]);
    if (first) { document.getElementById(`${id}-${first.key}`)?.focus(); return; }
    const composed = composeEmail(destination, draft);
    setCopyText(composed.copyText);
    if (!composed.href) { setFeedback("copy"); return; }
    try { window.location.href = composed.href; setFeedback("opened"); }
    catch { setFeedback("copy"); }
  }
  return <div className="contact-form-panel relative min-w-0 rounded-xl border border-primary/20 bg-primary/5 p-5 sm:p-8" data-motion="contact-form" data-communication-reveal="form" data-contact-form>
    <TechnicalCorners padding={6} width={8} height={8} />
    <span aria-hidden="true" className="pointer-events-none absolute inset-x-0 top-0 h-1 rounded-t-xl bg-primary/20" /><span aria-hidden="true" className="pointer-events-none absolute inset-x-0 bottom-0 h-1 rounded-b-xl bg-primary/20" />
    <Heading className="mb-4 border-b border-primary/20 pb-4 text-center font-comic text-xl font-bold tracking-widest">Send a Message</Heading>
    <p id={`${id}-help`} className="mb-6 text-sm leading-relaxed text-muted">This form prepares an email in your email app. Nothing is sent or stored by this website. You can also <ExternalLink href={destination} className="text-accent underline">email me directly</ExternalLink>.</p>
    <form onSubmit={submit} aria-describedby={`${id}-help`}>
      {/* Without hydration, no visitor data can be submitted to the current URL. */}
      <fieldset disabled={!enhanced} className="min-w-0 space-y-6 disabled:opacity-70">
        {fields.map(({ key, label, placeholder, icon: Icon, type, autocomplete }) => {
          const inputId = `${id}-${key}`;
          const common = { id: inputId, required: true, maxLength: CONTACT_LIMITS[key], autoComplete: autocomplete, value: draft[key], placeholder, "aria-invalid": !!errors[key], "aria-describedby": errors[key] ? `${inputId}-error` : undefined,
            onInvalid: (event: FormEvent<HTMLInputElement | HTMLTextAreaElement>) => { const message = event.currentTarget.validationMessage; setErrors(previous => ({ ...previous, [key]: message })); },
            className: "contact-input w-full min-w-0 rounded-md border border-primary/20 bg-background/70 py-3 pl-11 pr-8 font-comic font-bold placeholder:text-muted/65 focus:border-primary focus:ring-1 focus:ring-primary/50" };
          return <div key={key} className="space-y-2">
            <label htmlFor={inputId} className="ml-1 block font-inkfree font-bold tracking-widest text-muted">{label}</label>
            <div className="group relative">
              <PortfolioIcon name={Icon} size={16} className={`pointer-events-none absolute left-4 ${key === "message" ? "top-4" : "top-1/2 -translate-y-1/2"} text-accent group-focus-within:text-foreground`} />
              {key === "message" ? <textarea {...common} rows={4} onChange={event => update(key, event.target.value)} className={`${common.className} resize-y`} /> : <input {...common} type={type} onChange={event => update(key, event.target.value)} />}
              {key !== "message" && <span aria-hidden="true" className="pointer-events-none absolute right-3 top-1/2 size-2 -translate-y-1/2 rounded-full bg-primary/30 group-focus-within:bg-primary" />}
            </div>
            {errors[key] && <p id={`${inputId}-error`} className="text-sm font-medium text-foreground" role="alert">{errors[key]}</p>}
          </div>;
        })}
        <ActionButton as="button" variant="custom" type="submit" className="contact-submit group relative flex min-h-12 w-full items-center justify-center gap-2 overflow-hidden rounded-md bg-primary px-4 py-4 font-inkfree font-bold uppercase tracking-widest text-white hover:brightness-110"><span>{composeLabel}</span><PortfolioIcon name="Send" size={20} className="transition-transform group-hover:translate-x-1" /></ActionButton>
      </fieldset>
      <noscript><p className="mt-4 text-sm text-muted">JavaScript is needed to compose the draft. Use the direct email link above instead.</p></noscript>
      <div role="status" className={feedback === "idle" ? "sr-only" : "mt-5 rounded-lg border border-primary/20 bg-background/80 p-4 text-sm leading-relaxed"}>
        {feedback === "opened" && "Your email app should open. If it does not, copy the draft below or use the direct email link. Your message has not been sent by this website."}
        {feedback === "copy" && "The draft could not be opened safely as a single email link. Copy it below and paste it into your email app."}
      </div>
      {copyText && feedback !== "idle" && <div className="mt-3 flex flex-wrap items-center gap-3"><CopyAction value={copyText} label="Copy message draft" /><ExternalLink href={destination} variant="outline">Open email app</ExternalLink></div>}
    </form>
  </div>;
}
