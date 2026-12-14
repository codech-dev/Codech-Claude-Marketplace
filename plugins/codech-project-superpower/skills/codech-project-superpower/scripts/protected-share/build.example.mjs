// Protected client share: Track B prototype at "/" + proposal at "/proposal".
// STAGE 'presales' (default): the interactive proposal with costing (Client_Proposal.html, codech-client-proposal anatomy), no PDF.
// STAGE 'confirmed': the formal A4 proposal (Project_Proposal.html) + PDF download. Formal proposal stays internal until the project is confirmed.
// codech-project-superpower · recipes/protected-share-build.md. Toolkit vendored in scripts/protected-share/.
// Copy to <project>/share/tools/build.mjs next to protect-build.mjs, middleware.template.js, package.json, sites.json
// and (optional) go.json: tracked email links, see go.example.json.
// Optional password: bash share/tools/set-password.sh <SITE> [username], then redeploy.
// Run from anywhere:
//   node share/tools/build.mjs                                   # build only  -> share/dist/<site>
//   node share/tools/build.mjs --deploy                          # build + deploy to Cloudflare Pages
//   node share/tools/build.mjs --deploy --expires 2026-12-25T23:59:59+08:00   # extend the link
// Never deploy share/deploy (readable). Deploy share/dist only (this script does that).
import fs from 'node:fs';
import path from 'node:path';
import { execFileSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';

// ---------------- CONFIG ----------------
const SITE = 'codech-<project>';                      // Cloudflare Pages project (keep the client's name out of it)
const CODE = 'XXXX';                                   // client code in the fingerprint ref
const TZ = 'Asia/Hong_Kong';                           // client's timezone
const ABOUT = 'the <project> proposal link';           // used in the WhatsApp extension request
const D1_NAME = 'cdx-proposal-tracking';               // shared by all Codech shares (wrangler d1 list)
const D1_ID = '<database_id>';
const DEFAULT_EXPIRES = 'YYYY-MM-DDT23:59:59+08:00';   // send date + 7 days, client timezone; update when extending
const STAGE = 'presales';                              // 'presales' | 'confirmed' (see header)
const PDF_NAME = 'Codech-<Project>-Proposal.pdf';      // used only when STAGE = 'confirmed'
const PROTOTYPE = 'Prototype.html', PROPOSAL_PDF = 'Project_Proposal.pdf';
const PROPOSAL = STAGE === 'confirmed' ? 'Project_Proposal.html' : 'Client_Proposal.html';
const WITH_PDF = STAGE === 'confirmed';
const TITLE = '<Project> · Proposal and prototype · Codech';
const OG_DESC = 'Interactive prototype and proposal. Prepared by Codech.';
// Text in the prototype footer to append the validity sentence to (must exist once):
const FOOTER_MARKER = 'are fictional and AI-generated.</p>';
// ----------------------------------------

const argv = process.argv.slice(2);
const opt = (k) => { const i = argv.indexOf('--' + k); return i >= 0 ? argv[i + 1] : undefined; };
const EXPIRES = opt('expires') || DEFAULT_EXPIRES;
const DEPLOY = argv.includes('--deploy');
const TOOLS = path.dirname(fileURLToPath(import.meta.url));
const SHARE = path.dirname(TOOLS), LEAD = path.dirname(SHARE);
const DEP = path.join(SHARE, 'deploy', SITE), DIST = path.join(SHARE, 'dist', SITE);
const URL_ = `https://${SITE}.pages.dev/`;

// expiry date as shown to the client (HK time)
const d = new Date(Date.parse(EXPIRES) + 8 * 3600e3);
const MONTHS = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'];
const until = `${d.getUTCDate()} ${MONTHS[d.getUTCMonth()]} ${d.getUTCFullYear()}`;

const must = (s, a) => { if (!s.includes(a)) throw new Error('marker not found: ' + a.slice(0, 70)); return s; };
const swap = (s, a, b) => must(s, a).replace(a, b);

// 1) assemble the READABLE site
fs.rmSync(DEP, { recursive: true, force: true });
fs.mkdirSync(path.join(DEP, 'assets', 'img'), { recursive: true });

// --- index.html = the prototype ---
let p = fs.readFileSync(path.join(LEAD, PROTOTYPE), 'utf8');
p = p.replace(/<title>[^<]*<\/title>/, `<title>${TITLE}</title>`);
p = p.replace(/<meta name="description"[^>]*>/, `<meta name="description" content="${OG_DESC}">`);
p = p.replace(/<meta property="og:title"[^>]*>/, `<meta property="og:title" content="${TITLE}">`);
p = p.replace(/<meta property="og:description"[^>]*>/, `<meta property="og:description" content="${OG_DESC}">`);
p = p.replace(/<meta property="og:image"[^>]*>/, `<meta property="og:image" content="${URL_}og-image.jpg"><meta property="og:image:width" content="1200"><meta property="og:image:height" content="630"><meta property="og:url" content="${URL_}"><meta name="twitter:card" content="summary_large_image">`);
p = p.replace('<meta name="robots" content="noindex">', '<meta name="robots" content="noindex, nofollow">');
p = swap(p, `href="${PROPOSAL}"`, 'href="/proposal"');                      // the prototype's "Proposal" pill
p = swap(p, FOOTER_MARKER, FOOTER_MARKER.replace('</p>', ` This preview link is valid until ${until}.</p>`));
// move the app script into assets/app.js so protect-build obfuscates it
const sOpen = p.lastIndexOf('<script>'), sClose = p.indexOf('</script>', sOpen);
if (sOpen < 0 || sClose < 0) throw new Error('app script not found');
fs.writeFileSync(path.join(DEP, 'assets', 'app.js'), '(function(){\n' + p.slice(sOpen + 8, sClose) + '\n})();\n');
p = p.slice(0, sOpen) + '<script src="assets/app.js"></script>' + p.slice(sClose + 9);
fs.writeFileSync(path.join(DEP, 'index.html'), p);

// --- proposal.html = the proposal (tracked) + validity; PDF download only when confirmed ---
let q = fs.readFileSync(path.join(LEAD, PROPOSAL), 'utf8');
q = q.replace(/<title>[^<]*<\/title>/, `<title>Proposal · ${TITLE}</title>`);
q = swap(q, '<head>', `<head>
<meta name="robots" content="noindex, nofollow">
<meta property="og:title" content="Proposal · ${TITLE}">
<meta property="og:description" content="Scope, timeline, quotation and pending items. Prepared by Codech.">
<meta property="og:image" content="${URL_}og-image.jpg"><meta name="twitter:card" content="summary_large_image">
<link rel="icon" type="image/png" href="/favicon.png">`);
if (q.includes('Quotation valid for 30 days</div>')) q = q.replace('Quotation valid for 30 days</div>', `Quotation valid for 30 days. Preview link valid until ${until}.</div>`);
const BAR = `<div class="cdx-bar"><a href="/">← Back to the prototype</a>${WITH_PDF ? `<a href="/${PDF_NAME}" download>Download PDF</a>` : ''}</div>
<style>.cdx-bar{position:fixed;top:14px;right:14px;z-index:50;display:flex;gap:8px;font:600 13px Inter,system-ui,sans-serif}
.cdx-bar a{background:#0B0D12;color:#fff;text-decoration:none;padding:10px 14px;border-radius:999px;box-shadow:0 10px 24px -10px rgba(0,0,0,.4)}
.cdx-bar a:first-child{background:#fff;color:#0B0D12;box-shadow:inset 0 0 0 1px #D8D2C5,0 10px 24px -10px rgba(0,0,0,.25)}
@media print{.cdx-bar{display:none}}@media (max-width:600px){.cdx-bar{left:10px;right:10px;justify-content:center}}</style>`;
q = swap(q, '<body>', '<body>\n' + BAR);
// proposal sections are <section class="page">; give them ids so the beacon can record which were read
let si = 0;
q = q.replace(/<section class="(page[^"]*)">/g, (_m, c) => `<section class="${c}" id="s${si++}">`);
// pre-sales guard: the formal proposal and its PDF must not reach the client before confirmation
if (!WITH_PDF && /Project_Proposal/.test(q + p)) throw new Error('presales share still links the formal proposal (Project_Proposal)');
fs.writeFileSync(path.join(DEP, 'proposal.html'), q);

// --- assets ---
for (const f of fs.readdirSync(path.join(LEAD, 'assets', 'img'))) if (f.endsWith('.webp')) fs.copyFileSync(path.join(LEAD, 'assets', 'img', f), path.join(DEP, 'assets', 'img', f));
fs.copyFileSync(path.join(LEAD, 'assets', 'codech-logo-ink.png'), path.join(DEP, 'assets', 'codech-logo-ink.png'));
if (WITH_PDF) fs.copyFileSync(path.join(LEAD, PROPOSAL_PDF), path.join(DEP, PDF_NAME));
for (const f of ['og-image.jpg', 'favicon.png']) { const s = path.join(SHARE, f); if (!fs.existsSync(s)) throw new Error('missing share/' + f); fs.copyFileSync(s, path.join(DEP, f)); }
fs.writeFileSync(path.join(DEP, '_headers'), `/*\n  X-Robots-Tag: noindex, nofollow\n` + (WITH_PDF ? `\n/${PDF_NAME}\n  Content-Disposition: attachment; filename="${PDF_NAME}"\n` : ''));
fs.writeFileSync(path.join(DEP, 'robots.txt'), 'User-agent: *\nDisallow: /\n');
console.log(`assembled ${fs.readdirSync(path.join(DEP, 'assets', 'img')).length} images, expiry ${EXPIRES} (${until})`);

// 2) protected build -> share/dist/<site>/{public,functions}
const stamp = new Date().toISOString().slice(2, 10).replace(/-/g, '');
execFileSync('node', [path.join(TOOLS, 'protect-build.mjs'), '--src', DEP, '--out', DIST, '--ref', `CDX-${CODE}-CP-${stamp}`,
  '--expires', EXPIRES, '--site', SITE, '--sites', path.join(TOOLS, 'sites.json'), '--tz', TZ, '--about', ABOUT,
  '--go', path.join(TOOLS, 'go.json')], { stdio: 'inherit' });   // go.json optional: tracked email links /go/<name>
fs.writeFileSync(path.join(DIST, 'wrangler.toml'),
  `name = "${SITE}"\npages_build_output_dir = "public"\ncompatibility_date = "2026-11-01"\n\n[[d1_databases]]\nbinding = "DB"\ndatabase_name = "${D1_NAME}"\ndatabase_id = "${D1_ID}"\n`);

// 3) deploy from dist/
if (DEPLOY) execFileSync('wrangler', ['pages', 'deploy', '--branch=main', '--commit-dirty=true'], { cwd: DIST, stdio: 'inherit', shell: true });
