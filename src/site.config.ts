// Phase switches. Phase 1 is English-only (owner decision). Hindi stays fully wired for Phase 2:
// build with PUBLIC_ENABLE_HINDI=true to generate /hi/ pages, hreflang links, the language dropdown
// and the Hindi search index. Never enable it for visitors until the Hindi content is complete.
export const hindiEnabled = import.meta.env.PUBLIC_ENABLE_HINDI === 'true';
