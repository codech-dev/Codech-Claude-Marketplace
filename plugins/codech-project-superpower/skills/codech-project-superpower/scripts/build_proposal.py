"""Build an A4 proposal HTML from Project_Proposal.md (codech-project-superpower · recipes/proposal-build-pipeline.md).

Codech design-system styling (light ground, ink headings, champagne-gold accent, Manrope/Inter/JetBrains Mono).
For a client-branded proposal, edit the :root tokens in CSS below.

Usage (from the project root):
  python scripts/build_proposal.py --src Project_Proposal.md --out Project_Proposal.html \
      --logo assets/codech-logo-ink.png --footer "Codech · <Project> proposal · v1.0" \
      [--diagrams _build/diagrams] [--break 11,18]

Markdown conventions:
  * YAML-ish front matter (key: value per line): title, subtitle, client, end_client, code, date,
    duration, version, validity. Values may contain colons (split on the first one only).
  * Top-level sections are "# N. Title". "# 0. Contents {.toc-title}" becomes the TOC page.
  * Raw HTML blocks with markdown="1" (md_in_html): .stats/.stat-card, .callout(.info/.warn),
    .phase-pills/.pill, .gantt table, .figure. "[ASSUMPTION]" renders as a tag.
  * <!--SVG:name--> is replaced by the file <diagrams>/name.svg (hand-written per recipes/architecture-diagram.md).
  * --break lists section numbers that must start on a new printed page (use after checking the PDF for orphaned headings).
Needs: pip install markdown
"""
import argparse
import re
from pathlib import Path

import markdown

ap = argparse.ArgumentParser()
ap.add_argument("--src", default="Project_Proposal.md")
ap.add_argument("--out", default="Project_Proposal.html")
ap.add_argument("--logo", default="assets/codech-logo-ink.png", help="path as referenced from the output HTML")
ap.add_argument("--footer", default="Codech · Proposal · v1.0")
ap.add_argument("--diagrams", default="_build/diagrams")
ap.add_argument("--break", dest="breaks", default="", help="comma-separated section numbers")
ap.add_argument("--chips", default="", help="cover word chips, e.g. 'Interviews · Watched|Leads · Qualified'")
args = ap.parse_args()

text = Path(args.src).read_text(encoding="utf-8")
fm = re.match(r"^---\n(.*?)\n---\n", text, re.S)
if not fm:
    raise SystemExit("front matter (--- ... ---) missing")
meta = {}
for line in fm.group(1).splitlines():
    k, _, v = line.partition(":")
    meta[k.strip()] = v.strip().strip('"')
body_md = text[fm.end():]


def svg(m):
    f = Path(args.diagrams) / (m.group(1) + ".svg")
    if not f.exists():
        raise SystemExit(f"diagram not found: {f}")
    return f.read_text(encoding="utf-8")


body_md = re.sub(r"<!--SVG:([\w-]+)-->", svg, body_md)
html_body = markdown.markdown(body_md, extensions=["tables", "fenced_code", "md_in_html", "attr_list", "sane_lists"], output_format="html5")

PB = {b.strip() for b in args.breaks.split(",") if b.strip()}
sections = []
for part in re.split(r"(?=<h1)", html_body):
    if not part.strip():
        continue

    def _h1(m):
        extra = " pb" if m.group(2) in PB else ""
        return f'<h1{m.group(1)} class="section{extra}"><span class="num">{m.group(2)}</span>'

    part = re.sub(r"<h1([^>]*)>(\d+)\.\s*", _h1, part, count=1)
    part = part.replace('class="toc-title" class="section"', 'class="section toc-title"')
    cls = "page toc-page" if "toc-title" in part[:200] else "page"
    sections.append(f'<section class="{cls}">{part}</section>')

html_sections = "\n".join(sections).replace("[ASSUMPTION]", '<span class="tag">Assumption</span>')
html_sections = re.sub(r'(?<!["=])(https://[a-z0-9./\-]+)', r'<a href="\1">\1</a>', html_sections)

ORBIT = """<svg class="orbit" viewBox="0 0 600 600" aria-hidden="true">
 <g fill="none" stroke="#D4B895" stroke-linecap="round">
  <circle cx="600" cy="0" r="200" stroke-width="2.2"/>
  <circle cx="600" cy="0" r="270" stroke-width="1.6" opacity=".75"/>
  <circle cx="600" cy="0" r="340" stroke-width="1.3" opacity=".55"/>
  <circle cx="600" cy="0" r="410" stroke-width="1" opacity=".35"/>
 </g></svg>"""

chips = "".join(f'<span class="chip"><i></i>{c.strip()}</span>' for c in args.chips.split("|") if c.strip())
labels = [("client", "Prepared for"), ("code", "Project code"), ("end_client", "End client"), ("duration", "Duration"), ("date", "Date"), ("validity", "Validity")]
meta_html = "".join(f"<div><span>{lab}</span>{meta[k]}{(' · ' + meta['version']) if k == 'date' and meta.get('version') else ''}</div>" for k, lab in labels if meta.get(k))
cover = f"""
<section class="cover">
  {ORBIT}
  <img class="logo" src="{args.logo}" alt="Codech">
  <div class="cover-main">
    <div class="eyebrow">Project proposal</div>
    <div class="rule"></div>
    <h1 class="cover-title">{meta.get('title', '')}</h1>
    <p class="cover-sub">{meta.get('subtitle', '')}</p>
    {f'<div class="chips">{chips}</div>' if chips else ''}
  </div>
  <div class="cover-meta">{meta_html}</div>
</section>"""

CSS = r"""
:root{--surface:#FBFAF7;--surface-2:#F3F1EC;--surface-3:#EAE6DD;--card:#fff;--ink:#0B0D12;--text:#3A3F48;--muted:#656A74;--faint:#9A9EA6;--line:#E6E2D9;--line-2:#D8D2C5;--gold:#D4B895;--gold-soft:#EBD9B7;--gold-tint:#F6ECDC;--gold-text:#7A5F37;--sky-tint:#E2EDFF;--sky-text:#1D5FCB;--rose-tint:#FCE7EA;--rose-text:#B03248}
@page{size:A4;margin:18mm 16mm 20mm 16mm;
  @bottom-left{content:"__FOOTER__";font:8pt Inter,sans-serif;color:#9A9EA6}
  @bottom-right{content:"Page " counter(page) " of " counter(pages);font:8pt Inter,sans-serif;color:#656A74}}
@page :first{margin:0;@bottom-left{content:""}@bottom-right{content:""}}
html,body{-webkit-print-color-adjust:exact;print-color-adjust:exact}
*{box-sizing:border-box}
body{margin:0;background:#E9E6DF;font:10.5pt/1.6 Inter,system-ui,sans-serif;color:var(--text)}
.page{background:#fff;max-width:210mm;margin:16px auto;padding:18mm 16mm;box-shadow:0 2px 14px rgba(11,13,18,.08)}
h1,h2,h3{font-family:Manrope,Inter,sans-serif;color:var(--ink);letter-spacing:-.03em}
h1.section{font-size:24pt;line-height:1.15;margin:0 0 6mm;padding-bottom:4mm;border-bottom:1px solid var(--line);page-break-before:auto;break-before:auto;page-break-after:avoid;break-after:avoid;display:flex;margin-top:12mm;align-items:baseline;gap:12px}
h1.section .num{font:600 11pt 'JetBrains Mono',monospace;color:var(--gold-text);background:var(--gold-tint);border-radius:8px;padding:3px 9px;letter-spacing:0;position:relative;top:-4px}
h2{font-size:14pt;margin:7mm 0 3mm;page-break-after:avoid}
h3{font-size:11.5pt;margin:5mm 0 2mm}
p{margin:0 0 3mm}
strong{color:var(--ink)}
a{color:var(--ink);text-decoration-color:var(--gold);text-underline-offset:2px}
table{width:100%;border-collapse:collapse;margin:3mm 0 5mm;font-size:9.4pt;page-break-inside:avoid;break-inside:avoid}
th{font:700 8.4pt Manrope,sans-serif;text-transform:uppercase;letter-spacing:.06em;color:var(--ink);text-align:left;background:var(--surface-2);padding:7px 9px;border-bottom:1px solid var(--line-2)}
td{padding:7px 9px;border-bottom:1px solid var(--line);vertical-align:top}
tr:last-child td{border-bottom:0}
code{font:9pt 'JetBrains Mono',monospace;background:var(--surface-2);padding:1px 5px;border-radius:5px;color:var(--ink)}
pre{background:var(--surface);border:1px solid var(--line);border-radius:12px;padding:12px 14px;font-size:8.6pt;line-height:1.5;page-break-inside:avoid;break-inside:avoid;overflow:auto}
pre code{background:none;padding:0}
ul,ol{padding-left:20px;margin:0 0 4mm}
li{margin:1.2mm 0}
.callout{margin:5mm 0;padding:11px 16px;border-left:4px solid var(--gold);background:var(--gold-tint);border-radius:0 12px 12px 0;font-size:10pt;page-break-inside:avoid;break-inside:avoid}
.callout p:last-child{margin:0}
.callout.info{border-color:#3B82F6;background:var(--sky-tint)}
.callout.warn{border-color:#E0566A;background:var(--rose-tint)}
.stats{display:grid;grid-template-columns:repeat(3,1fr);gap:10px;margin:6mm 0}
.stat-card{background:var(--surface);border:1px solid var(--line);border-radius:16px;padding:13px 14px;page-break-inside:avoid;break-inside:avoid}
.stat-card .k{font:600 7.8pt 'JetBrains Mono',monospace;letter-spacing:.08em;color:var(--gold-text)}
.stat-card .v{font:800 20pt/1.15 Manrope,sans-serif;color:var(--ink);letter-spacing:-.04em;margin:5px 0 4px}
.stat-card .desc{font-size:8.6pt;line-height:1.45;color:var(--muted)}
.phase-pills{display:flex;flex-wrap:wrap;gap:6px;margin:2mm 0 5mm}
.pill{font:600 8.6pt Manrope,sans-serif;padding:5px 11px;border-radius:999px;background:var(--ink);color:#fff}
.pill.gold{background:var(--gold-tint);color:var(--gold-text);border:1px solid var(--gold)}
.figure{margin:4mm 0 6mm;page-break-inside:avoid;break-inside:avoid}
svg.dia{width:100%;height:auto;display:block}
.gantt{page-break-inside:avoid;break-inside:avoid}
.gantt table{table-layout:fixed}
.gantt th:first-child,.gantt td:first-child{width:34%}
.gantt th{text-align:center}.gantt th:first-child{text-align:left}
.gantt td{border:1px solid var(--line);padding:9px 6px}
.gantt td.bar{background:var(--ink)}
.gantt td.bar.gold{background:var(--gold)}
.gantt td.bar.soft{background:var(--gold-tint)}
.tag{font:600 7.6pt 'JetBrains Mono',monospace;letter-spacing:.06em;text-transform:uppercase;background:var(--surface-2);border:1px dashed var(--line-2);color:var(--muted);padding:1px 6px;border-radius:6px;margin-right:4px}
.sw{display:inline-block;width:12px;height:12px;border-radius:4px;border:1px solid var(--line-2);vertical-align:-2px;margin-right:6px}
.toc-page h1.section{margin-top:0}
.toc-page h1.section .num{display:none}
@media print{h1.section.pb{page-break-before:always;break-before:page;margin-top:0}}
@media print{.toc-page{page-break-after:always;break-after:page}}
h2{break-after:avoid}
.toc ol{list-style:none;counter-reset:toc;padding:0;columns:1}
.toc ol li{counter-increment:toc;display:flex;gap:14px;padding:7px 0;border-bottom:1px dashed var(--line-2);margin:0;font:600 11pt Manrope,sans-serif;color:var(--ink)}
.toc ol li::before{content:counter(toc,decimal-leading-zero);font:600 10pt 'JetBrains Mono',monospace;color:var(--gold-text);min-width:24px}
.cover{background:var(--surface);min-height:297mm;max-width:210mm;margin:16px auto;padding:24mm 20mm 22mm;position:relative;overflow:hidden;display:flex;flex-direction:column;page-break-after:always;box-shadow:0 2px 14px rgba(11,13,18,.08)}
.cover .orbit{position:absolute;width:125mm;height:125mm;right:0;top:0}
.cover .logo{height:15mm;width:auto;align-self:flex-start;position:relative}
.cover-main{margin-top:42mm;position:relative}
.eyebrow{font:700 9pt Manrope,sans-serif;letter-spacing:.14em;text-transform:uppercase;color:var(--ink)}
.rule{width:44px;height:4px;border-radius:4px;background:var(--gold);margin:12px 0 18px}
.cover-title{font:800 34pt/1.08 Manrope,sans-serif;letter-spacing:-.045em;color:var(--ink);margin:0 0 12px;max-width:150mm}
.cover-sub{font-size:13pt;color:var(--muted);max-width:130mm;margin:0 0 22px}
.chips{display:flex;flex-wrap:wrap;gap:8px}
.chip{display:inline-flex;align-items:center;gap:8px;background:#fff;border:1px solid var(--line);border-radius:12px;padding:7px 12px;font:500 11.5pt Newsreader,Georgia,serif;color:var(--ink);box-shadow:0 6px 18px rgba(11,13,18,.06)}
.chip i{width:10px;height:10px;border-radius:3px;background:var(--gold)}
.cover-meta{margin-top:auto;display:grid;grid-template-columns:1fr 1fr;gap:14px 28px;font-size:9.6pt;color:var(--ink);border-top:1px solid var(--line-2);padding-top:8mm;position:relative}
.cover-meta span{display:block;font:600 7.6pt 'JetBrains Mono',monospace;letter-spacing:.08em;text-transform:uppercase;color:var(--gold-text);margin-bottom:3px}
@media print{
  body{background:#fff}
  .page{box-shadow:none;margin:0;padding:0;max-width:none}
  .cover{margin:0!important;box-shadow:none!important;height:297mm;min-height:297mm;max-height:297mm}
}
""".replace("__FOOTER__", args.footer.replace('"', "'"))

html = f"""<!DOCTYPE html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>{meta.get('title', 'Proposal')} · Codech proposal</title>
<link rel="preconnect" href="https://fonts.googleapis.com"><link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
<link href="https://fonts.googleapis.com/css2?family=Manrope:wght@500;600;700;800&family=Inter:wght@400;500;600&family=Newsreader:opsz,wght@6..72,500&family=JetBrains+Mono:wght@500;600&display=swap" rel="stylesheet">
<style>{CSS}</style>
</head>
<body>
{cover}
{html_sections}
</body>
</html>
"""
Path(args.out).write_text(html, encoding="utf-8")
print(f"wrote {args.out} ({len(html.splitlines())} lines, {len(html)//1024} KB)")
