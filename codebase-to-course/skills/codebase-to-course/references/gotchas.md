# Gotchas — Common Failure Points

> **When to read this:** During Phase 3 (writing module HTML) and Phase 4 (review). Check every one of these before considering a course complete.

These are real problems encountered when building courses. Check every one before considering a course complete.

### Tooltip Clipping
Translation blocks use `overflow: hidden` for code wrapping. If tooltips use `position: absolute` inside the term element, they get clipped by the container. **Fix:** Tooltips must use `position: fixed` and be appended to `document.body`. Calculate position from `getBoundingClientRect()`. This is already handled by `main.js` but is the #1 bug that appears in every build.

### Not Enough Tooltips
The most common failure is under-tooltipping. Non-technical learners don't know terms like REPL, JSON, flag, entry point, PATH, pip, namespace, function, class, module, PR, E2E, or even software names like Blender/GIMP. **Rule of thumb:** if a term wouldn't appear in everyday conversation with a non-technical friend, tooltip it. Err heavily on the side of too many. BUT: don't tooltip terms the user already knows well from their domain (e.g., AI/ML concepts for someone in AI).

### Walls of Text
The course looks like a textbook instead of an infographic. This happens when you write more than 2-3 sentences in a row without a visual break. Every screen must be at least 50% visual. Convert any list of 3+ items into cards, any sequence into step cards or flow diagrams, any code explanation into a code↔English translation block.

### Recycled Metaphors
Using "restaurant" or "kitchen" for everything. Every module needs its own metaphor that feels inevitable for that specific concept. If you catch yourself reaching for the same metaphor twice, stop and find one that fits the concept organically.

### Code Modifications
Trimming, simplifying, or "cleaning up" code snippets from the codebase. The learner should be able to open the real file and see the exact same code. Instead of editing code to be shorter, *choose* naturally short snippets (5-10 lines) from the codebase that illustrate the point. When a snippet genuinely must skip material, don't rewrite the code — elide from within per the next gotcha.

### Truncated Code Blocks (Unbalanced Brackets)
A translation block whose code stops mid-structure — opened `(`/`[`/`{` never closed, or a stray leading `}` from a mid-function cut — reads as *broken* to anyone who knows code. Never end an excerpt mid-structure. Skip material from **within** the block instead: a `// … <short note on what's skipped> …` comment code-line (with its own paired `.tl` note) where the elided code was, and keep every closing bracket. `validate.mjs` enforces this — `build.sh` and the course gate both fail on unbalanced blocks. `node validate.mjs --fix modules/*.html` mechanically appends missing closers (plus paired notes); truly fragmentary pseudo-code can opt out with `data-validate="off"` on the block, but reserve that for pseudo-code, never real source.

### Stale Chrome (Check the Version Stamp)
`styles.css` and `main.js` open with a version stamp (`chrome v2 — inline translation engine (comments-on-top)`). A vendored copy with **no** stamp is v1 — the retired side-by-side renderer — and will silently ignore the inline contract. Never treat an existing course's chrome as the template; the plugin's `references/` is the only legitimate source. The check is automatic now: `build.sh` and the course gate fail unstamped or version-mixed chrome, and when `CLAUDE_PLUGIN_ROOT` (or `C2C_REFERENCES`) is set, `build.sh` refreshes the chrome from `references/` before every build. To upgrade an existing course, follow "Migrate a course built before 2.4.0" below.

### Quiz Questions That Test Memory
Asking "What does API stand for?" or "Which file handles X?" — those test recall, not understanding. Every quiz question should present a new scenario the learner hasn't seen and ask them to *apply* what they learned.

### Scroll-Snap Mandatory
Using `scroll-snap-type: y mandatory` traps users inside long modules. Always use `proximity`.

### Module Quality Degradation
Trying to write all modules in one pass causes later modules to be thin and rushed. Build one module at a time and verify each before moving on. For complex codebases, use the parallel path with module briefs.

### Missing Interactive Elements
A module with only text and code blocks, no interactivity. Every module needs at least one of: quiz, data flow animation, group chat, architecture diagram, drag-and-drop. These aren't decorations — they're how non-technical learners actually process information.

### Literal Colours (Break a Theme)
`styles.css` has a light theme and a dark theme. Each theme overrides the tokens.
- Take every colour in module HTML from a token.
- Do not write a hex value or a named colour in a `style` attribute.
- Use `var(--color-text-code)` for plain text in a code block.
- For a tint, use `color-mix(in srgb, var(--color-accent) 15%, transparent)`.
- Check every module in both themes. The nav has the theme toggle.

### Actor Colour as Text
Actor colours are for graphics. They are not safe as text colours.
- Do not set `color` to `var(--color-actor-N)`.
- Write the actor name in `var(--color-text)`.
- Put the actor colour on a dot, a border or an avatar ring.

## Migrate a course built before 2.4.0

Use this procedure when a course loads Google Fonts or sets `--color-accent*`. Change style values only. Change no course text and no quiz.

In the commands, `$REFS` is the plugin's `references/` folder and `$PLUGIN` is the plugin folder. Set both as absolute paths.

### 1. Save the old page

1. Go to the course folder.
2. Copy `index.html` to a temporary folder outside the course. You compare it in step 7.

### 2. Replace `build.sh`

1. Copy `$REFS/build.sh` over the `build.sh` of the course.

`build.sh` never refreshes itself. An old `build.sh` writes no version. The rebuild in step 5 refreshes `styles.css`, `main.js`, `_footer.html` and `validate.mjs`. Do not edit these four files. The new `_footer.html` adds the stamp line.

### 3. Edit `_base.html`

1. Remove the `<!-- Google Fonts: ... -->` comment.
2. Remove both `<link rel="preconnect">` lines for `fonts.googleapis.com` and `fonts.gstatic.com`.
3. Remove the `<link>` line for `fonts.googleapis.com/css2`.
4. Remove the `CUSTOMIZE PER COURSE` accent comment, if the file has one.
5. Remove the `<style>` block that sets `--color-accent`, `--color-accent-hover`, `--color-accent-light` and `--color-accent-muted`.
6. Keep the title, the theme script, the `styles.css` link, the `main.js` script and the nav dots.
7. If `<style>` holds other rules, keep them and apply step 4 to their colours.

### 4. Edit the module HTML

Find literal colours and actor text colours:

```bash
grep -nE '#[0-9A-Fa-f]{3,8}\b|rgba?\(|hsla?\(|color: *(white|black)' modules/*.html
grep -nE '(^|[^-])color: *var\(--color-actor' modules/*.html
```

A match inside course text or a code sample is content. Do not change it.

1. Replace each literal colour in a style value with a course token.
2. On a code block ground (`--color-bg-code`), use only the tokens in this table.

| Old literal colour | Token |
|---|---|
| `#CDD6F4` (plain code text) | `var(--color-text-code)` |
| `#6C7086` (comment or label) | `var(--color-code-comment)` |
| `#F38BA8` (failure output) | `var(--color-code-tag)` |

3. For any other literal, take the token with the same role from `design-system.md`.
4. Replace each text colour `var(--color-actor-N)` with `var(--color-text)`. This applies to `chat-sender` and `<strong>` elements too.
5. Keep actor colours on backgrounds, borders and dots.
6. Remove `opacity` from an element that holds text, if the text is under 4.5:1.
7. If accent text on an accent tint is under 4.5:1, set the ground to `var(--color-accent-light)`.

### 5. Rebuild

```bash
C2C_REFERENCES="$REFS" bash build.sh
```

The build writes `.c2c-version`. Commit `.c2c-version` with the course.

### 6. Run the course gate

```bash
node "$PLUGIN/gates/cli.mjs" course .
```

Fix each failure. Then repeat steps 5 and 6.

### 7. Compare the text

1. In the old page and the new page, remove comments, `<style>`, `<script>` and `<svg>` elements.
2. Remove all other tags.
3. Compare the two texts. Ignore whitespace.

The only new text is the stamp line. Restore any other difference.

### 8. Check contrast

1. Open `index.html`.
2. Open each quiz and each translation block.
3. Answer each quiz once correctly and once incorrectly. Read both feedback texts.
4. Check that each text reaches 4.5:1 on its ground, in light and in dark.
4. Replace the colour of a failing text with a course token. Then repeat steps 5 to 7.
5. If no token reaches 4.5:1, stop and report the two colours.
