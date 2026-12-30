// UTM fields and mistyped addresses may carry an e-mail (newsletters put it there)
const EMAIL = /[^\s/?&=]+(@|%40)[^\s/?&=]+\.[^\s/?&=]+/gi;

/** Text that came from a URL, without e-mail addresses and within the limit; undefined when empty. */
export const cleanText = (
  value: string | null | undefined,
  max: number,
): string | undefined =>
  value?.trim().replace(EMAIL, '(email)').slice(0, max) || undefined;
