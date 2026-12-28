#!/bin/bash
# codebase-to-course chrome v2 — inline translation engine (comments-on-top)
# Assembles the course from parts.
# Run from the course directory: bash build.sh
set -e

# Refresh chrome from the canonical plugin references when they're reachable:
# C2C_REFERENCES (explicit override) or CLAUDE_PLUGIN_ROOT (set while the
# plugin's skill is driving a session). Standalone runs — neither var set —
# build from the local copies unchanged and stamp the version in .c2c-version.
# _base.html is per-course customized and build.sh is the running script, so
# neither is ever auto-refreshed.
REFRESHED=""
REF="${C2C_REFERENCES:-${CLAUDE_PLUGIN_ROOT:+$CLAUDE_PLUGIN_ROOT/skills/codebase-to-course/references}}"
if [ -n "$REF" ] && [ -f "$REF/main.js" ] && [ -f "$REF/styles.css" ]; then
  REFRESHED=1
  cp "$REF/styles.css" "$REF/main.js" "$REF/_footer.html" "$REF/validate.mjs" .
  echo "chrome refreshed from $REF"
fi

if command -v node >/dev/null 2>&1 && [ -f validate.mjs ]; then
  node validate.mjs --chrome-dir . modules/*.html
else
  echo "warn: node or validate.mjs missing — skipping translation-block validation" >&2
fi
# Stamp line: the plugin version. A reachable manifest always wins, refreshed
# chrome or not. A chrome refresh also records the version in .c2c-version.
# A build with no reachable manifest reads that record.
STAMP_VERSION=""
for manifest in "${REF:+$REF/../../../.claude-plugin/plugin.json}" "${CLAUDE_PLUGIN_ROOT:+$CLAUDE_PLUGIN_ROOT/.claude-plugin/plugin.json}"; do
  if [ -n "$manifest" ] && [ -f "$manifest" ]; then
    STAMP_VERSION="$(sed -n 's/.*"version"[[:space:]]*:[[:space:]]*"\([0-9A-Za-z.+-]*\)".*/\1/p' "$manifest" | head -n 1)"
    break
  fi
done
if [ -n "$REFRESHED" ] && [ -n "$STAMP_VERSION" ]; then
  echo "$STAMP_VERSION" > .c2c-version
fi
if [ -z "$STAMP_VERSION" ] && [ -f .c2c-version ]; then
  STAMP_VERSION="$(sed -n 's/^\([0-9A-Za-z.+-]*\)[[:space:]]*$/\1/p' .c2c-version | head -n 1)"
fi
if [ -z "$STAMP_VERSION" ]; then
  echo "error: no plugin version for the stamp line — no manifest and no .c2c-version." >&2
  echo "Set C2C_REFERENCES to the plugin's skills/codebase-to-course/references folder," >&2
  echo "or set CLAUDE_PLUGIN_ROOT to the plugin folder, then run build.sh again." >&2
  exit 1
fi
{ cat _base.html modules/*.html; sed "s/<!--STAMP_VERSION-->/$STAMP_VERSION/" _footer.html; } > index.html
echo "Built index.html — open it in your browser."
