# Track B: Experience Prototype (single-file vanilla HTML)

> For anything a buyer or the public looks at: landing pages, campaign microsites, content or event hubs, launch pages, brand sites. Built with the **taste skill** (`design-taste-frontend`) and **Codex imagegen** photography. Worked example: the Campaign Content Hub prototype (HK agency lead, 2026-12), accepted after a Track A-style version was rejected as "too plain, AI slop".

## Why not React here

| Concern | Track A (React CDN) | Track B (vanilla) |
|---|---|---|
| What the client judges | Flows and data | Look, feel, motion, imagery |
| First paint | Babel compiles JSX in the browser | Instant |
| Copy protection on share | Inline JSX is hard to obfuscate | One extracted `app.js`, obfuscated by `protect-build` |
| Closeness to the real build | Low (real site is static) | High (Astro/static output looks the same) |

## Before writing code

1. Invoke `design-taste-frontend`; output the **Design Read** line and the three dials. Example from the worked case:
   > Reading this as: a B2B campaign microsite for C-suite tech buyers, with a cinematic "streaming originals" language (Bloomberg Originals / Apple TV+), leaning toward native CSS, vanilla JS and generated broadcast photography. VARIANCE 7, MOTION 7, DENSITY 4.
2. Start the Codex image batch in the background (`recipes/codex-imagegen-batch.md`). Write the page while it renders.
3. Archive the previous version: `_archive/Prototype-vN.html`.

## Locks (decide once, apply everywhere)

| Lock | Rule | Worked example |
|---|---|---|
| Theme | One theme for the whole page; no section flips | Dark `#0C0D10`, text `#ECEAE5` |
| Accent | One accent; status colours only for real state | Signal orange `#FF6B2C`, swappable via `data-accent` |
| Radius | Documented rule | Buttons pill, cards and media 18px, inputs 10px |
| Type | Not Inter by default; display + mono pair | Geist 400-800 + Geist Mono 500-600 |
| Icons | One library from the taste list; never hand-drawn paths | Phosphor via `https://unpkg.com/@phosphor-icons/web@2.1.1` (`<i class="ph ph-play">`, `ph-fill`) |
| Dashes | Zero `—` / `–` in any visible text | Use a full stop, comma, colon or hyphen |

## File skeleton

```html
<!DOCTYPE html>
<html lang="en" data-accent="signal">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover">
<title>{{Series}} | {{Kind}} (Prototype)</title>
<meta name="description" content="…"> <meta property="og:title" content="…"> <meta property="og:description" content="…">
<meta property="og:image" content="assets/img/hero.webp"> <meta name="robots" content="noindex">
<link rel="preload" as="image" href="assets/img/hero.webp" fetchpriority="high">
<link href="https://fonts.googleapis.com/css2?family=Geist:wght@400;500;600;700;800&family=Geist+Mono:wght@500;600&display=swap" rel="stylesheet">
<script src="https://unpkg.com/@phosphor-icons/web@2.1.1"></script>
<style>
:root{
  --bg:#0C0D10; --bg-2:#111317; --card:#16181D; --line:rgba(236,234,229,.09); --line-2:rgba(236,234,229,.18);
  --text:#ECEAE5; --muted:#A3A7AF; --faint:#6E737C;
  --accent:#FF6B2C; --accent-2:#FF8752; --on-accent:#0E0F11; --ok:#3DD68C; --err:#FF7A85;
  --r:18px; --r-in:10px; --ease:cubic-bezier(.16,1,.3,1);
  --font:'Geist',system-ui,sans-serif; --mono:'Geist Mono',ui-monospace,monospace;
}
[data-accent="cobalt"]{--accent:#6B8FFF;--accent-2:#8CA8FF}   /* brand presets for the controls panel */
[data-accent="jade"]{--accent:#2FD2A0;--accent-2:#5DE0B8}
[hidden]{display:none!important}                                /* display:grid/flex would beat the attribute */
body::after{content:"";position:fixed;inset:0;z-index:5;pointer-events:none;opacity:.05;background-image:url("data:image/svg+xml,…feTurbulence…")} /* film grain, fixed layer only */
@media (prefers-reduced-motion:reduce){*,*::before,*::after{animation:none!important;transition:none!important}.reveal,.rise{opacity:1;transform:none}}
</style>
</head>
<body>
  <header class="hdr" id="hdr">…</header>          <!-- fixed, transparent over the hero, .solid after it -->
  <main>
    <section class="hero" id="top">…</section><div id="heroEnd"></div>
    <section class="sec" id="…">…</section>       <!-- every section has an id: nav highlight + share-tracking "sections seen" -->
  </main>
  <footer>… placeholder disclosure + (on share) link validity …</footer>
  <!-- overlays: theatre, form drawer + scrim, mobile sheet, cookie banner, toast -->
  <!-- prototype: .proto-dock (Proposal link + Controls pill), .ctl panel, .admin overlay -->
  <script> /* ONE inline script, last in <body>: data, state, render, events, admin, boot */ </script>
</body>
</html>
```

Keep all JS in one final inline `<script>`: the share build moves it to `assets/app.js` and obfuscates it (`recipes/protected-share-build.md`).

## Section patterns (pick by content; never two sections with the same layout)

### Full-bleed photo hero
- `min-height:min(100dvh,900px)`, content aligned bottom-left, image `object-fit:cover` with `object-position` toward the subjects, scrim `linear-gradient(90deg, bg .92 → .08)` plus a bottom fade into the page.
- Max 4 text elements: eyebrow, H1 (≤ 2 lines: `font-size:clamp(46px,6.2vw,94px); max-width:13.5ch`), sub-copy ≤ 20 words, two CTAs.
- Motion: image settles from `scale(1.08)` over 2.6 s; text rises in with 120 ms stagger.
- Optional: a glass "latest item" chip bottom-right that opens the player.
- Mobile: image fills the top, text below with a bottom-up scrim; hide the chip.

### Accordion image slider (3-6 items)
```css
.acc{display:flex;gap:12px;height:600px}
.ep{flex:1 1 0;min-width:0;border-radius:var(--r);overflow:hidden;position:relative;transition:flex-grow .8s var(--ease)}
.ep.on{flex-grow:3.4}
.ep:not(.on) .ep-img{filter:grayscale(.65) brightness(.7)}
.ep-more{display:grid;grid-template-rows:0fr;opacity:0;transition:grid-template-rows .7s var(--ease),opacity .5s}  /* height:auto animation */
.ep.on .ep-more{grid-template-rows:1fr;opacity:1}
.ep-more>div{overflow:hidden}
@media (max-width:900px){.acc{flex-direction:column;height:auto}.ep,.ep.on{flex:none;min-height:470px;display:flex;flex-direction:column;justify-content:flex-end}
  .ep-body{position:relative;padding:120px 22px 22px}.ep .ep-more{grid-template-rows:1fr;opacity:1}.ep-acts{flex-wrap:wrap}}
```
JS: `mouseenter` sets active only when `matchMedia('(hover:hover) and (min-width:901px)')`; click sets active; Enter plays the active one; Left/Right arrows move focus and selection. Inner buttons call `stopPropagation`.

### Theatre overlay (video)
Full-screen `position:fixed` layer, `backdrop-filter:blur(20px)`, grid `1fr 380px`: player + side panel (title, guest faces, numbered takeaways, primary CTA, "Open on YouTube", "Copy link"), then a 4-up episode strip.
- **Official YouTube only, click-to-load facade**: poster image + accent play disc; on click swap to
  `https://www.youtube-nocookie.com/embed/<id>?autoplay=1&rel=0&modestbranding=1&playsinline=1` with `allow="autoplay; encrypted-media; picture-in-picture"` and `referrerpolicy="strict-origin-when-cross-origin"`. Views still count on the channel.
- Unreleased item: poster + "Premiere <date>, 10:00 HKT" + "Add to calendar".
- Deep link `#episode-N` opens it on load; `history.replaceState` on switch; Esc closes; focus returns to the opener.
- Placeholder video while the client's links are missing: `M7lc1UVf-VE` (YouTube's public IFrame API demo).

### Scroll-lit pull quote
Split the quote into word spans; while the quote is on screen, a rAF loop (started and stopped by an IntersectionObserver, never a `scroll` listener) lights words up to the scroll progress. Accent words get a separate class name that **no layout uses** (`.hot`, not `.acc`).
```js
const tick=()=>{const r=q.getBoundingClientRect(),vh=innerHeight;
  const p=Math.min(1,Math.max(0,(vh*.85-r.top)/(r.height+vh*.35)));const k=Math.round(p*spans.length*1.15);
  spans.forEach((s,i)=>s.classList.toggle('lit',i<k));if(visible)raf=requestAnimationFrame(tick)};
```
Reduced motion: all words lit, no loop. Keep the quote ≤ 3 lines, typographic quotes, attribution with a link to the episode.

### Name list + sticky portrait preview (people)
Left: large names (`clamp(26px,3vw,42px)`, dimmed to `--faint`, active in `--text` and nudged 10px); right: `position:sticky; top:104px` portrait (height `min(54vh,500px)`, `object-position:50% 22%`) with name, role, bio and episode chips. Hover **and focus** switch the person; crossfade by appending a new `<img class="out">`, removing `.out` on the next frame and fading the old one.
Mobile: the list becomes a horizontal scroll-snap row of portrait cards (`grid-auto-flow:column; grid-auto-columns:72%`); tap opens a bottom sheet.

### Bento downloads with tilt
Grid `1.25fr 1fr 1fr` × 2 rows, exactly N cells for N items (4 items: tall featured left, two top right, one wide bottom right). Covers: the matching photo in `grayscale(1) brightness(.55)` under an accent gradient, brand mark, title, "Whitepaper from episode 01". Tilt: `pointermove` → `perspective(1200px) rotateX(±2deg) rotateY(±2.5deg)`, only on `(hover:hover)` and without reduced motion.

### Timeline + calendar
Vertical line, done / next (accent ring) / future dots, dates in mono. "Add to calendar" downloads a real `.ics`:
```js
const stamp=d=>new Date(d).toISOString().replace(/[-:]/g,'').replace(/\.\d{3}/,'');
// VEVENT: UID, DTSTAMP, DTSTART (release+':00+08:00'), DTEND (+30 min), SUMMARY, DESCRIPTION; join with \r\n
```

## Interactions that must really work

| Brief item | Prototype behaviour |
|---|---|
| Gated download form | Right-side drawer over a blurred scrim; labels above inputs, errors below; validation on submit; business-email rule against an editable blocked-domain list; required privacy consent + separate unticked marketing consent; collection statement text; honeypot; "Verified you're human" Turnstile stand-in; 800 ms sending state; success with download + "the rest of the series" list; remembers the visitor (`localStorage`) and skips the form next time |
| Download | Real file: a minimal valid PDF built in the browser (`%PDF-1.4`, 5 objects, computed xref offsets) named after the item |
| CRM / integration choice | Controls panel switch (e.g. "B: Native form / A: Marketo"); the form shows which option it is; admin explains where leads go |
| Tracking pixels | Controls panel log of exactly what each platform would receive (`lintrk('track',…)`, `gtag('event','conversion',…)`), queued until cookie consent, dropped on reject, never on a rejected submission |
| Cookie consent | Bottom-left card, Reject / Accept with equal weight, "Cookie settings" in the footer reopens it |
| Editing / exports | Admin overlay: sign-in (email → one-time code), list + edit drawer (YouTube link with live thumbnail `https://i.ytimg.com/vi/<id>/mqdefault.jpg`), leads table with search + filter + **real CSV export** (UTF-8 BOM, quoted fields), settings; edits persist and re-render the public page |

## Prototype controls panel

A light pill dock bottom-right: `Proposal` (link to the proposal; `/proposal` on the share) and `PROTOTYPE · Controls`. The panel holds: accent presets "from the guidelines", option switches for undecided scope, the integration log, "Open admin", "Reset demo" (clears this prototype's `localStorage` prefix only). Hide the dock while the panel or admin is open.

## Content rules

- **Placeholder brand** with an invented, believable name and a simple geometric SVG mark; "placeholder brand" next to the logo.
- **Locale-true people and companies** (Hong Kong, Singapore, Malaysia names that are not "Sarah Chan"/"John Doe"); fictional companies with plausible names.
- **Footer disclosure**: "Prototype by Codech: speakers, companies and imagery are fictional and AI-generated."
- Copy register: plain, specific, one voice; no "elevate / seamless / unleash"; no em dashes.

## Pre-hand-over checks (in addition to the taste Pre-Flight)

- `grep -c "—\|–" Prototype.html` returns 0.
- No class name is used both as a layout block and as a state/modifier.
- `[hidden]{display:none!important}` present if any element with `display:grid|flex` is toggled by `hidden`.
- Hero H1 measures ≤ 2 lines at 1440 px; CTAs above the fold.
- 390 px: `scrollWidth` ≤ viewport; action rows wrap; overlays scroll.
- Every overlay closes with Esc, the scrim and its × button, and returns focus.
