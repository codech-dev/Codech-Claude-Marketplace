# Recipe: share the proposal + prototype as one protected link

> One Cloudflare Pages link for the client: the prototype at `/` (with a "Proposal" pill), the proposal at `/proposal` (tracked) and a branded link preview. Self-contained: everything ships in this skill's `scripts/protected-share/` (vendored from `codech-mockup-design`, with `codech-client-proposal`'s password gate built in), so neither plugin is required.

## Which proposal goes on the link (`STAGE` in `build.mjs`)

| Stage | `/proposal` | PDF | When |
|---|---|---|---|
| `presales` (default) | `Client_Proposal.html`: the interactive proposal with costing (`codech-client-proposal` anatomy) | none | Until the client confirms the project |
| `confirmed` | `Project_Proposal.html`: the formal A4 proposal, with "Download PDF" | `PDF_NAME` | After confirmation |

The formal proposal stays internal before confirmation; the build throws if a pre-sales share still links `Project_Proposal`. Deliver the link with the handover email (`handover-email.md`).

**Publishing is outward-facing.** Only deploy after the user says to share. Prices in the proposal are recommendations until the user confirms them; say so when you hand over the link.

## Protection levels

| Level | What the client experiences | Use when |
|---|---|---|
| **1. Link-only (default)** | Opens the link, nothing else | Almost always: the per-person link is the access, and tracking shows who opened it |
| **2. Link + password** | Browser asks for a username + password first; the WhatsApp / LinkedIn preview card still shows | The client asks for it, the brand is unannounced, or the content is under NDA |

Both levels include:

| Layer | Detail |
|---|---|
| Expiry | After the date every page returns **410** with a bilingual 「此預覽連結已過期」 page and a WhatsApp "Request extension" button. After expiry nobody is asked for a password, they see the expiry page. |
| Visit tracking | Per-person `?r=<token>` links; D1 rows per visit (city, ISP, device), reading time and scroll % via a beacon every 15 s, sections seen (`section[id]`). Clicks: taps on links, buttons and `[data-track="Name"]` elements on tracked pages, and tracked email links `/go/<name>?r=<token>` (allow-list in `share/tools/go.json`, https only, redirect always works even after expiry), stored in D1 `events`. Private dashboard at `/_stats?key=…` (Clicks by person, Recent clicks). |
| Copy protection | Minified HTML, obfuscated JS (`assets/app.js`), copyright meta, per-build fingerprint `ref`, `/prototype/*` pages refuse to open in their own tab. |
| noindex | `X-Robots-Tag: noindex, nofollow` and a disallow-all `robots.txt`. |

The password gate lives inside the same `_middleware.js` as tracking (Pages allows one). Do **not** add `codech-client-proposal`'s separate `add-password.sh` middleware to a protected share: it would replace the tracking middleware.

## Files (`scripts/protected-share/`)

| File | Role |
|---|---|
| `build.example.mjs` | Copy to `<project>/share/tools/build.mjs`; edit CONFIG (incl. `STAGE`). Assembles the readable site (prototype → `index.html`, proposal → `proposal.html`, PDF when confirmed, images, share card), moves the prototype's inline script to `assets/app.js`, runs `protect-build.mjs`, writes `wrangler.toml`, deploys with `--deploy` |
| `protect-build.mjs` | Compiles/minifies/obfuscates, injects the beacon, generates `functions/_middleware.js` from the template |
| `middleware.template.js` | Expiry, tracking, `/_stats` dashboard, optional password gate (`PROPOSAL_PASSWORD` secret), `cache-control: no-store` on every HTML and PDF response (Pages' edge cache otherwise keeps a withdrawn page for days) |
| `tracking-schema.sql` | D1 tables `visits`, `links`, `share_settings`, `events` (run again on an existing database to add new tables; all `IF NOT EXISTS`) |
| `go.example.json` | Tracked email links: `{ "whatsapp": "https://wa.me/...", "felli": "https://felli.my" }` → `/go/<name>?r=<token>`. Copy to `share/tools/go.json` (optional) |
| `package.json` | Build dependencies (`npm install` in `share/tools`) |
| `sites.example.json` | Dashboard site picker + tracked-link base URLs |
| `set-password.sh` | Turns the password gate on (you type the password) or off |

Plus `scripts/og-share-image.example.html` (1200×630 link-preview card) and `scripts/make_favicon.py`.

## One-time per Cloudflare account

```bash
wrangler whoami                                             # Codech account
wrangler d1 list                                            # look for cdx-proposal-tracking
wrangler d1 create cdx-proposal-tracking                    # only if missing; note the database_id
wrangler d1 execute cdx-proposal-tracking --remote --file scripts/protected-share/tracking-schema.sql
```

## Per project

```bash
# 1. toolkit
mkdir -p share/tools
cp <skill>/scripts/protected-share/{protect-build.mjs,middleware.template.js,package.json,tracking-schema.sql,set-password.sh} share/tools/
cp <skill>/scripts/protected-share/build.example.mjs share/tools/build.mjs      # edit CONFIG: SITE, CODE, TZ, ABOUT, D1_ID, DEFAULT_EXPIRES, PDF_NAME, TITLE, FOOTER_MARKER
cp <skill>/scripts/protected-share/go.example.json share/tools/go.json          # edit: the email's WhatsApp + portfolio links
cp <skill>/scripts/protected-share/sites.example.json share/tools/sites.json    # { "<SITE>": { "url": "https://<SITE>.pages.dev/", "name": "<Project> · proposal + prototype" } }
(cd share/tools && npm install)
printf 'deploy/\ndist/\ntools/stats-key.txt\ntools/node_modules/\n' > share/.gitignore

# 2. link preview + favicon (both required; without them WhatsApp shows a blank tile)
#    share/og/: og-share-image.example.html (edit the marked text) + hero.webp + codech-logo.png (white)
#    serve share/og over HTTP, screenshot 1200x630 as JPEG -> share/og-image.jpg (< 300 KB)
python <skill>/scripts/make_favicon.py share/og/codech-logo.png share/favicon.png

# 3. Pages project + dashboard key (secret via a JSON file, never a shell pipe: CR/LF breaks it)
wrangler pages project create <SITE> --production-branch main
K=$(python -c "import secrets,string;print(''.join(secrets.choice(string.ascii_letters+string.digits) for _ in range(24)))")
printf %s "$K" > share/tools/stats-key.txt
T=$(mktemp); printf '{"STATS_KEY":"%s"}' "$K" > "$T"
wrangler pages secret bulk "$T" --project-name <SITE>; rm -f "$T"        # Git Bash: "$(cygpath -w "$T")"

# 4. (level 2 only) password: the USER types it; never invent client credentials
bash share/tools/set-password.sh <SITE> client

# 5. build, test the built folder locally, deploy (always from the project root)
node share/tools/build.mjs
python -m http.server 8080 -d share/dist/<SITE>/public    # click through: the obfuscated app.js must still work
node share/tools/build.mjs --deploy
```

The prototype needs a "Proposal" link to the proposal file (`href="Client_Proposal.html"` in pre-sales, `href="Project_Proposal.html"` when confirmed; works locally) and a footer sentence ending in `FOOTER_MARKER`; the build rewrites the link to `/proposal` and appends "This preview link is valid until <date>."

## Verify (without logging a visit)

```bash
B=https://<SITE>.pages.dev
for p in / /proposal /og-image.jpg /favicon.png /assets/app.js; do        # add /<PDF_NAME> when STAGE = 'confirmed'
  curl -s -b "cdx_me=1" -o /dev/null -w "%{http_code} %{content_type} %{size_download}  $p\n" "$B$p"; done
curl -s -b "cdx_me=1" $B/ | grep -o '<meta property="og:image[^>]*>'      # absolute https URL
curl -sI -b "cdx_me=1" $B/ | grep -i x-robots                             # noindex, nofollow
curl -sI -b "cdx_me=1" $B/proposal | grep -i cache-control                 # no-store
```

Level 2: expect `401` on `/`, `/proposal`, `/assets/app.js` without credentials, `200` on `/og-image.jpg`, `/favicon.png`, `/robots.txt`, and `200` with `curl -u client:<password>`. (Verified end to end on a throwaway project, 2026-12-11.)

## Tracked link per person

```bash
K=$(cat share/tools/stats-key.txt)
curl -s -b "cdx_key=$K; cdx_me=1" --data-urlencode "label=<Name> (<role>)" --data-urlencode "site=<SITE>" \
  https://<SITE>.pages.dev/_stats | grep -o 'Link for <b>[^<]*</b>: <code>[^<]*</code>'
```

Send each person their own `?r=<token>` URL (and, at level 2, the password through a different channel). Record the token, never the key, in project notes.

## Daily use

| Task | How |
|---|---|
| Dashboard | `https://<SITE>.pages.dev/_stats?key=<stats-key.txt>`. Open it once on every device you check from: it sets `cdx_me`, which excludes that browser from tracking. |
| Extend | `node share/tools/build.mjs --deploy --expires YYYY-MM-DDT23:59:59+08:00`, and update `DEFAULT_EXPIRES` so a plain rebuild keeps the date. Tracked links keep working. |
| Change content | Edit the source (Prototype.html, Client_Proposal.html; after confirmation Project_Proposal.md → rebuild HTML/PDF), then rebuild and deploy. Never edit `share/dist/`; never deploy `share/deploy/`. |
| Password off | `bash share/tools/set-password.sh <SITE> --off`, then redeploy. |
| Real people vs scanners | Visits with no token in the first hours are certificate-transparency scanners (0 s, 0% scroll, hosting ISPs). People run JavaScript, so they produce reading time and scroll. |
| Raw visits | `wrangler d1 execute cdx-proposal-tracking --remote --json --command "SELECT datetime(ts/1000,'unixepoch','+8 hours') t, path, token, city, org, device, seconds, scroll FROM visits WHERE site='<SITE>' AND vid!='bot' ORDER BY ts DESC"` |
