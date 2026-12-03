# Workspace Portfolio

The portfolio of **Quaye Worsley**, DevOps engineer in Accra, Ghana, built as an interactive 3D desk.
Every object on the desk opens a section of the portfolio.

**Live site: https://quayeworsley.vercel.app**

![The 3D desk at night: bookshelf, corkboard, Mac, laptop, Raspberry Pi cluster, phone and window](public/og-image.png)

## Explore the desk

| Click the… | To see |
|---|---|
| **Mac** | Projects, experience and the resume, on a working desktop with folders, a dock, apps and a terminal |
| **Bookshelf** | About me and skills: each book spine is a skill area |
| **Corkboard** | Talks, awards, volunteering and certificates |
| **Sketchbook** | Writing |
| **Phone** | Contact details and a message form |
| **Window** | Switch between day and night |

Some details to find:
- The Mac's terminal runs a pretend `kubectl get pods`. Try `help`, `ls`, `whoami` or `open <project>`.
- The keyboard keys press down as you type, and the mouse follows your pointer.
- The laptop is covered in DevOps stickers, and the Raspberry Pi cluster's LEDs blink.
- The moon sets and the sun rises when you switch to day.
- The mug steams and the plant sways.
- Optional lo-fi music plays from the Mac's music app. It's off by default.

Prefer a plain page? **Skip 3D** in the top-right corner opens a 2D version with the same content.
Phones and browsers without WebGL get that version automatically.

## Accessibility

- Every hotspot and control can be reached and used with the keyboard.
- With **reduce motion** turned on in your device settings, camera moves become instant cuts and the ambient animations stop.
- The 2D version is a plain, semantic HTML page that works well with screen readers.
- Without JavaScript, visitors still see a short summary and links.

## Built with

- [Vite](https://vitejs.dev) and React 18
- [three.js](https://threejs.org) through [React Three Fiber](https://docs.pmnd.rs/react-three-fiber) and [drei](https://github.com/pmndrs/drei)
- Plain CSS, with no CSS framework
- Hosted on [Vercel](https://vercel.com)
- Built with [Claude Code](https://claude.com/claude-code)

The scene is modelled from three.js primitives for now. Baked Blender models are planned.

## Run it locally

You need Node.js 18 or newer.

```bash
npm install
npm run dev      # http://localhost:5173
npm run build    # production build into dist/
npm run preview  # serve the production build
```

## Change the content

All the content lives in one file, [`src/data/sections.js`](src/data/sections.js). The 3D scene and the 2D page both read from it, so they always match. It holds:
- the name, role and location
- the projects, experience and skills
- the side projects and writing
- the contact links
- the resume link
- the search and link-preview text

A few other settings live in their own places:

- **Colours:** [`src/theme.js`](src/theme.js) holds the day and night colours. Components don't hard-code colours.
- **Resume:** links to a Google Doc, so updates to the Doc show on the site straight away.
- **Search and link previews:** the page title, description, Open Graph and X tags, structured data, `robots.txt`, `sitemap.xml` and the web app manifest are all generated from `sections.js` at build time. See `vite.config.js`.
- **Icons and preview image:** after changing the favicon or the scene, regenerate them with `npm run share-assets`, with `npm run dev` running in another terminal. It needs Google Chrome.

## Project layout

```
src/
  App.jsx               app state: active section, day/night, 2D mode
  data/sections.js      all content, hotspot positions and camera presets
  theme.js              day and night colour tokens
  scene/                the 3D desk: room, camera, hotspots, Mac desktop, terminal, sky
  ui/                   header, preview panel, 2D page, shared section content
docs/
  SPEC.md               behaviour, layout and acceptance criteria
  reference/            the original design mockups
scripts/share-assets.mjs  renders the icons and link-preview image
```

## Deploy

Every push to `main` deploys to https://quayeworsley.vercel.app through Vercel's GitHub integration.
Other branches get their own preview links. The build settings are in [`vercel.json`](vercel.json).

## Contact

- LinkedIn: https://linkedin.com/in/worsley-quaye
- GitHub: https://github.com/ChocoPath
- Or use the phone on the desk.
