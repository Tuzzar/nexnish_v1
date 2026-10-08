/** Trim text to a search-friendly meta description (≤ max chars, cut at a word boundary). */
export function metaDescription(text: string, max = 158) {
  const clean = text.replace(/\s+/g, " ").trim();
  if (clean.length <= max) return clean;
  const cut = clean.slice(0, max - 1);
  return `${cut.slice(0, cut.lastIndexOf(" ")).replace(/[\s,;:—–-]+$/, "")}…`;
}

/** Append the brand to a page title only when it still fits in search results. */
export function brandTitle(title: string, max = 60) {
  const branded = `${title} — NexNish`;
  return branded.length <= max ? branded : title;
}
