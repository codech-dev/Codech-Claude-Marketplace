# Recipe: share the proposal + prototype as one protected link

> One Cloudflare Pages link for the client: the Track B prototype at `/` (with a "Proposal" pill), the proposal HTML at `/proposal` (tracked, with "Download PDF"), the PDF itself, a branded link preview. Expiry (410 + WhatsApp extension button), per-person visit tracking, a private dashboard, obfuscated JS, `noindex`. Built on `codech-mockup-design`'s protected-share toolkit (`references/protected-share.md`, `scripts/protected-share/`); read that file for the dashboard, scanner noise and query recipes.

**Publishing is outward-facing.** Only run the deploy after the user says to share. Prices in the proposal are recommendations until the user confirms them; say so when you hand over the link.

## One-time per Cloudflare account

`wrangler whoami` (Codech account). D1 `cdx-proposal-tracking` must exist (`wrangler d1 list`); if not, create it and apply `tracking-schema.sql` as in `protected-share.md`.

## Per project

```bash
# 1. toolkit
mkdir -p share/tools
cp <codech-mockup-design>/scripts/protected-share/{protect-build.mjs,middleware.template.js,package.json,tracking-schema.sql} share/tools/
cp <this skill>/scripts/share-build.example.mjs share/tools/build.mjs     # edit the CONFIG block
(cd share/tools && npm install)
printf 'deploy/\ndist/\ntools/stats-key.txt\ntools/node_modules/\n' > share/.gitignore

# 2. sites.json (dashboard site picker + tracked-link base URL)
echo '{ "codech-<project>": { "url": "https://codech-<project>.pages.dev/", "name": "<Project> · proposal + prototype" } }' > share/tools/sites.json

# 3. link preview + favicon (both REQUIRED; see codech-client-proposal references/share-image.md)
#    share/og/: og-share-image.example.html (edit marked text) + hero.webp + codech-logo.png (white)
#    serve share/og over HTTP, screenshot 1200x630 JPEG (Playwright) -> share/og-image.jpg  (< 300 KB)
python <this skill>/scripts/make_favicon.py share/og/codech-logo.png share/favicon.png

# 4. Pages project + dashboard key (secret via a JSON file, never a shell pipe)
wrangler pages project create codech-<project> --production-branch main
K=$(python -c "import secrets,string;print(''.join(secrets.choice(string.ascii_letters+string.digits) for _ in range(24)))")
printf %s "$K" > share/tools/stats-key.txt
T=$(mktemp); printf '{"STATS_KEY":"%s"}' "$K" > "$T"
wrangler pages secret bulk "$T" --project-name codech-<project>; rm -f "$T"      # Git Bash: pass "$(cygpath -w "$T")"

# 5. build, test locally, deploy (always from the project root)
node share/tools/build.mjs                  # -> share/dist/<site>/public (+ functions/_middleware.js)
python -m http.server 8080 -d share/dist/<site>/public    # click through: the obfuscated app.js must still work
node share/tools/build.mjs --deploy
```

The prototype needs a "Proposal" link with `href="Project_Proposal.html"` (works locally) and a footer sentence ending in the `FOOTER_MARKER` text; the build rewrites the link to `/proposal` and appends "This preview link is valid until <date>." It also moves the last inline `<script>` into `assets/app.js` so `protect-build` obfuscates it (inline scripts are only minified).

## Verify (without logging a visit)

```bash
B=https://codech-<project>.pages.dev
for p in / /proposal /og-image.jpg /favicon.png /assets/app.js /<PDF_NAME>; do
  curl -s -b "cdx_me=1" -o /dev/null -w "%{http_code} %{content_type} %{size_download}  $p\n" "$B$p"; done
curl -s -b "cdx_me=1" $B/ | grep -o '<meta property="og:image[^>]*>'      # absolute https URL
curl -sI -b "cdx_me=1" $B/ | grep -i x-robots                             # noindex, nofollow
```

## Tracked link per person

```bash
K=$(cat share/tools/stats-key.txt)
curl -s -b "cdx_key=$K; cdx_me=1" --data-urlencode "label=<Name> (<role>)" --data-urlencode "site=codech-<project>" \
  https://codech-<project>.pages.dev/_stats | grep -o 'Link for <b>[^<]*</b>: <code>[^<]*</code>'
```

Send each person their own `?r=<token>` URL. Record the token (not the key) in project notes.

## Extend or update

Edit the source (Prototype.html / Project_Proposal.md → rebuild HTML/PDF), then `node share/tools/build.mjs --deploy [--expires YYYY-MM-DDT23:59:59+08:00]` and update `DEFAULT_EXPIRES` so a plain rebuild keeps the date. Tracked links keep working. Never deploy `share/deploy/`; never edit `share/dist/`.
