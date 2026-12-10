# Recipe: Codex imagegen batch for Track B prototypes

> Real photography instead of grey boxes and initials avatars. Codex CLI's built-in `image_gen` runs on the signed-in ChatGPT account (Plus or higher), so no API key. Background, quirks and the single-prompt-file variant: `codech-mockup-design` → `references/codex-imagegen.md`. This recipe is the **parallel, one-image-per-call** variant used for the Campaign Hub prototype: 13 images in about 2 minutes.

## Steps

1. `codex --version` (must be on PATH and signed in). Fallback if missing: ask the user, or Higgsfield / another image tool the session has.
2. Copy `scripts/run-imagegen.example.sh` to `<project>/assets/gen/run.sh`. Edit `LOOK`, `PORT` and the `gen` lines.
3. Run it in the background right after the Design Read: `bash assets/gen/run.sh`. Write the page meanwhile.
4. Check the log: every line should read `done <id>`. For a `FAILED` id, read `log-<id>.txt` and rerun just that line.
5. Convert: `python scripts/to_webp.py assets/gen assets/img` (hero ≤ 2000 px, `ep*`/`still*` ≤ 1600 px, others ≤ 900 px; 40-130 KB each).
6. Review: `python scripts/contact_sheet.py assets/img _build/shots/img-sheet.jpg`, then look at the sheet. Check: every subject matches its filename, portraits look like one shoot, the hero leaves space where the headline sits, no garbled text.
7. Keep `assets/gen/` (script, logs, PNGs) so the set can be regenerated; only `assets/img/` is linked from the page.

## How `run.sh` works

- `gen <id> "<brief>" &` runs one `codex exec` per image; `wait` between waves (scenes, then portraits) keeps the load sane.
- The prompt tells Codex to use the **built-in** tool, not ask questions and **not create files**: its sandbox cannot copy out of `~/.codex/generated_images/`. The script reads the session id from the log and copies the newest PNG from that session folder.
- Pass the model explicitly (`-m gpt-6-sol`, override with `CODEX_MODEL`): the config default can fail on ChatGPT plans.

## Prompt recipe

Every brief = **frame + subject + shared look line**. Two shared lines per set:

| Line | Purpose | Worked example (cinematic broadcast series) |
|---|---|---|
| `LOOK` (scenes) | One camera, palette and mood for all scenes | "Cinematic realistic photograph, shot on ARRI Alexa with anamorphic lens, deep charcoal and graphite tones with warm tungsten practical lights and a cool rim light, subtle film grain, shallow depth of field, premium documentary look. No text, no logos, no watermark." |
| `PORT` (portraits) | Identical backdrop, light and framing | "Editorial studio portrait. Portrait 4:5, head and shoulders, seated, looking slightly off-camera, seamless deep charcoal background, one soft key light from camera left and a subtle warm rim light from behind right, 85mm at f/2, natural skin texture, subject centred with eyes at the upper third. No text…" |

What to generate:

| Slot | Frame | Rule |
|---|---|---|
| Hero | Wide 16:9 | Say where the empty space goes: "lots of dark negative space on the left third of the frame for headline text". People partly silhouetted is fine. |
| Content stills (one per episode, product, service) | Wide 16:9 | **Faceless or back-turned people**, far away, or no people (data centre aisle, operations room from behind, aerial campus). Generated faces never match the portraits; faceless B-roll avoids the contradiction. |
| Portraits | 4:5 | Subject line = ethnicity, age, hair, glasses, wardrobe colour, role. Localise to the client's market (HK Chinese, Singaporean Chinese, South Indian, Malaysian Chinese…). Vary wardrobe colours so the set reads as different people. |
| Whitepaper / download covers | none | Reuse the content stills in grayscale under an accent gradient; no extra generation. |
| Share card | none | Built from the hero (`scripts/og-share-image.example.html`). |

Never ask for text, logos or UI screens in an image: they come out garbled. Real copy lives in HTML.

## Disclosure

Generated people are placeholders. The page footer says so ("speakers, companies and imagery are fictional and AI-generated"), and the proposal says real speaker photos replace them before launch.
