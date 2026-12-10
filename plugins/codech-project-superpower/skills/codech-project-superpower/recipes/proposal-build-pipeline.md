# Recipe: proposal Markdown → A4 HTML → PDF → visual check

> Keeps `Project_Proposal.md` the single source of truth (skill §2.1) and regenerates the HTML and PDF from it in seconds, so MD and HTML never drift.

## Pipeline

```bash
pip install markdown pymupdf pillow                                        # once
python scripts/build_proposal.py --src Project_Proposal.md --out Project_Proposal.html \
  --logo assets/codech-logo-ink.png --footer "Codech · <Project> proposal · v1.0" \
  --diagrams _build/diagrams --chips "Interviews · Watched|Leads · Qualified" [--break 11,18]
bash scripts/export_pdf.sh Project_Proposal.html                           # headless Chrome, temp profile
python scripts/contact_sheet.py Project_Proposal.pdf _build/shots/sheet.png   # look at it
```

Copy the three scripts into the project's `_build/` if you want the project to be self-contained.

## Writing the Markdown

- **Front matter**: `title`, `subtitle`, `client`, `end_client`, `code`, `date`, `duration`, `version`, `validity`. Values may contain colons.
- **Sections**: `# N. Title`; the contents page is `# 0. Contents {.toc-title}` followed by a `<div class="toc" markdown="1">` numbered list.
- **Components** as raw HTML with `markdown="1"` where the inside is Markdown: `.stats > .stat-card (.k .v .desc)`, `.callout` / `.callout.info` / `.callout.warn`, `.phase-pills > .pill(.gold)`, `.gantt > table` with `td.bar(.gold|.soft)`, `.figure`.
- **Diagrams**: write each SVG by hand per `recipes/architecture-diagram.md`, save as `_build/diagrams/<name>.svg`, reference with `<!--SVG:<name>-->`.
- **Assumptions**: start the line with `[ASSUMPTION]`; it renders as a tag.
- **No em or en dashes** in client-facing text (titles, headings, table cells). Use a colon, comma or hyphen; "n/a" for empty cells.

## Pagination strategy (compact proposals)

Sections **flow**; they do not each start on a new page. Forcing a page per section turns a 24-page proposal into 30 with half-empty pages. After the first export:

1. Render the contact sheet and look for a heading stranded at the bottom of a page or a big table pushed away from its heading.
2. Add those section numbers to `--break` (they start on a fresh page in print only).
3. Re-export and re-check. Two rounds is normal.

The cover is full-bleed (`@page :first { margin:0 }`); the footer shows the `--footer` text left and "Page N of M" right.

## Styling

Default is the Codech design system (light warm ground, ink headings, champagne-gold accent, Manrope / Inter / Newsreader chips / JetBrains Mono labels, orbit arcs on the cover). For a client-branded proposal, edit the `:root` tokens at the top of the CSS in `build_proposal.py`; keep the layout.
