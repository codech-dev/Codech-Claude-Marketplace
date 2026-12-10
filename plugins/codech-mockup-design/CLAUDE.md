# Codech Mockup Design Plugin

This plugin provides the `codech-mockup-design` skill for structured design ideation and visual prototyping.

## Available Skills

- **codech-mockup-design** — Structured 7-phase workflow that produces design system documents and self-contained HTML showcases. Triggers when users ask to design UI, create mockups, prototype screens, explore visual directions, or build design systems.

## Dependencies

- **`design-taste-frontend` skill (taste skill)** — Required for the Phase 1 design direction (Design Read, dials, design-system map, palette and type rules). Install: `npx skills add Leonxlnx/taste-skill`. Replaces the retired `ui-ux-pro-max`.
- **Python 3** — Used by the imagegen helper scripts.
- **Internet connection** — For Tailwind CDN and Google Fonts in showcase HTML files.