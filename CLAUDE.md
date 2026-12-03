# CLAUDE.md — 3D Workspace Portfolio

## What we're building
A personal portfolio site whose landing page is an interactive 3D desk scene.
Every object on the desk is a doorway into a section of the portfolio. Clicking
a glowing hotspot moves the camera to that object and opens the section.

The approved 2D mockup is in `docs/reference/` (`landing-night.svg`,
`landing-day.svg`). The full behaviour spec is in `docs/SPEC.md`. **Read both
before changing the scene or the UI.**

## Stack
- Vite + React 18
- three.js via `@react-three/fiber` v8 and `@react-three/drei` v9
- Plain CSS (`src/styles.css`); no CSS framework
- Final models: Blender → `.glb` (Draco-compressed) in `public/models/`

## Commands
- `npm install`
- `npm run dev`: local dev server
- `npm run build`: production build (must pass before a task is done)
- `npm run share-assets`: regenerate the PNG icons and link-preview image in `public/` (needs `npm run dev` running and Chrome)

## Deploy
- GitHub repo: `ChocoPath/workspace-portfolio`. Vercel project `portfolio` deploys every push to `main` to https://quayeworsley.vercel.app (other branches get preview URLs).
- Build settings live in `vercel.json` (Vite, output `dist`); `.vercelignore` keeps local env files out of CLI uploads.

## Project layout
```
src/
  App.jsx               state: active section, night/day, skip-3D
  data/sections.js      single source of truth: sections, hotspot positions, camera presets, site/SEO info
  theme.js              day/night colour tokens (match the mockup)
  scene/Room.jsx        the room, greyboxed with primitives for now
  scene/CameraRig.jsx   eases camera to presets + subtle mouse parallax
  scene/Hotspot.jsx     clickable 3D-anchored label
  ui/Header.jsx         name, sound toggle, "Skip 3D" button
  ui/Panel.jsx          preview card for the active section
  ui/FallbackList.jsx   2D, accessible version of the whole portfolio
docs/
  SPEC.md               behaviour, layout, tokens, acceptance criteria
  reference/            mockup images + design-canvas source
```

## Conventions
- Add or change sections only in `src/data/sections.js`; components read from it.
- Colours come from `theme.js`. Don't hard-code new hex values in components.
- Keep the 2D fallback in sync with the 3D sections: same content, same order.
- No Apple logo or other trademarked marks on the Mac; keep icons generic.
- Respect `prefers-reduced-motion`: camera moves become instant cuts.
- Copy in `[BRACKETS]` is placeholder content the owner will supply. Don't invent bios, clients or stats.

## Roadmap (do these in order, one PR-sized step each)
1. **Greybox polish:** match the composition of `landing-night.svg` with primitives (already roughed in).
2. **Mac screen:** render the desktop UI (menu bar, folders, Projects window, dock) on the screen with drei `<Html transform occlude>`; clicking a folder opens that project.
3. **Section content:** build real views for Projects, About (book spines), Contact (phone form), Writing, Side projects (corkboard cards).
4. **Day/night:** animate light + colour transitions; window click toggles.
5. **Ambient life:** mug steam, plant sway, blinking cursor, optional lo-fi audio (off by default).
6. **Real models:** swap primitives for a baked Blender `.glb`; keep object names matching section ids.
7. **Performance + a11y pass:** see the budgets in `docs/SPEC.md`.

## Definition of done for any task
- `npm run build` passes with no console errors in dev.
- The scene still matches the mockup composition.
- The keyboard-only and reduced-motion paths still work.
- The 2D fallback shows the same sections.
