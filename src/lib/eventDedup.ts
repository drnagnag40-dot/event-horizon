/** Core event name: drops brackets, years, edition numbers and punctuation. */
export function coreEventName(title: string): string {
  return title
    .toLowerCase()
    .replace(/\([^)]*\)/g, " ")
    .replace(/\b(19|20)\d{2}\b/g, " ")
    .replace(/\d+(st|nd|rd|th)?\b/g, " ")
    .replace(/[^a-z]/g, "");
}

/**
 * Merge your listed events with AI-found ones. AI events whose name matches
 * a listed event are dropped, and only the soonest AI edition of a name is kept.
 */
export function mergeWithoutRepeats<T extends { title: string; date: string }>(
  curated: T[],
  discovered: T[],
): T[] {
  const seen = new Set(curated.map((e) => coreEventName(e.title)));
  const sorted = [...discovered].sort(
    (a, b) => new Date(a.date).getTime() - new Date(b.date).getTime(),
  );
  const extra: T[] = [];
  for (const e of sorted) {
    const key = coreEventName(e.title);
    if (!key || seen.has(key)) continue;
    seen.add(key);
    extra.push(e);
  }
  return [...curated, ...extra];
}
