// Page-facing fact API. Pages never hard-code hotel facts: they render them with <Fact id="…" /> (visible
// text) or read them with these helpers. Everything goes through the publishing gate in types.ts.
import { siteStage } from '../site.config';
import { facts, type FactId } from './registry.ts';
import { confirmedValue, present, type Fact, type FactValue, type Presentation } from './types.ts';

export type { FactId } from './registry.ts';
export type { FactValue, FactLink, Presentation } from './types.ts';

export function getFact(id: FactId): Fact {
  const fact = (facts as Record<string, Fact>)[id];
  if (!fact) throw new Error(`Unknown fact "${id}": add it to src/facts/registry.ts first`);
  return fact;
}

/** How the fact must be shown in the current build stage (throws in production unless Confirmed). */
export function presentFact(id: FactId): Presentation {
  return present(id, getFact(id), siteStage);
}

/** Confirmed values only, in every stage: for JSON-LD structured data, meta tags and attributes. */
export function confirmedFact(id: FactId): FactValue | undefined {
  return confirmedValue(getFact(id));
}

/** Plain text of a value (link text, or list items joined), for places that cannot hold markup. */
export function factText(value: FactValue, separator = ', '): string {
  if (typeof value === 'string') return value;
  if (Array.isArray(value)) return value.join(separator);
  return (value as { text: string }).text;
}

/** A Confirmed value as plain text, for places that cannot show a staging flag (<title>, meta, alt text).
 *  Throws in every stage if the fact is not Confirmed, so unverified facts never appear there unmarked. */
export function requireConfirmed(id: FactId): string {
  const value = confirmedFact(id);
  if (value === undefined) throw new Error(`Fact "${id}" is not Confirmed: it cannot be used in titles, meta tags or alt text`);
  return factText(value);
}
