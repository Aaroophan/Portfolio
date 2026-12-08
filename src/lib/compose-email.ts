import { mailtoAddress } from "./urls.ts";

export const CONTACT_LIMITS = { name: 120, email: 254, subject: 160, message: 2000 } as const;
export type ContactField = keyof typeof CONTACT_LIMITS;
export type ContactDraft = Record<ContactField, string>;
export type DraftErrors = Partial<Record<ContactField, string>>;
export const MAX_MAILTO_LENGTH = 1800;
const controls = /[\u0000-\u001f\u007f]/u;
export function validateContactDraft(draft: ContactDraft): DraftErrors {
  const errors: DraftErrors = {};
  for (const field of Object.keys(CONTACT_LIMITS) as ContactField[]) {
    const value = draft[field];
    if (!value.trim()) errors[field] = "This field is required.";
    else if (value.length > CONTACT_LIMITS[field]) errors[field] = `Use no more than ${CONTACT_LIMITS[field]} characters.`;
    else if (field !== "message" && controls.test(value)) errors[field] = "Use a single line without control characters.";
    else if (field === "message" && controls.test(value.replace(/[\r\n\t]/g, ""))) errors[field] = "Remove unsupported control characters.";
  }
  if (!errors.email && !/^[^\s@]+@[^\s@]+$/u.test(draft.email.trim())) errors.email = "Enter a valid email address.";
  return errors;
}
export function composeEmail(destination: string, draft: ContactDraft): { href?: string; copyText: string } {
  const address = mailtoAddress(destination);
  if (!address) throw new Error("No approved email destination.");
  if (Object.keys(validateContactDraft(draft)).length) throw new Error("Invalid contact draft.");
  const subject = draft.subject.trim();
  const body = `Name: ${draft.name.trim()}\r\nEmail: ${draft.email.trim()}\r\n\r\n${draft.message.replace(/\r\n|\r|\n/g, "\r\n")}`;
  const copyText = `Subject: ${subject}\n\n${body}`;
  // Encoding prevents body/subject text from introducing other mail headers.
  try {
    const href = `mailto:${address}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;
    return { href: href.length <= MAX_MAILTO_LENGTH ? href : undefined, copyText };
  } catch { return { copyText }; }
}
