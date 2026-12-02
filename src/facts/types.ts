// Fact model and the publishing gate. Plain TypeScript with no imports, so Node can run it directly
// (type stripping) in scripts/check-facts.mjs and the unit tests, and Astro uses the same code.
// Status meanings follow PROJECT_BRIEF.md (top of the brief):
// - confirmed: owner-approved. Publish as written.
// - verify: taken from a source or marked "verify". May be shown on staging; must be checked before launch.
// - tbc: unresolved. Never publish a guess, so a TBC fact has no value at all.
// - withdrawn: removed from the website by an owner decision (e.g. a room category that does not exist). The
//   historical value is kept for the audit trail only; it can never be rendered or published, in any stage.

export type FactStatus = 'confirmed' | 'verify' | 'tbc' | 'withdrawn';
export type Stage = 'staging' | 'production';

/** A link-type value: visible text plus its target (tel:, mailto:, https:). */
export interface FactLink { text: string; href: string }
export type FactValue = string | FactLink | readonly string[];

interface FactBase {
  /** What the fact is, in plain words (shown in reports and inside the [TBC: …] placeholder). */
  label: string;
  /** Where the value comes from, e.g. "PROJECT_BRIEF.md §7". */
  source: string;
  note?: string;
}
export interface ResolvedFact extends FactBase { status: 'confirmed' | 'verify'; value: FactValue }
export interface UnresolvedFact extends FactBase { status: 'tbc'; value?: never }
/** Withdrawn by the owner: kept for history, never shown. `withdrawn` records the owner decision and its date. */
export interface WithdrawnFact extends FactBase { status: 'withdrawn'; value: FactValue; withdrawn: string }
export type Fact = ResolvedFact | UnresolvedFact | WithdrawnFact;

/** How a fact may appear in a given stage. */
export type Presentation =
  | { kind: 'value'; value: FactValue }                 // confirmed: plain value
  | { kind: 'flagged'; value: FactValue }               // verify on staging: value with a visible "Verify" flag
  | { kind: 'placeholder'; text: string };              // tbc on staging: visible [TBC: …]

export class WithdrawnFactError extends Error {
  constructor(id: string, fact: WithdrawnFact) {
    super(`Fact "${id}" (${fact.label}) was withdrawn from the website: ${fact.withdrawn}. It must not appear on any page, ` +
      'in metadata or in structured data. Remove the reference instead of restoring the fact.');
    this.name = 'WithdrawnFactError';
  }
}

export class FactGateError extends Error {
  constructor(id: string, fact: Fact) {
    super(`Fact "${id}" is ${fact.status.toUpperCase()} (${fact.label}; source: ${fact.source}). ` +
      'Production builds may only publish Confirmed facts: resolve it with the owner, update src/facts/registry.ts, then rebuild.');
    this.name = 'FactGateError';
  }
}

/** The publishing gate. Production accepts Confirmed facts only; staging shows every status, clearly marked. */
export function present(id: string, fact: Fact, stage: Stage): Presentation {
  if (fact.status === 'withdrawn') throw new WithdrawnFactError(id, fact);
  if (fact.status === 'confirmed') return { kind: 'value', value: fact.value };
  if (stage === 'production') throw new FactGateError(id, fact);
  if (fact.status === 'verify') return { kind: 'flagged', value: fact.value };
  return { kind: 'placeholder', text: `[TBC: ${fact.label}]` };
}

/** For structured data, meta tags and anything else machines read: Confirmed values only, in every stage
 *  (brief §9). Returns undefined otherwise, so unverified facts are never asserted to search engines. */
export function confirmedValue(fact: Fact): FactValue | undefined {
  return fact.status === 'confirmed' ? fact.value : undefined;
}

/** Validates the registry's shape. Returns a list of problems (empty when valid). */
export function validateRegistry(registry: Record<string, Fact>): string[] {
  const problems: string[] = [];
  const isLink = (v: unknown): v is FactLink => typeof v === 'object' && v !== null && !Array.isArray(v) && 'href' in v;
  for (const [id, f] of Object.entries(registry)) {
    const where = `fact "${id}"`;
    if (!/^[a-z][a-zA-Z0-9]*(\.[a-z][a-zA-Z0-9]*)+$/.test(id)) problems.push(`${where}: id must be dotted camelCase, e.g. "contact.mobile"`);
    if (!['confirmed', 'verify', 'tbc', 'withdrawn'].includes(f.status)) problems.push(`${where}: unknown status "${(f as Fact).status}"`);
    if (!f.label?.trim()) problems.push(`${where}: missing label`);
    if (!f.source?.trim()) problems.push(`${where}: missing source`);
    if (f.status === 'tbc') {
      if ('value' in f && f.value !== undefined) problems.push(`${where}: TBC facts must not carry a value (never publish a guess)`);
      continue;
    }
    if (f.status === 'withdrawn' && !(f as WithdrawnFact).withdrawn?.trim()) problems.push(`${where}: withdrawn facts must record the owner decision and date`);
    const v = f.value;
    if (v === undefined || v === null || (typeof v === 'string' && !v.trim()) || (Array.isArray(v) && v.length === 0)) {
      problems.push(`${where}: ${f.status} facts need a value`);
    } else if (isLink(v)) {
      if (!v.text?.trim()) problems.push(`${where}: link text missing`);
      if (v.href.startsWith('tel:') && !/^tel:\+[1-9]\d{7,14}$/.test(v.href)) problems.push(`${where}: tel: links must be E.164 (brief §7), got "${v.href}"`);
      else if (v.href.startsWith('mailto:') && !/^mailto:[^@\s]+@[^@\s]+\.[a-z]{2,}$/i.test(v.href)) problems.push(`${where}: malformed mailto: "${v.href}"`);
      else if (!/^(tel:|mailto:|https:\/\/)/.test(v.href)) problems.push(`${where}: links must be tel:, mailto: or https:, got "${v.href}"`);
    }
  }
  return problems;
}
