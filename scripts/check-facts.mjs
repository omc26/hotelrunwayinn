// Validates the fact registry (src/facts/registry.ts) and prints its status summary. Runs before every
// build: a malformed fact (a TBC with a guessed value, a non-E.164 tel: link, a missing source) stops the
// build. Node runs the TypeScript registry directly (type stripping, Node ≥ 22.18).
import { facts } from '../src/facts/registry.ts';
import { validateRegistry } from '../src/facts/types.ts';

const problems = validateRegistry(facts);
const byStatus = { confirmed: [], verify: [], tbc: [], withdrawn: [] };
for (const [id, f] of Object.entries(facts)) byStatus[f.status].push(id);

const verbose = process.argv.includes('--list');
console.log(`[facts] ${Object.keys(facts).length} facts: ${byStatus.confirmed.length} Confirmed, ${byStatus.verify.length} Verify, ${byStatus.tbc.length} TBC, ${byStatus.withdrawn.length} withdrawn (never published)`);
if (verbose) {
  for (const s of ['verify', 'tbc']) {
    console.log(`\n${s.toUpperCase()} (cannot appear in a production build):`);
    for (const id of byStatus[s]) console.log(`  ${id.padEnd(32)} ${facts[id].label} [${facts[id].source}]`);
  }
}
if (problems.length) {
  console.error(`[facts] registry invalid:\n  - ${problems.join('\n  - ')}`);
  process.exit(1);
}
