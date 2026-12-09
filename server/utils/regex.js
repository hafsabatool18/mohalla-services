const BACKSLASH = String.fromCharCode(92);
const SPECIAL = '.*+?^${}()|[]' + BACKSLASH;

export const escapeRegex = (text) =>
  [...String(text)].map((ch) => (SPECIAL.includes(ch) ? BACKSLASH + ch : ch)).join('');