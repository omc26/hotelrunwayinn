#!/usr/bin/env sh
# Re-apply Hotel Runway Inn's local overrides to third-party skills.
# Run from the repository root after ANY `npx skills add|update|experimental_install`
# that touches oil-ui. Idempotent. See .claude/THIRD_PARTY_SKILLS.md.
set -eu

OIL=".claude/skills/oil-ui"
[ -f "$OIL/SKILL.md" ] || { echo "oil-ui not installed; nothing to do"; exit 0; }

# 1. Remove the nested oil-motion-effect skill that ships inside the oil-ui repo.
rm -rf "$OIL/skills"

# 2. Make oil-ui manual-only, drop its pre-approved update-check commands,
#    and insert the project policy note under the frontmatter.
python3 - "$OIL/SKILL.md" <<'PY'
import sys, re
p = sys.argv[1]
s = open(p, encoding="utf-8").read()
m = re.match(r"---\n(.*?)\n---\n", s, re.S)
fm, body = m.group(1), s[m.end():]
# drop the allowed-tools block (list items indented under it)
fm = re.sub(r"^allowed-tools:\n(?:[ \t]+-.*\n?)+", "", fm, flags=re.M).rstrip("\n")
if not re.search(r"^disable-model-invocation:", fm, re.M):
    fm = re.sub(r"^(description: .*)$", r"\1\ndisable-model-invocation: true", fm, count=1, flags=re.M)
NOTE = "> **Project policy (Hotel Runway Inn — local override):**"
if NOTE not in body:
    body = (
        "\n" + NOTE + " never run `scripts/check_update.sh`, `scripts/check_update.py`,\n"
        "> `scripts/oiloil-image.mjs` (any subcommand, including `pref`, `balance`, `login`) or\n"
        "> `npx github:oil-oil/oil-cli` unless the user explicitly approves it in the current\n"
        "> conversation. Skip the optional update check and paid image generation by default;\n"
        "> use the host's own tools or write code instead.\n" + body
    )
open(p, "w", encoding="utf-8").write("---\n" + fm + "\n---\n" + body)
PY

echo "oil-ui overrides applied"
