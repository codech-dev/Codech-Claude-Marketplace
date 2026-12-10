# Share Image (link preview) — REQUIRED

Every proposal URL gets pasted into WhatsApp, email, LinkedIn or Slack. Without a share image the preview falls back to the favicon — the white Codech logo on a white tile — which looks broken. Every deployed proposal ships these four things:

| File / tag | Spec |
|---|---|
| `og-image.jpg` | 1200×630, JPEG quality ~86, **under 300 KB** (WhatsApp drops larger images). Rendered from `share-image.html`. |
| `favicon.png` | 512×512, Codech mark on a navy rounded tile (never the bare white logo). Rendered from `favicon.html`. |
| OG + Twitter meta | In the proposal `<head>` — the REQUIRED block in `assets/proposal-skeleton.html`. `og:image` and `og:url` are **absolute** `https://{project}.pages.dev/...` URLs. |
| Icon links | `<link rel="icon" type="image/png" href="favicon.png">` and `<link rel="apple-touch-icon" href="favicon.png">` |

## Design (template: `assets/share-image-template.html`)

Client-themed card, Codech sign-off — same split as the proposal itself:

1. Background: client's darkest brand colour → primary, with a soft accent glow and faint grid.
2. Top-left: client logo on a white tile (dark logos disappear on navy). Top-right: pill with the proposal name.
3. Headline: the proposal's hero headline, extrabold, accent-coloured full stops. Max 2 lines.
4. Three chips: the deliverables (first chip filled).
5. Footer rule, then Codech logo + "Prepared by Codech Solutions", and one fact on the right (timeline or "interactive prototypes inside").

Edit only the `:root` colour tokens and the marked text. Keep the layout.

## Render

```bash
# 1. Put these side by side in a folder (e.g. og/):
#    share-image.html   (copy of assets/share-image-template.html, edited)
#    favicon.html       (copy of assets/favicon-template.html)
#    client-logo.png    codech-logo.png
# 2. Render (needs: npm install playwright && npx playwright install chromium)
node scripts/render-share-image.mjs og --out=.
#    -> ./og-image.jpg (warns if >= 300 KB) and ./favicon.png
```

No local Playwright? Use the Playwright MCP: serve the folder over HTTP, `browser_resize` 1200×630, navigate to `share-image.html`, screenshot `type: 'jpeg', quality: 86`; then 512×512 for `favicon.html` with `omitBackground: true`. The MCP blocks `file://` URLs.

## Verify after deploy

```bash
curl -s https://PROJECT.pages.dev/ | grep -o '<meta property="og:image[^>]*>'
curl -s -o /dev/null -w "%{http_code} %{content_type} %{size_download}\n" https://PROJECT.pages.dev/og-image.jpg
```

Expect `200 image/jpeg` and a size under 300000.

## Common mistakes

| Mistake | Fix |
|---|---|
| No `og:image` → preview shows the white favicon on white | Ship the REQUIRED head block and `og-image.jpg` |
| Relative `og:image` (`og-image.jpg`) | Crawlers need the absolute `https://` URL |
| PNG share image over 300 KB | Render as JPEG ~86 quality (typically 60–120 KB) |
| Bare white Codech logo as favicon | Use `favicon.html` (logo on navy tile) |
| Client sees the old preview after a fix | WhatsApp caches per URL. Resend as `https://PROJECT.pages.dev/?v=2` |
| Password-protected proposal shows no preview | Expected: Basic Auth blocks crawlers. Still ship the image for when protection is removed |
