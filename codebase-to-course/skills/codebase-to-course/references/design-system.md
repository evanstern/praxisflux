# Design System Reference

These are the design tokens of the course. `references/styles.css` holds them. Do not copy them into module HTML. Do not change them for a course.

The course uses the praxis design system. The suite rules are in `lib/toolkit/praxis-design.md` in the plugin.

## Table of Contents
1. [Color Palette](#color-palette)
2. [Typography](#typography)
3. [Spacing & Layout](#spacing--layout)
4. [Shadows & Depth](#shadows--depth)
5. [Animations & Transitions](#animations--transitions)
6. [Navigation & Progress](#navigation--progress)
7. [Module Structure](#module-structure)
8. [Responsive Breakpoints](#responsive-breakpoints)
9. [Scrollbar & Background](#scrollbar--background)

---

## Color Palette

One palette serves every course. The ground is Neutral grey. There is one accent.

```css
:root {
  /* BACKGROUNDS */
  --color-bg:             #E9E9E9;
  --color-bg-warm:        #DEDEDE;
  --color-text:           #1B1B1B;
  --color-text-secondary: #4F4F4F;
  --color-text-muted:     #4F4F4F;
  --color-border:         #C4C4C4;
  --color-border-light:   #C4C4C4;
  --color-surface:        #F5F5F5;
  --color-surface-warm:   #DEDEDE;
  --nav-bg:               rgba(233,233,233,0.92);

  /* ACCENT — one accent for every course */
  --color-accent:         #A8321A;
  --color-accent-ink:     #FFFFFF;  /* text on an accent ground */
  --color-accent-light:   #F1DAD3;
  --color-accent-hover:   color-mix(in srgb, var(--color-accent) 85%, var(--color-text));
  --color-accent-muted:   color-mix(in srgb, var(--color-accent) 60%, var(--color-bg));

  /* SEMANTIC */
  --color-success:        #1F5F33;
  --color-success-light:  #D8E8D8;
  --color-error:          #8A1546;
  --color-error-light:    #F2D9E0;
  --color-info:           #4F4F4F;
  --color-info-light:     #DEDEDE;

  /* ACTOR COLORS — graphics only (dots, borders, fills), never text */
  --color-actor-1:        #2F5F8A;
  --color-actor-2:        #A86A0C;
  --color-actor-3:        #23786A;
  --color-actor-4:        #7B4F96;
  --color-actor-5:        #5C7420;

  /* CODE — the code block is dark in both themes, so these have no dark override */
  --color-bg-code:        #151515;
  --color-text-code:      #E8E8E8;
  --color-code-keyword:   #B0AED2;
  --color-code-string:    #86C794;
  --color-code-function:  #6FA3D6;
  --color-code-comment:   #ABABAB;
  --color-code-number:    #F07A5C;
  --color-code-property:  #E2B55A;
  --color-code-operator:  #58BFAA;
  --color-code-tag:       #F28AB0;
}
```

**Rules:**
- Take every colour from a token.
- Alternate the module backgrounds between `--color-bg` and `--color-bg-warm`.
- Use an actor colour for graphics only: a dot, a border or a fill.
- Write actor names and other text in `--color-text`.
- Give every status a text label.

---

## Dark Mode (built into the prebuilt assets)

`styles.css` holds the dark theme under `:root[data-theme="dark"]`. The values are the suite dark set.

```css
:root[data-theme="dark"] {
  color-scheme: dark;

  --color-bg:             #1C1C1C;
  --color-bg-warm:        #151515;
  --color-text:           #E8E8E8;
  --color-text-secondary: #ABABAB;
  --color-text-muted:     #ABABAB;
  --color-border:         #3B3B3B;
  --color-border-light:   #3B3B3B;
  --color-surface:        #252525;
  --color-surface-warm:   #151515;
  --nav-bg:               rgba(28,28,28,0.92);

  --color-accent:         #F07A5C;
  --color-accent-ink:     #1F0D08;
  --color-accent-light:   #40221A;

  --color-success:        #86C794;
  --color-success-light:  #1D2E21;
  --color-error:          #F28AB0;
  --color-error-light:    #3A1A28;
  --color-info:           #ABABAB;
  --color-info-light:     #151515;

  --color-actor-1:        #6FA3D6;
  --color-actor-2:        #DDA44C;
  --color-actor-3:        #58BFAA;
  --color-actor-4:        #BE8AD0;
  --color-actor-5:        #A6BF57;

  --shadow-sm: 0 1px 2px rgba(0,0,0,0.30);
  --shadow-md: 0 4px 12px rgba(0,0,0,0.40);
  --shadow-lg: 0 8px 24px rgba(0,0,0,0.50);
  --shadow-xl: 0 16px 48px rgba(0,0,0,0.60);
}
```

`main.js` adds a theme toggle to the nav. The OS preference sets the first theme. The toggle wins. The choice persists in `localStorage` (`course-theme`). `_base.html` sets the theme before first paint. Do not author any of this per course.

**Rules for module authors:**
- Color everything with tokens. A literal colour breaks one of the two themes.
- For a custom tint, use `color-mix(in srgb, var(--color-accent) 15%, transparent)`.
- Use `--color-bg-code` and `--color-text-code` for code. Both are the same in both themes.

`styles.css` also gives the shared praxisflux token names (`--ink`, `--muted`, `--accent`, `--line`, `--chip`, `--callout-bg`) as aliases of the course tokens. Toolkit snippets can use them. Course modules use the `--color-*` names.

## Table of Contents (built into the prebuilt assets)

`main.js` self-builds a fixed left-rail ToC from the `.module` sections (titles read from each `.module-title`, falling back to nav-dot tooltips). It scroll-spies the active module and collapses via a "hide" button (a slim ☰ tab reopens it; state persists in `localStorage` as `course-toc-hidden`). Below 1280px it becomes a slide-out drawer under the header, toggled by a ☰ button that `main.js` injects into the nav (closes on link tap or tap-outside). No per-course authoring — it appears automatically when a course has 2+ modules with proper `.module-title` headings.

---

## Typography

```css
:root {
  /* FONTS — the suite stacks; nothing is loaded */
  --font-display: "Iowan Old Style","Palatino Linotype",Palatino,"Book Antiqua",Georgia,serif;
  --font-body:    system-ui,-apple-system,"Segoe UI",Roboto,"Helvetica Neue",Arial,sans-serif;
  --font-mono:    ui-monospace,"SF Mono",Menlo,Consolas,"Liberation Mono",monospace;

  /* --- TYPE SCALE (1.25 ratio) --- */
  --text-xs:   0.75rem;    /* 12px — labels, badges */
  --text-sm:   0.875rem;   /* 14px — secondary text, code */
  --text-base: 1rem;       /* 16px — body text */
  --text-lg:   1.125rem;   /* 18px — lead paragraphs */
  --text-xl:   1.25rem;    /* 20px — screen headings */
  --text-2xl:  1.5rem;     /* 24px — sub-module titles */
  --text-3xl:  1.875rem;   /* 30px — module subtitles */
  --text-4xl:  2.25rem;    /* 36px — module titles */
  --text-5xl:  3rem;       /* 48px — hero text */
  --text-6xl:  3.75rem;    /* 60px — module numbers */

  /* --- LINE HEIGHTS --- */
  --leading-tight:  1.15;  /* headings */
  --leading-snug:   1.3;   /* subheadings */
  --leading-normal: 1.6;   /* body text */
  --leading-loose:  1.8;   /* relaxed reading */
}
```

The fonts are system stacks. Do not load a font. Set no text below 12px.

**Rules:**
- Module numbers: `--text-6xl`, font-display, weight 800, `--color-accent` with 15% opacity
- Module titles: `--text-4xl`, font-display, weight 700
- Screen headings: `--text-xl` or `--text-2xl`, font-display, weight 600
- Body text: `--text-base` or `--text-lg`, font-body, `--leading-normal`
- Code: `--text-sm`, font-mono
- Labels/badges: `--text-xs`, font-mono, uppercase, letter-spacing 0.05em

---

## Spacing & Layout

```css
:root {
  --space-1:  0.25rem;   /* 4px */
  --space-2:  0.5rem;    /* 8px */
  --space-3:  0.75rem;   /* 12px */
  --space-4:  1rem;      /* 16px */
  --space-5:  1.25rem;   /* 20px */
  --space-6:  1.5rem;    /* 24px */
  --space-8:  2rem;      /* 32px */
  --space-10: 2.5rem;    /* 40px */
  --space-12: 3rem;      /* 48px */
  --space-16: 4rem;      /* 64px */
  --space-20: 5rem;      /* 80px */
  --space-24: 6rem;      /* 96px */

  --content-width:     800px;   /* standard reading width */
  --content-width-wide: 1000px; /* for side-by-side layouts */
  --nav-height:        50px;
  --radius-sm:  8px;
  --radius-md:  12px;
  --radius-lg:  16px;
  --radius-full: 9999px;
}
```

**Module layout:**
```css
.module {
  min-height: 100dvh;       /* fallback: 100vh */
  scroll-snap-align: start;
  padding: var(--space-16) var(--space-6);
  padding-top: calc(var(--nav-height) + var(--space-12));
}
.module-content {
  max-width: var(--content-width);
  margin: 0 auto;
}
```

---

## Shadows & Depth

```css
:root {
  --shadow-sm: 0 1px 2px rgba(0,0,0,0.05);
  --shadow-md: 0 4px 12px rgba(0,0,0,0.08);
  --shadow-lg: 0 8px 24px rgba(0,0,0,0.10);
  --shadow-xl: 0 16px 48px rgba(0,0,0,0.12);
}
```

Shadows are black. The dark theme raises the alpha values.

---

## Animations & Transitions

```css
:root {
  --ease-out:    cubic-bezier(0.16, 1, 0.3, 1);
  --ease-in-out: cubic-bezier(0.65, 0, 0.35, 1);
  --duration-fast:   150ms;
  --duration-normal: 300ms;
  --duration-slow:   500ms;
  --stagger-delay:   120ms;
}
```

**Scroll-triggered reveal pattern:**
```css
.animate-in {
  opacity: 0;
  transform: translateY(20px);
  transition: opacity var(--duration-slow) var(--ease-out),
              transform var(--duration-slow) var(--ease-out);
}
.animate-in.visible {
  opacity: 1;
  transform: translateY(0);
}

/* Stagger children */
.stagger-children > .animate-in {
  transition-delay: calc(var(--stagger-index, 0) * var(--stagger-delay));
}
```

**JS setup for stagger:**
```javascript
document.querySelectorAll('.stagger-children').forEach(parent => {
  Array.from(parent.children).forEach((child, i) => {
    child.style.setProperty('--stagger-index', i);
  });
});
```

**Intersection Observer (trigger reveals):**
```javascript
const observer = new IntersectionObserver((entries) => {
  entries.forEach(entry => {
    if (entry.isIntersecting) {
      entry.target.classList.add('visible');
      observer.unobserve(entry.target); // animate only once
    }
  });
}, { rootMargin: '0px 0px -10% 0px', threshold: 0.1 });

document.querySelectorAll('.animate-in').forEach(el => observer.observe(el));
```

---

## Navigation & Progress

**HTML structure:**
```html
<nav class="nav">
  <div class="progress-bar" role="progressbar" aria-valuenow="0"></div>
  <div class="nav-inner">
    <span class="nav-title">Course Title</span>
    <div class="nav-dots">
      <button class="nav-dot" data-target="module-1" data-tooltip="Module 1 Name"
              role="tab" aria-label="Module 1"></button>
      <!-- one per module -->
    </div>
  </div>
</nav>
```

**Progress bar (CSS-only where possible, JS fallback):**
```javascript
function updateProgressBar() {
  const scrollTop = window.scrollY;
  const scrollHeight = document.documentElement.scrollHeight - window.innerHeight;
  const progress = (scrollTop / scrollHeight) * 100;
  progressBar.style.width = progress + '%';
}
window.addEventListener('scroll', () => {
  requestAnimationFrame(updateProgressBar);
}, { passive: true });
```

**Nav dot states:**
- Default: `border: 2px solid var(--color-text-muted)`, empty center
- Current: `border-color: var(--color-accent)`, filled center, subtle glow shadow
- Visited: `background: var(--color-accent)`, filled solid

**Keyboard navigation:**
```javascript
document.addEventListener('keydown', (e) => {
  if (['INPUT', 'TEXTAREA'].includes(e.target.tagName)) return;
  if (e.key === 'ArrowDown' || e.key === 'ArrowRight') { nextModule(); e.preventDefault(); }
  if (e.key === 'ArrowUp' || e.key === 'ArrowLeft') { prevModule(); e.preventDefault(); }
});
```

---

## Module Structure

**HTML template for each module:**
```html
<section class="module" id="module-N" style="background: var(--color-bg or --color-bg-warm)">
  <div class="module-content">
    <header class="module-header animate-in">
      <span class="module-number">0N</span>
      <h1 class="module-title">Module Title</h1>
      <p class="module-subtitle">One-line description of what this module teaches</p>
    </header>

    <div class="module-body">
      <section class="screen animate-in">
        <h2 class="screen-heading">Screen Title</h2>
        <p>Content...</p>
        <!-- Interactive elements, code translations, etc. -->
      </section>

      <section class="screen animate-in">
        <!-- Next screen -->
      </section>
    </div>
  </div>
</section>
```

---

## Responsive Breakpoints

```css
/* Tablet */
@media (max-width: 768px) {
  :root {
    --text-4xl: 1.875rem;
    --text-5xl: 2.25rem;
    --text-6xl: 3rem;
  }
  .translation-block { grid-template-columns: 1fr; } /* stack code/english */
  .pattern-cards { grid-template-columns: 1fr 1fr; }
}

/* Mobile */
@media (max-width: 480px) {
  :root {
    --text-4xl: 1.5rem;
    --text-5xl: 1.875rem;
    --text-6xl: 2.25rem;
  }
  .module { padding: var(--space-8) var(--space-4); }
  .pattern-cards { grid-template-columns: 1fr; }
  .flow-steps { flex-direction: column; }
  .flow-arrow { transform: rotate(90deg); }
}
```

---

## Scrollbar & Background

```css
/* Custom scrollbar */
::-webkit-scrollbar { width: 6px; }
::-webkit-scrollbar-track { background: transparent; }
::-webkit-scrollbar-thumb {
  background: var(--color-border);
  border-radius: var(--radius-full);
}

/* Subtle accent wash on the ground */
body {
  background: var(--color-bg);
  background-image: radial-gradient(
    ellipse at 20% 50%,
    color-mix(in srgb, var(--color-accent) 3%, transparent) 0%,
    transparent 50%
  );
}

/* Page scroll setup */
html {
  scroll-snap-type: y proximity;
  scroll-behavior: smooth;
}
```

---

## Code Block Globals

All code blocks in the course — whether inside translation blocks, standalone snippets, or quiz challenges — must wrap text and never show a horizontal scrollbar. This is a teaching tool, not an IDE.

```css
pre, code {
  white-space: pre-wrap;       /* wrap long lines */
  word-break: break-word;      /* break mid-word if absolutely needed */
  overflow-x: hidden;          /* no horizontal scrollbar — ever */
}
/* Hide scrollbars on code containers */
.translation-code::-webkit-scrollbar,
pre::-webkit-scrollbar {
  display: none;
}
```

Code snippets must be **exact copies** from the real codebase — never modified, trimmed, or simplified. Instead, choose naturally short (5-10 line) sections from the code that illustrate the concept well. If a longer block is needed, show it all — the wrapping CSS will handle readability.

---

## Syntax Highlighting

The code block is dark in both themes: ground `#151515`, text `#E8E8E8`. The syntax colours are the suite dark set.

```css
.code-keyword  { color: var(--color-code-keyword); }  /* if, else, return, function */
.code-string   { color: var(--color-code-string); }  /* "strings" */
.code-function { color: var(--color-code-function); }  /* function names */
.code-comment  { color: var(--color-code-comment); }  /* // comments */
.code-number   { color: var(--color-code-number); }  /* numbers */
.code-property { color: var(--color-code-property); }  /* object keys */
.code-operator { color: var(--color-code-operator); }  /* =, =>, + */
.code-tag      { color: var(--color-code-tag); }  /* HTML tags */
.code-attr     { color: var(--color-code-property); }  /* HTML attributes */
.code-value    { color: var(--color-code-string); }  /* attribute values */
```
