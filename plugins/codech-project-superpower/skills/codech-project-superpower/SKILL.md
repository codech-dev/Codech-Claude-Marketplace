---
name: codech-project-superpower
description: Use when starting any new client or internal software project that needs a complete pre-development deliverable set OR when transitioning an approved pre-dev package into production development. Triggers on phrases like "generate a project proposal", "scope this project", "draft the FSD/SAD/TDD/SRS", "build a PoC prototype", "convert proposal to HTML/PDF", "analyze these requirement docs", "we are ready to proceed development", "scaffold the monorepo", "author the master implementation plan", or "build the proposal and prototype for this lead", "prototype the landing page / campaign site / microsite", "share the proposal link with the client", "draft the reply email for this lead", or when a "Requirements doc" folder OR a `docs/` folder with FSD/SAD/TDD/SRS is present. Orchestrates docx reading, brainstorming, design-taste-frontend (taste skill, for every prototype) + Codex imagegen for premium marketing-style prototypes, the protected Cloudflare share, and the superpowers writing-plans/executing-plans/finishing-a-development-branch skills to take raw requirements through proposal → pre-dev docs → interactive prototype → production codebase.
---

# Codech Project Superpower

## Overview

A 5-phase workflow for going from raw requirements to a complete pre-development deliverable set AND through into production development in one continuous engagement. Captures the Codech approach: bilingual proposals, traceable specs, single-file interactive prototypes, and pixel-faithful production codebases.

**Core principle:** Every artifact serves the next phase. Proposal feeds FSD, FSD feeds SRS, SRS feeds the prototype's data model, prototype validates UX before production code, and the prototype itself becomes the **pixel-diff reference** during Phase 5 development.

**Phase 1–4 = pre-development engagement** (signed off by client before any code is written).
**Phase 5 = production development** (long-running; iterative sub-plans). Only enter Phase 5 after Phase 1–4 are accepted.

## When to Use

**Use this skill when:**
- A "Requirements doc" folder exists in the project (look for `.docx`, `.pdf`, image files, meeting notes)
- User mentions starting a new project, kicking off, scoping, or pre-sales work
- User asks for a project proposal, FSD, SRS, SAD, TDD, or PoC prototype
- User says "let's build a prototype before we commit to the build"
- User says "ready to proceed development", "scaffold the codebase", "start building the system", or asks how to plan the build given an existing pre-dev package (Phase 5 entry)

**Do NOT use this skill for:**
- Bug fixes or feature additions to an existing live system (use targeted skills)
- Internal Codech tooling or build-system changes
- One-off design or documentation requests with no requirements docs

(Phase 5 — production development — is supported when a full Phase 1–4 deliverable set already exists in the project. If the docs are missing or partial, run the missing phases first.)

## Phase Decision Tree

```dot
digraph phases {
  "Has requirement docs?" [shape=diamond];
  "Phase 1: Ingest" [shape=box];
  "Phase 2: Proposal" [shape=box];
  "Client approved proposal?" [shape=diamond];
  "Phase 3: Pre-dev docs" [shape=box];
  "Client wants prototype?" [shape=diamond];
  "Phase 4: PoC prototype" [shape=box];
  "Client signed off pre-dev?" [shape=diamond];
  "Phase 5: Production build" [shape=box];
  "Done (pre-dev only)" [shape=doublecircle];
  "Done (system live)" [shape=doublecircle];
  "Ask for inputs" [shape=box];

  "Has requirement docs?" -> "Phase 1: Ingest" [label="yes"];
  "Has requirement docs?" -> "Ask for inputs" [label="no"];
  "Ask for inputs" -> "Phase 1: Ingest";
  "Phase 1: Ingest" -> "Phase 2: Proposal";
  "Phase 2: Proposal" -> "Client approved proposal?";
  "Client approved proposal?" -> "Phase 3: Pre-dev docs" [label="yes"];
  "Client approved proposal?" -> "Phase 2: Proposal" [label="revise"];
  "Phase 3: Pre-dev docs" -> "Client wants prototype?";
  "Client wants prototype?" -> "Phase 4: PoC prototype" [label="yes"];
  "Client wants prototype?" -> "Client signed off pre-dev?" [label="no"];
  "Phase 4: PoC prototype" -> "Client signed off pre-dev?";
  "Client signed off pre-dev?" -> "Phase 5: Production build" [label="yes, build"];
  "Client signed off pre-dev?" -> "Done (pre-dev only)" [label="no, handoff"];
  "Phase 5: Production build" -> "Done (system live)";
}
```

**Phases are gated.** Do not advance past the proposal until the user explicitly approves. The proposal IS the scope contract. Do not enter Phase 5 without an accepted FSD + SAD + TDD + SRS + Prototype.

## Engagement Size: Scale the Deliverables

Not every engagement is an ERP. Size the package to the deal before Phase 2, say which size you picked in one line, and let the user correct you.

| Size | Typical signal | Proposal | Phase 3 docs | Prototype |
|---|---|---|---|---|
| **Pre-sales lead / small one-off** | Freelance-platform brief, one page or microsite, budget under ~RM 15k / HK$ 30k, 1–3 weeks | **Compact mode** (`templates/proposal-structure.md` §Compact): all 19 sections, N/A ones in one line, sections flow instead of one per page, quotation in §12. About 20–25 pages. | **Skip.** The proposal's module tables (feature IDs) are the spec. | Track B for anything public-facing (§4.0). Shared via protected link (§4.6). |
| **Standard project** | Multi-module system, 1–3 months | Full 19 sections | FSD + SRS; SAD/TDD if infra or integrations are non-trivial | Track A (Option B Journey Tour), Track B for public pages |
| **Large engagement** | ERP, regulated data, several personas, Phase 5 planned | Full, bilingual if the locale asks for it | All four, full traceability | Track A Option B or C |

Writing 40 pages and four spec documents for a HK$ 10k microsite wastes the margin and buries the reader. Going compact is a sizing decision, not a shortcut: every section still exists.

---

## Phase 1 — Ingest Requirements

### 1.1 Discovery

Locate inputs (in priority order):
1. `./Requirements doc/` folder
2. `./requirements/` or `./docs/requirements/` 
3. Files attached or referenced in user message
4. Ask user to point to inputs

### 1.2 Reading by file type

| File type | Tool | Notes |
|---|---|---|
| `.docx` | Use `docx` skill, or `python` via the unpack script | Set `PYTHONIOENCODING=utf-8` on Windows |
| `.pdf` | Native `Read` tool (handles up to 20 pages; for large PDFs read in ranges) | Returns text + images |
| `.jpg` / `.png` (screenshots, diagrams) | Native `Read` tool | Visual content is described |
| `.xlsx` / `.csv` (data samples) | `Bash` + Python or read via `head` | Note structure, not full contents |
| Meeting notes (any format) | Above | Capture pending items separately |

### 1.3 Extraction output

Produce a structured internal summary (do NOT save unless asked):

```
- Client: <name + sector + locale>
- Stakeholders mentioned: ...
- Existing system / pain points: ...
- Modules / features identified: ...
- Hardware / tech constraints: ...
- Compliance / regulatory: ...
- Pending items (client must clarify): ...
- Cited dates / deadlines: ...
- Primary language detected: ...
```

This summary informs every subsequent phase.

---

## Phase 2 — Proposal Generation

### 2.1 Output sequence

1. **Markdown first** (`Project_Proposal.md`) — single source of truth
2. **Styled HTML** (`Project_Proposal.html`) — for client preview, print-ready
3. **PDF** (`Project_Proposal.pdf`) — final deliverable; export via Chrome headless

If bilingual: create `Project_Proposal_EN.md` / `.html` / `.pdf` alongside.

### 2.2 Section structure

Use the 19-section structure documented in `templates/proposal-structure.md`. Do NOT improvise structure — the sections, numbering, and order are battle-tested.

Mandatory sections include:
- Cover (gradient brand block + meta grid)
- Table of Contents
- Executive Summary (with Value Proposition stat-card grid)
- Project Background & Objectives (As-Is/To-Be diagrams, KPI table)
- Scope of Work (phase pills, in-scope/out-of-scope)
- System Architecture (with inline SVG diagram — see `recipes/architecture-diagram.md`)
- Functional Module Specifications (one subsection per module)
- Integration Services
- Hardware Procurement (if applicable)
- Data Migration Plan
- Security & Compliance (locale-specific: PDPO/GDPR/HIPAA)
- Timeline & Milestones (with Gantt + numbered milestones)
- Deliverables
- Training Plan
- Maintenance & Support (with SLA)
- Risk Management
- Acceptance Criteria
- Assumptions, Exclusions & RACI
- **Pending Items** (cross-reference what client must clarify)
- Appendices (Glossary, References, DB entities, API endpoints, brand palette)

### 2.3 Visual conventions

- Brand colors come from client doc OR detected industry default:
  - Agriculture: green `#2E7D32` + gold `#FFB300`
  - Finance: navy `#0D47A1` + silver `#90A4AE`
  - Healthcare: teal `#00838F` + coral `#FF7043`
  - SaaS/Tech: indigo `#3F51B5` + amber `#FFC107`
  - Override with `--brand.primary` and `--brand.accent` if user specifies
- Architecture diagrams: inline SVG only (never ASCII for the final HTML)
- Use shadcn-style design language for any UI mockups in the appendices

### 2.4 PDF export

Use `recipes/pdf-export.md` — applies these settings every time:
- A4 page size with footer page numbers via `@page` rule
- `--no-pdf-header-footer` to suppress Chrome's default URL/date
- `--virtual-time-budget=15000` to allow Google Fonts to load
- Use a temp Chrome profile per export (`--user-data-dir=...`) to avoid locks

**Fastest path (MD stays the source):** `recipes/proposal-build-pipeline.md` — `scripts/build_proposal.py` turns `Project_Proposal.md` into the A4 HTML (cover, TOC, components, SVG placeholders), `scripts/export_pdf.sh` prints the PDF, `scripts/contact_sheet.py` renders all pages on one sheet so you can spot stranded headings and empty pages before showing anyone.

### 2.5 Bilingual handling

If primary language is non-English:
1. Generate the native-language version first
2. Generate the English version with same structure
3. Keep proper nouns (client name, place names) in native script in BOTH versions
4. Code blocks, technical terms, and product names stay in English everywhere
5. System prompts for AI assistants are authored in English even in native-language docs (industry standard)

### 2.6 Approval gate

After generating the proposal, **stop and ask**:
> "Proposal generated. Please review key sections — §4 Scope, §11 Timeline, §18 Pending Items — and let me know if you want to make any changes before we proceed to pre-dev documents."

Wait for explicit approval before Phase 3.

---

## Phase 3 — Pre-Development Documents

Generated in this order, each builds on the prior:

| # | Document | Filename | Owner | Audience |
|---|---|---|---|---|
| 1 | Feature Scope Document | `Feature_Scope_Document.md` | BA | Stakeholders, QA |
| 2 | System Architecture Document | `System_Architecture_Document.md` | Architect | DevOps, Security, Senior Eng |
| 3 | Technical Design Document | `Technical_Design_Document.md` | Lead Engineer | All engineers, DevOps |
| 4 | Software Requirements Specification | `Software_Requirements_Specification.md` | BA + Lead Eng | Everyone (build contract) |

Detailed structure in `templates/pre-dev-docs-structure.md`. Each has:
- Document ID, version, parent doc references
- Module-by-module breakdown
- Feature IDs / REQ IDs / ADRs for traceability
- Sign-off table at bottom

### 3.1 Cross-document traceability

- FSD features (e.g., `F1.5`) → referenced in SRS REQs (e.g., `REQ-POS-FUN-024 → F1.4.1`)
- TDD code structure → references FSD module names
- SRS validation rules → testable in UAT scripts
- Maintain a traceability matrix in SRS §13

### 3.2 ADRs (Architecture Decision Records)

Every significant architectural choice gets an ADR in SAD §13 or a referenced standalone ADR. Format:

```markdown
### ADR-NNN — <decision>
**Context:** ...
**Decision:** ...
**Consequence:** ...
**Status:** Accepted / Proposed / Superseded
```

---

## Phase 4 — PoC Prototype

### 4.0 Pick the prototype track first

Two kinds of prototype, two different toolchains. Pick before scoping.

| Track | Use when the deliverable is… | Stack | Design method |
|---|---|---|---|
| **A — App UI** | An operator tool: ERP, POS, dashboard, admin, portal, multi-screen workflow | Single-file React + Tailwind + Framer Motion (`templates/poc-prototype-html.md`) | `design-taste-frontend` in app-UI mode (§4.2) + shadcn-style language |
| **B — Experience** | Something a buyer or the public looks at: landing page, campaign microsite, event or content hub, brand site, product launch page, portfolio | Single-file vanilla HTML/CSS/JS (`templates/experience-prototype-html.md`) | **`design-taste-frontend`** + **Codex imagegen** photography |

Rules of thumb:
- If the client will judge it by "does it look and feel premium", it is Track B. A plain Track A build of a marketing page reads as AI slop (rejected on the Campaign Hub lead, 2026-12; Track B was accepted).
- A project can need both: Track B for the public site, Track A for its admin. In a Track B prototype, a light admin overlay (sign-in, editor, table, CSV export) is enough; do not build a second app.

### 4.1 Scoping (use brainstorming skill)

Invoke `superpowers:brainstorming` to scope the prototype. Offer 3 options:

| Option | Effort | Description |
|---|---|---|
| **A — Critical Daily Loop** | 1 day | 3 key screens covering the operator's most-used workflow |
| **B — Journey Tour** | 1.5–2 days | 3 short user journeys end-to-end across personas |
| **C — Full Module Tour** | 3–4 days | Every module gets at least one screen |

Default recommendation: **Option B**. Recommend C only if client explicitly wants comprehensive review of all screens.

For **Track B** the page itself is the scope: build the full page plus every interaction the brief names (forms, players, gated content) and a light admin if the brief mentions editing or exports. If the user prefers momentum over questions, state the scope in one line and proceed.

### 4.2 Track A — design direction (use the taste skill, app-UI mode)

Invoke `design-taste-frontend` for every prototype; Track A uses it in **app-UI mode**. The taste skill itself says dashboards and dense product UI are outside its landing-page scope (its §13) and points to real design systems instead, so apply it like this:
- **Design Read** in one line, as in Track B, but for operators: "Reading this as: <app kind> for <role>, with a <calm/dense/technical> language, leaning toward <system>".
- **Pick the component language from its design-system map (§2.A)**: shadcn-style (default for SaaS, ERP, POS, portals), Carbon-style density for analytics, Fluent for Microsoft-adjacent tools. Reimplement its look in the single-file prototype; name the real package in the proposal for the production build.
- **Dials**: `VISUAL_DENSITY` 6-9 (operators scan data), `MOTION_INTENSITY` 3-5 (feedback and state changes, no showpieces), `DESIGN_VARIANCE` 3-5.
- **Keep its universal rules**: one accent and one palette, no AI-purple, not Inter by default (Noto Sans TC + a non-Inter sans for CJK projects), one icon family, full loading / empty / error states, form contrast, no em dashes, realistic locale data.
- **Skip its landing-only rules** (hero stack, eyebrow quotas, marquees, image-first sections) on operator screens.

### 4.3 Track A — build the prototype

Single-file HTML at project root: `Prototype.html`. Architecture documented in `templates/poc-prototype-html.md`. Key technical decisions:

- **No build step.** All libraries via CDN with `<script type="importmap">`.
- **React 18** + **Tailwind CSS Play CDN** + **Framer Motion 11** + **Lucide React**.
- **Babel Standalone** required for JSX in browser — without it the page renders blank. See `gotchas.md`.
- **shadcn-style components** reimplemented inline (we can't `npm install` in a single HTML file but the visual language is identical).
- **State-based router** (single `useState` for `view`) — not React Router (overhead for prototype).
- **Sample data** with locale-appropriate names (Hong Kong farm names for an HK ag project, generic names for SaaS, etc.).
- **AI chatbot widget** if the proposal includes AI — scripted streaming conversation, not real LLM call.

### 4.4 Track B — taste + Codex imagegen workflow

The workflow that produced the accepted Campaign Hub prototype. Follow it in order; details and code live in `templates/experience-prototype-html.md` and `recipes/codex-imagegen-batch.md`.

1. **Invoke `design-taste-frontend`** (the taste skill) and read it fully. Do what it asks before any code:
   - one-line **Design Read**: "Reading this as: <page kind> for <audience>, with a <vibe> language, leaning toward <aesthetic>";
   - set the three dials (`DESIGN_VARIANCE`, `MOTION_INTENSITY`, `VISUAL_DENSITY`) from the brief;
   - pick a theme lock (one theme, one accent, one radius rule) and a non-default typeface (Geist + Geist Mono is a good start; not Inter as the default).
2. **Archive** any previous version to `_archive/Prototype-vN.html` before rewriting. Never overwrite a version the user has seen.
3. **Generate the imagery with Codex imagegen** (`recipes/codex-imagegen-batch.md`). Start it in the background right after the Design Read; write the page while it renders (about 2 minutes for 13 images in parallel). Typical set:
   - 1 hero scene, 16:9, with dark negative space on the side where the headline sits;
   - one 16:9 still per content item (episode, product, service), **faceless or back-turned**, so stills never contradict the portraits;
   - head-and-shoulders portraits, 4:5, with **one shared backdrop and lighting line** in every prompt so the set looks like one shoot.
   Convert to WebP (hero ≤ 2000 px, stills ≤ 1600 px, portraits ≤ 900 px), check a contact sheet, and only then wire them in.
4. **Compose with distinct layout families.** No two sections share a layout. Proven set (pick what the content needs, not all of them):
   - full-bleed photo hero, headline max 2 lines, sub-copy ≤ 20 words, 2 CTAs;
   - accordion image slider for 3–6 items (hover or arrow keys widen one panel);
   - theatre overlay for video (page dims, player + takeaways + episode strip);
   - scroll-lit pull quote (words light up as it scrolls through);
   - name list with a sticky crossfading portrait preview (cards on mobile);
   - bento grid with tilt-on-hover covers for downloads;
   - timeline with a real `.ics` calendar download.
5. **Make every brief requirement actually work**, client-side: validation and error states, consent checkboxes, real downloads (PDF blob, CSV, ICS), deep links (`#episode-2`), localStorage persistence. A button that does nothing is a broken prototype.
6. **Add the Prototype controls panel** (bottom-right pill): accent/theme swap ("from the guidelines"), option switches for undecided scope (e.g. Marketo vs native form), a live log of what tracking/integrations would receive, "Open admin", "Reset demo". It sells decisions the client still has to make.
7. **Label the placeholders honestly**: "placeholder brand" next to the logo, and a footer line saying people, companies and imagery are fictional and AI-generated.
8. **Run the taste Pre-Flight** (its section 14) and the project checks: zero em/en dashes on the page, one accent, ≤ 1 eyebrow per 3 sections, no CTA wraps at desktop, hero fits the viewport.

### 4.5 Verify in a real browser (both tracks)

Never hand over a prototype you have not watched work. Serve the folder over HTTP (YouTube and other embeds fail on `file://`), then with Playwright:

| Check | How |
|---|---|
| Console | No errors at load or after each flow (third-party player noise excepted) |
| Desktop | 1440×900 viewport + full-page capture; reveal-on-scroll classes forced on for the capture |
| Mobile | 390×844 full page; `document.documentElement.scrollWidth` must not exceed the viewport |
| Flows | Click through every CTA: open/close overlays, submit a form with a bad then a good value, switch options, admin sign-in + edit + export |
| Hero | Measure headline lines (`height / line-height ≤ 2`) and that the CTAs sit above the fold |

Look at every screenshot before claiming done. Fix and re-shoot; the Campaign Hub needed five rounds of small fixes (class collision, `[hidden]` override, mobile overflow, clipped action rows, off-accent buttons).

### 4.6 Share with the client (protected link)

When the user approves sending, publish the proposal and prototype together as one protected Cloudflare Pages link with `recipes/protected-share-build.md`. The toolkit ships in this skill (`scripts/protected-share/`), so no other plugin is needed:
- the prototype at `/` with a "Proposal" pill, the proposal at `/proposal`;
- **pre-sales handover rule** (`STAGE = 'presales'`, the default): before the project is confirmed, `/proposal` is the **interactive proposal with costing** (`Client_Proposal.html`, built with the `codech-client-proposal` anatomy) and no PDF is published. The formal A4 proposal and its PDF stay internal until the client confirms; then rebuild with `STAGE = 'confirmed'`. The build refuses a pre-sales share that still links `Project_Proposal`;
- **expiry** (default 7 days, 410 page with a WhatsApp extension button), **per-person tracked links** with a private `/_stats` dashboard (who opened, how long, how far, which sections, city and device), **obfuscated JS**, `noindex`;
- an optional **password** (HTTP Basic Auth, from `codech-client-proposal`) built into the same middleware: `set-password.sh` turns it on with a password the user types; link-preview images stay public.

Publishing is outward-facing: get an explicit go-ahead first, never invent client passwords, and send the password through a different channel than the link.

The middleware sends `cache-control: no-store` on every HTML and PDF response. Without it Cloudflare's edge kept a withdrawn `/proposal` and PDF for 7 days after redeploys; if content must disappear from an older share, move it to new paths or a new project.

### 4.7 Handover email

The share link reaches the lead in an email (and a plain-text twin for marketplace message boxes). Follow `recipes/handover-email.md`: concepts, not a fixed layout. Answer the brief's application checklist in its own order, language and words, with every number copied from the interactive proposal; one primary button to the tracked proposal link, the prototype as the secondary link with a preview image; hero and accent from the prototype; closest portfolio site first; a next step with a pre-filled WhatsApp button; the current company signature at full width; an honest AI-imagery and IP footer. Images go on `codech-email-assets.pages.dev`, never on the expiring share. Preview desktop and a 375 px frame, then hand the files to the user: **the user sends it**.

### 4.8 Gotchas reference

**Always** review `gotchas.md` BEFORE building. Common silent-failure traps:
- JSX in `<script type="module">` renders blank without Babel
- Cover pages split across PDF pages without flex column + `margin-top: auto`
- `:first-of-type` matches every section, not the first
- Right-aligned flex clusters need `ml-auto`, not `flex-1` on the sibling
- Stat cards split mid-height without `page-break-inside: avoid`
- Track B: a state class that reuses a layout class name (`.acc` on words vs the `.acc` accordion) silently breaks layout
- Track B: `display:grid/flex` on an element overrides the `hidden` attribute; add `[hidden]{display:none!important}`

---

## Phase 5 — Production Development

Phase 5 is **long-running** (weeks to months). It is NOT one deliverable; it is a series of small, gated sub-plans authored and executed via `superpowers:writing-plans` + `superpowers:executing-plans` (or `superpowers:subagent-driven-development`). The pre-dev docs from Phases 1–4 are the **sources of truth** — never invent requirements that aren't in the FSD/SAD/TDD/SRS.

### 5.1 Sources of truth

| Doc | Authority for |
|---|---|
| FSD | Feature scope, module list, acceptance criteria |
| SAD | System topology, ADRs, deployment shape, infra choices |
| TDD | Module code structure, data model, key algorithms |
| SRS | REQ IDs, validation rules, traceability matrix |
| `Prototype.html` | **Pixel-level visual contract** — the UI MUST match it |

When in doubt, the **SRS REQ IDs win** (they cite back to FSD features and are testable). When a sub-plan would deviate from any source-of-truth doc, document the deviation in the Master Plan §6.2 (deviations) — never silently drift.

### 5.2 Master Implementation Plan

Phase 5 starts with a single **Master Implementation Plan** at `docs/Implementation_Master_Plan.md`. This is the index and contract for all sub-plans. Structure documented in `templates/master-plan-structure.md`. Mandatory sections:

1. Purpose
2. Sources of truth (links to FSD/SAD/TDD/SRS/Prototype)
3. Repo structure (monorepo layout: `apps/{api,web}` + `packages/{shared,ui}`)
4. Traceability map (workstream → FSD features → SRS REQs)
5. Workstream sequence + approval gates
6. Sub-plan index
  - §6.1 Delivery breakdown (what each sub-plan actually shipped)
  - §6.2 Deviations from prototype / pre-dev docs (with rationale)
7. Pixel-diff discipline (Playwright + threshold + cross-platform notes)
8. Stack decisions (locked) — bcrypt 4.0.1, PG 5433 in dev, ubuntu-24.04 CI, etc.
9. Risk register
10. Definition of Done (per workstream)
11. Maintenance & roadmap

### 5.3 Sub-plan iteration loop

Each workstream is a **separate** plan file under `docs/superpowers/plans/YYYY-MM-DD-<workstream>.md`. Recommended sequence:

| # | Sub-plan | Output | Gate before next |
|---|---|---|---|
| 01 | Foundation / monorepo scaffold | uv + pnpm workspace, lint/test/CI green, pixel-diff harness | Local dev up; first baseline image accepted |
| 02 | Auth / RBAC / DB baseline | Login flow + JWT + 2FA + Alembic migrations + audit log | Login screen matches prototype within threshold |
| 03 | First domain module (master data / admin) | First real CRUD + shared `<MasterTable>` abstraction | All admin master screens match prototype |
| 04+ | One sub-plan per remaining FSD module | Module-by-module CRUD + reports + integrations | Each module signed off |
| N | Hardening | Performance, observability, e2e smoke | Pre-production checklist |
| N+1 | UAT + Production cutover | Migration scripts, runbook | Client UAT sign-off |

**Each sub-plan MUST:**
- Cite FSD features + SRS REQs it implements
- List every file it creates/modifies (no "and similar")
- Be TDD (failing test → impl → passing test → commit)
- Have a verification step that runs the actual test command
- Update Master Plan §6.1 + §6.2 when complete

### 5.4 Foundation sub-plan — what's non-obvious

The first sub-plan establishes guardrails that every later sub-plan depends on. **Get these right or pay forever:**

- **Pixel-diff harness from day one** — see `recipes/pixel-diff-harness.md`. The prototype is the visual contract; without an automated check, drift is invisible until the client demos it.
- **Cross-platform baselines** — generate baselines on BOTH the developer's OS (e.g. Windows) and the CI runner's OS (Linux). Font rendering differs enough to fail diff thresholds. Use the official Playwright Docker image (`mcr.microsoft.com/playwright:vX.Y.Z-noble`) to generate Linux baselines from a Windows host.
- **Pin every CI dependency loudly** — Node version in `.nvmrc` + `package.json#engines` + GitHub Actions setup. pnpm 11 needs Node 22.13+ for `node:sqlite`. Mismatch = silent CI red.
- **Match CI runner to baseline platform** — if Linux baselines are `noble`, use `ubuntu-24.04` runners, not `ubuntu-22.04`. Font packages differ.
- **Field-level encryption from the start** — if any column needs encryption, wire it in now (Python reference impl in `recipes/field-level-encryption-python.md`; the AES-GCM-for-random + AES-SIV-for-deterministic split is stack-agnostic). Retrofitting onto existing rows after data lands is painful.
- **Audit table before any mutation route** — every POST/PATCH/DELETE writes an audit event in the same transaction. Add it once, enforce in code review.

### 5.5 Auth sub-plan — universal patterns

These patterns are **stack-agnostic** — apply them no matter what language/framework you choose:

- **Two-token JWT pattern.** Access token (short-lived, ~15min) + refresh token. The refresh token lives in an `HttpOnly` cookie with `SameSite=Lax` and `Path=/auth/refresh` — anything looser is a CSRF risk; anything stricter breaks cross-tab refresh.
- **2FA stage-1 token must use a different audience claim** than the access token, or the client can skip the OTP step.
- **JWT base64url payloads need padding before any base64 decoder** (browser `atob`, etc.). Without it, expiry parsing silently fails on a subset of tokens.
- **Lockout after N (default 5) failed attempts**, recorded in the **audit table** — never in memory, never in a cache. Survives restarts and is admin-visible.
- **Password hashing** uses a memory-hard or well-audited algorithm (bcrypt / argon2 / scrypt). Pin the hashing library version explicitly — major-version bumps break compatibility silently more often than you'd think.
- **Audit every auth event** in the same transaction as the state change: successful login, failed login, lockout, password reset, 2FA enable/disable.

**Reference implementation:** the gotchas list includes specific traps we hit on the CGG ERP stack (Python + passlib + bcrypt). The relevant entries are tagged "Python/FastAPI stack" in `gotchas.md` — read them only if your stack matches. For Node, Go, Rails, etc. the universal patterns above still hold; the specific library pins do not.

### 5.6 Module sub-plan template — universal patterns

For every functional module beyond auth, the sub-plan must cover these **four pattern axes** regardless of stack:

1. **Backend** — one folder per module with a clear file-per-responsibility split
   - **Pattern:** `<module>/{data-model, request/response shapes, business logic, transport adapter}` — names vary by stack but the four roles do not. Transport (HTTP router) only does validation + dependency wiring + business-logic invocation.
   - **Shared CRUD helper** for list/get-or-404/write-audit-event — define once, call everywhere; one fewer place to forget the audit write.
   - **Typed error hierarchy** with HTTP status + machine-readable code. Never throw the framework's HTTP exception from deep in business logic — one handler at the transport edge translates the typed error to a response.
   - **Audit write before transaction commit**, in the same transaction as the change. If audit is a separate transaction, audit and entity can drift.
2. **Frontend** — one hook file per entity, screens composed from shared atoms
   - **Pattern:** CRUD-hook factory parameterised by row/create/update types, so every entity gets `list/get/create/update/delete` in one line.
   - **Shared table + modal + field abstractions** so each new screen is config (columns + form fields) rather than handwritten markup.
   - **Server-state library** (e.g. TanStack Query, SWR, RTK Query) for cache/optimistic updates; **client-state library** (Zustand, Pinia, Redux) for auth/UI state. Don't conflate them.
   - **Pixel-diff spec for every new screen** against the prototype subview — same threshold and cross-platform baseline discipline as the foundation sub-plan (§5.9).
3. **Tests**
   - **Backend:** integration-style — real DB, no mocking the DB. Mock only third-party external services.
   - **Frontend:** unit tests for hooks/logic; visual tests for screens; smoke (real browser) for at least one happy path per module.
4. **Audit + RBAC** — every mutation route is permissioned, every mutation writes an audit event. Enforce in code review.

**Reference implementations:**
- FastAPI + SQLModel: see `recipes/backend-crud-module-fastapi.md`
- (Add `recipes/backend-crud-module-<your-stack>.md` for new stacks — same pattern axes, different code.)

**Applying the pattern to other stacks:**

| Stack | Module layout | Audit pattern | Error pattern |
|---|---|---|---|
| FastAPI + SQLModel | `modules/<name>/{models,schemas,service,router}.py` | `write_audit_event(db, ...)` before `db.commit()` | `AppError` + one `@app.exception_handler` |
| NestJS + Prisma | `<name>/{<name>.entity.ts, <name>.dto.ts, <name>.service.ts, <name>.controller.ts}` | Prisma `$transaction` containing the audit write + the mutation | Custom `HttpException` subclass + filter |
| Rails + ActiveRecord | `app/models/<name>.rb`, `app/services/<name>/`, `app/controllers/<name>_controller.rb` | `ActiveRecord::Base.transaction { ...; AuditEvent.create!(...) }` | `ApplicationError` + `rescue_from` |
| Go + sqlc | `internal/<name>/{store.go, service.go, handler.go}` + `<name>.sql` | Single `Tx` value passed through service + audit insert | Typed sentinel errors + middleware translator |

The discipline (file-per-responsibility, audit-in-same-tx, typed errors, shared CRUD helper, frontend factory + shared atoms) is the contract. The filenames and library names are interchangeable.

### 5.7 CLAUDE.md in the codebase

Phase 5 codebase MUST have a `CLAUDE.md` at the repo root (or `apps/web/CLAUDE.md` + `apps/api/CLAUDE.md` for monorepos). Contents:
- Orientation (1 paragraph: what this codebase is, which docs to read first)
- Commands cheat sheet (dev, lint, test, migrate, baseline-regen)
- Locked architectural choices (cite ADR-NNN, do not relitigate)
- Code conventions (backend module layout, frontend hooks/store pattern, visual-diff harness)
- Gotchas table (the same ones from this skill's `gotchas.md` that apply to this codebase)
- Git + GitHub workflow
- "What to do for a new sub-plan" checklist

This file is consumed by future Claude sessions — it prevents re-discovering the same traps each session.

### 5.8 Cross-session memory

Phase 5 spans many sessions. Maintain auto-memory entries:
- `project_<name>_decisions.md` — locked architectural choices (ADRs cited)
- `project_<name>_status.md` — current phase, pending items, last sign-off
- `project_<name>_phaseN_progress.md` — when starting a new phase, snapshot the prior one before it goes stale

Update memory whenever: client sign-off occurs, a sub-plan completes, a deviation from pre-dev docs is accepted, or a new gotcha is discovered.

### 5.9 Pixel-diff discipline

- Default threshold: `0.001` (0.1% of pixels may differ). Tighter is brittle; looser hides regressions.
- Baselines committed in **two folders**: `chromium-win32/` and `chromium-linux/`. CI uses the Linux set.
- When a real UI change ships, regenerate baselines on BOTH platforms and commit them in the same PR as the code change. PRs that change UI without baseline updates fail CI.
- Use `getByRole("button", { name, exact: true })` not `text=` — substring matches cause flake.
- `page.addInitScript()` closures don't capture outer scope after serialization; pass data via the second-arg payload.

### 5.10 Phase 5 approval gates

| Gate | Action |
|---|---|
| Before first sub-plan | Master Plan reviewed; sources of truth confirmed; stack locked |
| Each sub-plan complete | Run `superpowers:finishing-a-development-branch`; tests green; pixel-diff clean; update Master Plan §6.1/§6.2 |
| Before module sub-plans | Foundation + Auth must be merged and stable |
| Before UAT cutover | All FSD modules done; full SRS traceability matrix complete; runbook written |

---

## Cross-Cutting Concerns

### Locale awareness

| Locale signal | Action |
|---|---|
| Trad Chinese in docs | Proposal in 繁中 + English bilingual; receipts bilingual |
| Simp Chinese in docs | Proposal in 简中; offer Trad Chinese conversion |
| Japanese in docs | Proposal in 日本語; English secondary |
| Mixed/English | Single English proposal; ask if other languages needed |

Always set HTML `lang` attribute correctly. Always pre-connect to Google Fonts for CJK if used.

### Industry awareness

| Industry signal | Compliance section | Recommended palette | Typical modules |
|---|---|---|---|
| Agriculture / cooperative | PDPO (HK), GDPR (EU) | green + gold | POS, inventory, certification, farm mgmt, chatbot |
| Finance / fintech | PCI-DSS, MAS, HKMA | navy + silver | KYC, transactions, reporting, compliance |
| Healthcare | HIPAA, PDPO health | teal + coral | EMR, scheduling, billing, lab |
| E-commerce / retail | PCI-DSS, GDPR | varies | catalog, cart, fulfillment, returns |
| SaaS / B2B tools | SOC 2, GDPR | indigo + amber | workspaces, integrations, billing, admin |

### Brand override

If user provides a `brand.json` or specifies palette explicitly, use that. Otherwise default to industry palette.

---

## Required Sub-Skills

This skill orchestrates the following — invoke when needed:

| Sub-skill | Use for | Phase |
|---|---|---|
| `docx` | Reading and creating Word documents | 1, 2 (output) |
| `superpowers:brainstorming` | Scoping the prototype options + Phase 5 sub-plan scoping | 4, 5 |
| `design-taste-frontend` (taste skill, `Leonxlnx/taste-skill`) | Design direction for every prototype: Design Read, dials, design-system map, anti-slop rules and Pre-Flight (Track B fully, Track A in app-UI mode §4.2). Install: `npx skills add Leonxlnx/taste-skill`. Replaces `ui-ux-pro-max`, retired 2026-12 | 4 |
| Codex CLI `image_gen` (no skill to invoke; see `recipes/codex-imagegen-batch.md`) | Photography for Track B: hero, content stills, portrait sets. Needs `codex` on PATH, signed in to ChatGPT Plus or higher | 4 |
| Playwright (MCP or local) | Browser verification of every prototype (§4.5), PDF page checks | 2, 4 |
| `codech-client-proposal` / `codech-mockup-design` (optional) | Background reading only: share-image rules and the original protected-share docs. The toolkit itself is vendored in `scripts/protected-share/` | 4 |
| `superpowers:writing-plans` | Authoring the Master Plan + every Phase 5 sub-plan | 5 |
| `superpowers:executing-plans` | Inline execution of sub-plans (checkpoint-based) | 5 |
| `superpowers:subagent-driven-development` | Fresh-subagent-per-task execution of sub-plans (preferred for long plans) | 5 |
| `superpowers:finishing-a-development-branch` | Completing each sub-plan (test-verify → merge/PR → cleanup) | 5 |

---

## Output File Conventions

At project root (do not nest in subfolders unless user requests):

```
<project root>/
├── Requirements doc/                     # Input (already exists)
├── Project_Proposal.md
├── Project_Proposal.html
├── Project_Proposal.pdf
├── Project_Proposal_EN.md                # If bilingual
├── Project_Proposal_EN.html
├── Project_Proposal_EN.pdf
├── Feature_Scope_Document.md
├── System_Architecture_Document.md
├── Technical_Design_Document.md
├── Software_Requirements_Specification.md
├── Prototype.html
├── assets/                               # Track B
│   ├── gen/                              # Codex run.sh + raw PNGs + logs (keep, for regeneration)
│   └── img/                              # web-ready WebP used by Prototype.html
├── _archive/                             # previous prototype versions (Prototype-v1.html …)
├── _build/                               # proposal build script, PDF export, screenshots
├── share/                                # protected client link (recipes/protected-share-build.md)
│   ├── tools/                            # build.mjs, protect-build.mjs, sites.json, stats-key.txt (gitignored)
│   ├── og-image.jpg  favicon.png
│   ├── deploy/   (readable, never deployed)   dist/   (deployed)
└── docs/
    └── superpowers/specs/
        └── YYYY-MM-DD-poc-prototype-design.md
```

### Phase 5 codebase layout (monorepo)

When Phase 5 begins, the production codebase typically lives in a sibling folder (e.g. `<project>/<slug>-erp/`) and the Phase 1–4 docs are moved into `<slug>-erp/docs/` so they ship with the repo. Recommended layout:

```
<project>-<slug>/
├── CLAUDE.md                              # Phase 5 orientation
├── README.md
├── docs/                                  # Phase 1–4 docs + master plan
│   ├── Implementation_Master_Plan.md
│   ├── Feature_Scope_Document.md
│   ├── System_Architecture_Document.md
│   ├── Technical_Design_Document.md
│   ├── Software_Requirements_Specification.md
│   ├── Prototype.html
│   └── superpowers/plans/
│       ├── 2026-MM-DD-foundation.md
│       ├── 2026-MM-DD-auth-rbac-db.md
│       └── 2026-MM-DD-<module>.md
├── apps/
│   ├── api/                               # FastAPI/NestJS/etc.
│   └── web/                               # React + Vite
├── packages/
│   ├── shared/
│   └── ui/
├── tests/visual/                          # Pixel-diff specs + baselines
├── docker-compose.dev.yml
└── .github/workflows/ci.yml
```

---

## Templates & Recipes

| File | Purpose |
|---|---|
| `gotchas.md` | Battle-tested pitfalls — READ BEFORE EVERY PHASE |
| `templates/proposal-structure.md` | 19-section proposal structure + CSS conventions |
| `templates/pre-dev-docs-structure.md` | FSD/SAD/TDD/SRS templates with ID schemes |
| `templates/poc-prototype-html.md` | Track A: single-file React prototype scaffold |
| `templates/experience-prototype-html.md` | Track B: single-file vanilla prototype (theme lock, section patterns, controls panel, admin overlay, real downloads) |
| `templates/master-plan-structure.md` | Phase 5 Master Implementation Plan structure (11 mandatory sections) |
| `recipes/pdf-export.md` | Chrome headless export commands |
| `recipes/architecture-diagram.md` | Inline SVG diagram conventions |
| `recipes/proposal-build-pipeline.md` | Proposal MD → A4 HTML (python-markdown + SVG placeholders) → PDF → contact-sheet check |
| `recipes/codex-imagegen-batch.md` | Parallel Codex imagegen batch for Track B photography, prompt recipes, WebP + contact sheet |
| `scripts/` | `build_proposal.py`, `export_pdf.sh`, `contact_sheet.py` (proposal pipeline); `run-imagegen.example.sh`, `to_webp.py` (images); `protected-share/` (build, protect-build, tracking middleware with optional password, D1 schema, `set-password.sh`), `og-share-image.example.html`, `make_favicon.py` (protected share). Copy the `.example` files into the project and edit their CONFIG |
| `recipes/protected-share-build.md` | Publish proposal + prototype as one protected, tracked, expiring Cloudflare Pages link; optional password; `STAGE` presales (interactive proposal, no PDF) or confirmed (formal proposal + PDF) (self-contained toolkit in `scripts/protected-share/`) |
| `recipes/handover-email.md` | The pre-sales reply email that delivers the share: key concepts, email-safe build rules, image hosting on `codech-email-assets`, desktop + 375 px verification |
| `recipes/pixel-diff-harness.md` | Phase 5 — cross-platform Playwright visual regression setup (stack-agnostic; assumes Playwright) |
| `recipes/backend-crud-module-fastapi.md` | Phase 5 — **reference impl** of the CRUD pattern for FastAPI + SQLModel + Alembic. See SKILL §5.6 for the universal pattern. |
| `recipes/field-level-encryption-python.md` | Phase 5 — **reference impl** of AES-256-GCM + AES-256-SIV via SQLAlchemy `TypeDecorator`. For other stacks, the algorithm choice is the same; the binding layer differs. |

---

## Quick Reference

### Trigger phrases and what they map to

| User says | Phase to enter |
|---|---|
| "scope this project" / "what should we build" | Phase 1 + 2 |
| "generate a project proposal from these docs" | Phase 1 + 2 |
| "convert the proposal to HTML and PDF" | Phase 2 (output stage) |
| "draft the FSD" / "create the SRS" | Phase 3 (specific doc) |
| "what documents should we prepare before development" | Phase 3 (all docs) |
| "build a PoC prototype" / "design the UI" | Phase 4 |
| "I want to see the screens" | Phase 4 |
| "build the proposal and prototype for this lead" (freelance brief, small job) | Phase 1 + 2 (compact) + 4 Track B |
| "prototype the landing page / campaign site / microsite" | Phase 4 Track B |
| "the prototype looks plain / AI slop, rework it" | Phase 4 Track B (archive first, §4.4) |
| "share it with the client" / "send the link" | §4.6 protected share (after explicit go-ahead) |
| "draft the reply email" / "email template to send the proposal" | §4.7 handover email |
| "ready to proceed development" / "how should we plan the build" | Phase 5 (Master Plan) |
| "scaffold the monorepo" / "set up the codebase" | Phase 5 sub-plan 01 (foundation) |
| "add auth" / "wire up login" (with pre-dev docs present) | Phase 5 sub-plan 02 (auth) |
| "build the X module" (with pre-dev docs present) | Phase 5 module sub-plan |

### Approval gates (DO NOT skip)

1. After requirements summary → confirm understanding before drafting proposal
2. After proposal → wait for explicit "approved" before pre-dev docs
3. After PoC scope options → wait for client to pick A/B/C
4. Always present visual outputs (HTML, PDF) and ask for feedback before treating them as final
5. **Phase 5 entry** → confirm FSD + SAD + TDD + SRS + Prototype are all accepted before scaffolding any code
6. **Phase 5 Master Plan** → user reviews + approves Master Plan before any sub-plan begins
7. **Each Phase 5 sub-plan** → use `superpowers:finishing-a-development-branch` (tests green + pixel-diff clean + Master Plan §6.1/§6.2 updated) before starting the next sub-plan
8. **Before publishing a share link** → explicit go-ahead from the user; prices in the proposal are recommendations until the user confirms them
9. **Pre-sales** → the client gets the interactive proposal + prototype only; the formal A4 proposal / PDF waits for project confirmation. The handover email is drafted for the user to send, never sent by Claude

### Common file size sanity check

| Output | Typical size |
|---|---|
| `Project_Proposal.md` | ~1,200–2,000 lines |
| `Project_Proposal.html` | ~1,500–3,000 lines (HTML overhead) |
| `Project_Proposal.pdf` | 1.5–3 MB, 40–50 pages |
| `Feature_Scope_Document.md` | ~700–1,000 lines |
| `Technical_Design_Document.md` | ~1,200–1,800 lines |
| `Software_Requirements_Specification.md` | ~1,000–1,500 lines |
| `Prototype.html` (Track A) | ~2,000–3,500 lines (single file with all components) |
| `Prototype.html` (Track B) | ~900–1,400 lines + 10–15 WebP images (40–130 KB each) |
| Compact proposal PDF | 20–25 pages, ~1.2 MB |
| Phase 5 `docs/Implementation_Master_Plan.md` | ~400–800 lines |
| Phase 5 sub-plan (foundation) | ~600–1,200 lines (20–25 tasks) |
| Phase 5 sub-plan (auth) | ~400–800 lines (12–18 tasks) |
| Phase 5 sub-plan (single module) | ~300–600 lines (10–15 tasks) |
| Phase 5 codebase `CLAUDE.md` | ~100–180 lines |

If any output is dramatically smaller, you may have cut corners. Review against templates.

---

## Common Mistakes

| Mistake | Fix |
|---|---|
| Skipping the requirements summary, jumping straight to proposal | Always extract structured summary first; tells you what to include in §18 Pending Items |
| Treating the proposal as a sales doc — light on detail | Proposal IS the scope contract. Pending Items must be explicit |
| Writing FSD without the SRS REQ IDs in mind | Plan ID schemes upfront so traceability works |
| Building prototype without scoping first | Always Phase 4.1 (brainstorming) before 4.3 |
| Using ASCII diagrams in final HTML proposal | Inline SVG only for final deliverables |
| Forgetting Babel Standalone in prototype | Page renders blank with no error in console (because the script never parses) |
| Not pre-connecting to Google Fonts in CJK docs | First-paint flash with system fonts |
| Re-running Chrome export with same profile | File lock error; always use temp profile |
| Building a public-facing page with Track A defaults (React + shadcn, Inter, cards) | Reads as AI slop. Use Track B: taste skill + Codex photography (§4.4) |
| Hand-drawn "fake screenshot" divs or initials avatars instead of images | Generate real images with Codex imagegen; faceless stills + consistent portrait set |
| Handing over without a browser check | Run §4.5 on desktop and mobile; look at every screenshot |
| Full ERP-sized package for a small lead | Size it first (Engagement Size table); compact proposal, no Phase 3 |
| Deploying `share/deploy/` or publishing before the user approves | Deploy only `share/dist/`; ask first |

---

## What Makes This Skill Different

- **Captures actual hard-won lessons**, not theoretical best practices
- **Single-file HTML for proposals AND prototypes** — clients can open in any browser, no infra
- **PDF as first-class citizen** — Chrome headless reliably preserves CSS, SVG, gradients
- **Traceable specs** — every feature gets an ID, every REQ traces back to a feature
- **Locale + industry adaptive** — defaults pick sensible palette/compliance without asking
- **End-to-end coverage** — pre-development (Phases 1–4) AND production development (Phase 5) under one roof, with the prototype acting as the pixel-diff contract between them

This is the Codech approach packaged for reuse. Every future engagement starts at 70% complete and stays coherent through production cutover.
