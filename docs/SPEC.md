# Spec — 3D Workspace Portfolio

Design source: the "3D Workspace Portfolio Concept" design canvas
(https://claude.ai/artifact/RC7D41r4Ft4oJZDLo4xAkf). A copy of the artboard source
is at `reference/landing-mockup.dc.html`. The static renders are `reference/landing-night.svg`
and `reference/landing-day.svg` (1440×900).

## 1. Landing view
A cozy desk scene seen from the front, slightly above desk height. Night mode is the default.

**Composition (left → right, matching the mockup)**
| Object | Where | Notes |
|---|---|---|
| Bookshelf (2 shelves) | back wall, left | coloured book spines, small plant on lower shelf |
| Desk lamp | desk, left | warm point light; main light source at night |
| Sketchbook | desk, left of centre | stacked/closed |
| Corkboard | back wall, above-left of the Mac | 4 pinned cards |
| Mac (all-in-one) | desk, centre | silver body, pastel-blue lower panel, slanted stand, white keyboard (full keycaps) + mouse on a pad; **no logo** |
| Laptop | desk, back left | open, lid facing the viewer, covered in generic DevOps text stickers (no trademarked logos) |
| Raspberry Pi cluster | desk, right of the mug | three stacked boards, brass standoffs, blinking activity LEDs |
| Mug | desk, right of Mac | steam rising |
| Phone on stand | desk, right | screen lit |
| Window | back wall, right | night sky with moon/stars ↔ daytime sky with sun and hills |
| Plant | desk, far right | |
| Chair | foreground, centre | back of chair, partially cropped |

**Mac screen (desktop UI)**
- Menu bar: `Finder  File  Edit  View`, clock on the right
- Open window titled "Projects" with 3 project thumbnails
- Desktop icons: `Projects`, `Case studies`, `Resume.pdf`, `Playground`
- Dock with ~8 generic app icons
- Wallpaper: sky gradient night `#2b3a7a → #8a4f9a`, day `#8fbaf5 → #f2b8d4`, with layered hills; a crescent moon and stars at night, a sun and clouds by day (`scene/Wallpaper.jsx`)

## 2. Sections (hotspots)
Hotspots are pill buttons anchored to objects: a dot with a soft ring, then a label.
The active one is filled with the accent colour.

| id | Label | Object | Behaviour |
|---|---|---|---|
| about | About & skills | Bookshelf | Each book spine is a skill or tool; clicking pulls it out to show experience, tools and links. |
| wall | Side projects | Corkboard | Pinned cards for experiments, awards and testimonials; each flips for details. |
| projects | Projects | Mac | Camera glides into the screen; double-clicking a folder opens a project like an app window; Resume.pdf opens the CV. |
| writing | Writing | Sketchbook | Opens to process notes, case-study write-ups or blog posts. |
| lighting | Day / night | Window | Toggles the whole room between day and night. |
| contact | Contact | Phone | Phone lifts and turns toward the viewer: email, socials, short message form. |

A preview **panel** (bottom-left, 380px wide) shows the active section's object (eyebrow),
label (heading) and description, plus a close button.

## 3. Chrome / UI overlay
- **Header** (72px): `[YOUR NAME]` + `[Your role] · [City]` on the left; a sound toggle (44px round icon button) and a **"Skip 3D — view projects"** button on the right. Skip opens the 2D fallback.
- **Hint** pill, bottom centre: "Click a glowing object to explore · Move your mouse to look around".
- Fonts: Space Grotesk (headings, name) and Inter (body).

## 4. Theme tokens
See `src/theme.js`, which is copied from the mockup. Key ones:

| token | night | day |
|---|---|---|
| wall | #1e1b2e | #efe4d6 |
| floor | #141220 | #d6c3ab |
| desk | #7a5238 | #b07a52 |
| text | #f4efe6 | #2a2233 |
| muted | #bdb6cc | #5a5064 |
| panel | #231f36 | #fffaf3 |
| accent | #ffb86b | #b8501f |

## 5. Motion
- Camera eases to each section's preset (about 0.8–1.2s feel); clicking empty space or closing the panel returns to the overview.
- Subtle mouse parallax on the overview (camera offset of ±0.3 units at most).
- Day↔night crossfades colours and lights over about 0.6s.
- `prefers-reduced-motion`: no parallax, instant camera cuts, no steam or sway.

## 6. Accessibility & fallback
- Hotspots are real `<button>`s and are reachable with Tab in a sensible order (left → right).
- Escape closes the panel.
- 2D fallback (`FallbackList`) lists every section with the same content. It's shown when the visitor presses "Skip 3D", when WebGL is unavailable, or on narrow screens (< 700px) by default.
- Responsive 3D (700px and up): presets are framed for the 1440×900 mockup. On other viewports the camera keeps that framing when it fits, otherwise widens and pans so the subject stays visible beside the panel (`CameraRig.jsx`). In portrait the panel is a bottom sheet (max 48% height) and the scene is framed above it; on short landscape screens the panel uses the full height. Touch screens show "Tap a glowing object to explore".
- Text contrast ≥ 4.5:1 in both themes.

## 7. Performance budgets
- Final `.glb` ≤ 5 MB (Draco), baked lighting, ≤ 100 draw calls.
- First meaningful paint < 2.5s on a mid-range laptop; show a lightweight loader.
- Lazy-load section content and audio.

## 8. Acceptance criteria (v1)
- [ ] Overview matches the mockup composition in both themes.
- [ ] All 6 hotspots move the camera and open the panel/section.
- [ ] Window toggles day/night.
- [ ] Mac desktop is interactive (folders open project windows).
- [ ] Skip 3D, keyboard-only and reduced-motion paths work.
- [ ] Lighthouse: Accessibility ≥ 90, Performance ≥ 80 on desktop.
