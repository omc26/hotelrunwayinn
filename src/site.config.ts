// Build-time switches. Both come from environment variables, so the same code builds every variant.

// Phase switch. Phase 1 is English-only (owner decision). Hindi stays fully wired for Phase 2:
// build with PUBLIC_ENABLE_HINDI=true to generate /hi/ pages, hreflang links, the language dropdown
// and the Hindi search index. Never enable it for visitors until the Hindi content is complete.
export const hindiEnabled = import.meta.env.PUBLIC_ENABLE_HINDI === 'true';

// Release stage (docs/content-architecture.md).
// - staging (default): the public GitHub Pages review build. Verify facts are shown with a visible
//   "Verify" flag, and unresolved facts as a visible [TBC: …] placeholder. Staging stays indexable.
// - production: `npm run build:production`. Only Confirmed facts can render; any Verify or TBC fact fails
//   the build, and scripts/check-release.mjs re-checks the built HTML.
export type Stage = 'staging' | 'production';
const rawStage = import.meta.env.PUBLIC_SITE_STAGE ?? 'staging';
if (rawStage !== 'staging' && rawStage !== 'production') {
  throw new Error(`PUBLIC_SITE_STAGE must be "staging" or "production", not "${rawStage}"`);
}
export const siteStage: Stage = rawStage;
