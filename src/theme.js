// Colour tokens copied from the approved mockup (docs/reference).
export const themes = {
  night: {
    wall: '#1e1b2e', floor: '#141220', rug: '#231f35', sky: '#0b1026', orb: '#f3eed8', frame: '#2c2842',
    desk: '#7a5238', deskFront: '#5a3b28', chair: '#2b2640', chairInner: '#342e4d',
    hills: '#151a36',
    text: '#f4efe6', muted: '#bdb6cc', line: '#3a3452', panel: '#231f36',
    accent: '#ffb86b', onAccent: '#1e1b2e',
    // How much of a section's hue goes into its icons and badges (the rest is text colour).
    hueMix: '78%',
    wallpaperA: '#2b3a7a', wallpaperB: '#8a4f9a',
    // Mac wallpaper landscape: hills far to near, the moon, and the stars.
    wallpaperHills: ['#5a4a9e', '#3b3279', '#241f52'], wallpaperOrb: '#f3eed8', wallpaperDetail: '#ffffff',
    winBg: '#1f2233', winBar: '#2a2e44', winText: '#e8e6f0', winLine: '#4a4f6a',
    ambient: 3.0, lamp: 20, sun: 0.0, screenGlow: 5,
  },
  day: {
    wall: '#efe4d6', floor: '#d6c3ab', rug: '#c9b293', sky: '#9fd0f2', orb: '#ffe27a', frame: '#fbf7f1',
    desk: '#b07a52', deskFront: '#8f5f3e', chair: '#5a4f6b', chairInner: '#6a5e7d',
    hills: '#7fb27a',
    text: '#2a2233', muted: '#5a5064', line: '#d8cbb9', panel: '#fffaf3',
    accent: '#b8501f', onAccent: '#ffffff',
    // Less hue by day so the pale hues (Writing's yellow) still contrast with the light page.
    hueMix: '40%',
    wallpaperA: '#8fbaf5', wallpaperB: '#f2b8d4',
    // Mac wallpaper landscape: hills far to near, the sun, and the clouds.
    wallpaperHills: ['#f3c6dc', '#d79bc4', '#9b7ccc'], wallpaperOrb: '#fff0b3', wallpaperDetail: '#ffffff',
    winBg: '#ffffff', winBar: '#eceef3', winText: '#2a2233', winLine: '#d3d7e0',
    ambient: 2.6, lamp: 3, sun: 1.2, screenGlow: 0.8,
  },
};

// Fixed object colours shared by both themes.
export const props = {
  macBody: '#e4e6ea',
  macChin: '#a9c6e8',
  macStand: '#c9ccd3',
  bezel: '#111114',
  books: ['#d9622b', '#3f6f8f', '#e8c35a', '#7a9c6b', '#8a5fa8', '#c94f6d'],
  cork: '#c49a6c',
  corkFrame: '#a97b4f',
  cards: ['#f6f1e7', '#ffe08a', '#9ed2c6', '#f2b5a7'],
  pot: '#b85c3c',
  leaf: '#5fa36b',
  leaves: ['#4f8a5b', '#5fa36b', '#6fb57b'],
  mug: '#f2ead9',
  dark: '#2a2633',
  shelf: '#5a3b28',
  box: '#cfc4b4',
  pins: ['#d9483b', '#3b6fd9', '#d9483b'],
  shade: '#2f2a3d',
  bulb: '#ffd79a',
  lampLight: '#ffcf8a',
  screenGlow: '#6b8cff',
  sketchCover: '#3f6f8f',
  sketchPaper: '#f2ead9',
  phone: '#1c1c24',
  phoneScreen: '#2a3d74',
  star: '#ffffff',
  ink: '#9aa3b5',
  phoneText: '#dfe6ff',
  keycap: '#f7f8fa',
  keyboardBase: '#c9ccd3',
  mouse: '#f4f5f7',
  mouseSeam: '#c3c7cf',
  mousePad: '#3a3550',
  moonCrater: '#d9d2b8',
  cloud: '#ffffff',
  laptop: '#8d939e',
  laptopBase: '#a3a9b3',
  stickers: ['#ffb86b', '#6fb3f2', '#4ad07a', '#ff6b8a', '#f2ead9', '#8a5fa8', '#ffe08a', '#2a2a33'],
  stickerInk: '#1e1b2e',
  stickerInkLight: '#ffffff',
  pcb: '#2f7d4f',
  chip: '#1d1f24',
  port: '#b9bec6',
  standoff: '#c9a24a',
  ledGreen: '#4ad07a',
  ledRed: '#ff5b5b',
  cable: '#2a2633',
};

// Mac desktop UI (menu bar, icons, dock). Same in both themes; window colours are in themes.
export const desktop = {
  menuText: '#ffffff',
  folder: '#6fb3f2',
  doc: '#ffffff',
  docFold: '#d9dde6',
  docLines: ['#d9622b', '#b3b7c0'],
  traffic: ['#ff6b5b', '#ffc94a', '#4ad07a'],
  // Dock app icons (generic designs, no real app branding): background and glyph colours.
  apps: {
    browser: ['#4a90e2', '#ffffff'],
    mail: ['#5aa9f5', '#ffffff'],
    music: ['#ff5b7a', '#ffffff'],
    notes: ['#ffc94a', '#5a4a1a'],
    calendar: ['#ffffff', '#2a2a33'],
    settings: ['#8e8e98', '#ffffff'],
    terminal: ['#2a2a33', '#4ad07a'],
    trash: ['#c9ccd3', '#5a5e66'],
  },
  calendarAccent: '#ff5b5b',
  dockDot: '#ffffff',
  focus: '#ffb86b',
  terminalBg: '#14161f',
  terminalText: '#d8dee9',
  terminalPrompt: '#4ad07a',
  terminalPath: '#6fb3f2',
  terminalMuted: '#8a93a6',
  terminalRunning: '#4ad07a',
};

// Icon tile colours for the 2D page's section headings (src/ui/Icon.jsx), keyed by section id.
// Reuses the sticker palette so the page and the desk feel like one set.
export const sectionHues = {
  about: '#6fb3f2',
  wall: '#ff6b8a',
  projects: '#ffb86b',
  writing: '#ffe08a',
  contact: '#4ad07a',
};

// Extra colours for the 2D page (src/ui/FallbackList.jsx sets them as CSS variables).
export const pageColours = {
  status: '#4ad07a', // "Open to remote" badge
  glow: '#6fb3f2', // second glow in the hero background
  avatarEnd: '#ff6b8a', // avatar gradient: accent → this
};
