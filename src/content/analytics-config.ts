/** Measurement IDs are public configuration, never an API secret. */
export function analyticsId(value: string | undefined): string | undefined {
  const id = value?.trim();
  return id && /^G-[A-Z0-9]{4,32}$/.test(id) ? id : undefined;
}
