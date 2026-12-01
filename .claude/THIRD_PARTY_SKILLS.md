# Third-party skills

The project-level skills in `.claude/skills/` were installed with the official Skills CLI
(`skills@1.9.1`, vercel-labs/skills) in copy mode for the `claude-code` agent, with telemetry
disabled. `skills-lock.json` at the repository root records the source, commit and hash for each skill.

All three sources use the MIT licence. Each verbatim upstream licence is stored in `.claude/licenses/`.

## Sources (pinned)

| Source | Commit | Licence | Copyright |
| --- | --- | --- | --- |
| https://github.com/emilkowalski/skills | `cdc447ac47ade70daa931b5134a56f9ba0b26e95` | MIT ([copy](licenses/emilkowalski-skills-LICENSE)) | © 2026 Emil Kowalski |
| https://github.com/oil-oil/oil-ui | `f0febcebb4cefc11069c53bc895c11cb75960f5d` | MIT ([copy](licenses/oil-oil-oil-ui-LICENSE), also `skills/oil-ui/LICENSE`) | © 2026 oil-oil |
| https://github.com/cuellarfr/design-skills | `7e25e66e87f64f9d3dea22198f9e29937e7c48f5` | MIT ([copy](licenses/cuellarfr-design-skills-LICENSE)) | © 2026 Carlos C. |

The Instrument Serif font bundled with oil-ui (`skills/oil-ui/assets/fonts/instrument-serif/`) is
licensed under SIL OFL 1.1 ([copy](licenses/instrument-serif-OFL.txt)), © 2022 The Instrument Serif Project Authors.

## Installed skills

| Skill | Source | Upstream path | Notes |
| --- | --- | --- | --- |
| apple-design | emilkowalski/skills | `skills/apple-design/` | |
| animate | emilkowalski/skills | `skills/animate/` | |
| choreograph | emilkowalski/skills | `skills/choreograph/` | |
| review-animations | emilkowalski/skills | `skills/review-animations/` | Manual only (upstream `disable-model-invocation: true`) |
| improve-animations | emilkowalski/skills | `skills/improve-animations/` | |
| animation-performance | emilkowalski/skills | `skills/animation-performance/` | |
| gestures | emilkowalski/skills | `skills/gestures/` | |
| mobile-native | emilkowalski/skills | `skills/mobile-native/` | |
| remove-animations | emilkowalski/skills | `skills/remove-animations/` | |
| pick-ui-library | emilkowalski/skills | `skills/pick-ui-library/` | Manual only (upstream `disable-model-invocation: true`) |
| oil-ui | oil-oil/oil-ui | repository root | **Locally modified.** Manual only. See the overrides section below |
| accessibility-audit | cuellarfr/design-skills | `skills/accessibility-audit/` | |
| design-critique | cuellarfr/design-skills | `skills/design-critique/` | |
| interaction-design | cuellarfr/design-skills | `skills/interaction-design/` | |
| design-systems | cuellarfr/design-skills | `skills/design-systems/` | |
| ux-writing | cuellarfr/design-skills | `skills/ux-writing/` | |

Every skill except oil-ui is an unmodified copy of its upstream folder.

## Deliberately not installed

animate-expo, oil-motion-effect, Taste Skill, Brand Identity, Awwwards MCP.
Some Emil skills mention `animate-expo`, `find-animation-opportunities` or `prototype` in their text.
Those skills are not installed here, so the mentions point nowhere.

## Local overrides (oil-ui)

`.claude/scripts/apply-skill-overrides.sh` applies these changes. The script is idempotent.

1. **Removes `skills/oil-ui/skills/`.** This deletes the nested `oil-motion-effect` skill, which ships inside the oil-ui repository and is copied with it.
2. **Sets `disable-model-invocation: true`.** oil-ui then runs only when you type `/oil-ui`.
3. **Removes the upstream `allowed-tools` entries.** Upstream pre-approved `check_update.sh/.py`, which contacts `ui.oiloil.org`.
4. **Adds a project policy note at the top of the skill body.** It forbids running the update check, `oiloil-image.mjs` (paid image generation) or `npx github:oil-oil/oil-cli` without explicit user approval.

`.claude/settings.json` also adds `ask` permission rules for those commands and for `ui.oiloil.org`.
It sets `DISABLE_TELEMETRY=1` and `DO_NOT_TRACK=1` for sessions in this project.

Because of these changes, oil-ui's `computedHash` in `skills-lock.json` no longer matches the
installed files. This is expected.

## Reinstall or update (reproducible)

Run from the repository root:

```bash
export DISABLE_TELEMETRY=1 DO_NOT_TRACK=1
npx -y skills@1.9.1 add emilkowalski/skills --agent claude-code --copy -y -s apple-design -s animate -s choreograph -s review-animations -s improve-animations -s animation-performance -s gestures -s mobile-native -s remove-animations -s pick-ui-library
npx -y skills@1.9.1 add oil-oil/oil-ui --agent claude-code --copy -y -s oil-ui
npx -y skills@1.9.1 add cuellarfr/design-skills --agent claude-code --copy -y -s accessibility-audit -s design-critique -s interaction-design -s design-systems -s ux-writing
./.claude/scripts/apply-skill-overrides.sh
```

**Always rerun `./.claude/scripts/apply-skill-overrides.sh` after any `npx skills update` or
`npx skills experimental_install`.** Without it, oil-motion-effect comes back and oil-ui's
model invocation and update-check pre-approval are restored.
`npx skills add` without a commit installs upstream HEAD. Review the diff against the pinned commits above before committing an update.
