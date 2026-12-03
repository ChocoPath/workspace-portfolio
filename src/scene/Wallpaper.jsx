// The Mac's wallpaper: rolling hills under the sky gradient (styles.css .mac), with a crescent moon
// and stars at night and a sun and clouds by day. Both scenes are drawn; the day one fades in.
import { themes } from '../theme.js';

const W = 1020;
const H = 393;

const HILLS = [
  `M0 228 C120 186 220 168 330 204 S540 252 650 198 S880 146 ${W} 186 V${H} H0Z`,
  `M0 282 C140 248 262 302 402 268 S640 218 782 258 S960 300 ${W} 266 V${H} H0Z`,
  `M0 334 C180 300 302 352 482 326 S760 288 ${W} 330 V${H} H0Z`,
];

// Fixed, scattered star positions (a tiny seeded generator, so they never move between renders).
const STARS = (() => {
  let seed = 7;
  const rnd = () => ((seed = (seed * 16807) % 2147483647) / 2147483647);
  return Array.from({ length: 46 }, () => ({ x: rnd() * W, y: rnd() * 170 + 30, r: rnd() < 0.2 ? 1.6 : 0.9, o: 0.35 + rnd() * 0.55 }));
})();

const CLOUDS = [
  { x: 470, y: 78, s: 1 },
  { x: 640, y: 150, s: 0.75 },
  { x: 120, y: 150, s: 0.6 },
];

function Cloud({ x, y, s, fill }) {
  return (
    <g transform={`translate(${x} ${y}) scale(${s})`} fill={fill} opacity="0.7">
      <ellipse cx="0" cy="0" rx="52" ry="14" />
      <ellipse cx="-14" cy="-10" rx="22" ry="16" />
      <ellipse cx="14" cy="-14" rx="26" ry="20" />
    </g>
  );
}

function Hills({ colours }) {
  return HILLS.map((d, i) => <path key={i} d={d} fill={colours[i]} />);
}

export default function Wallpaper() {
  const n = themes.night;
  const d = themes.day;
  return (
    <svg className="mac-wallpaper" viewBox={`0 0 ${W} ${H}`} preserveAspectRatio="xMidYMid slice" aria-hidden="true">
      <defs>
        <radialGradient id="wp-moon-glow">
          <stop offset="0" stopColor={n.wallpaperOrb} stopOpacity="0.35" />
          <stop offset="1" stopColor={n.wallpaperOrb} stopOpacity="0" />
        </radialGradient>
        <radialGradient id="wp-sun-glow">
          <stop offset="0" stopColor={d.wallpaperOrb} stopOpacity="0.8" />
          <stop offset="1" stopColor={d.wallpaperOrb} stopOpacity="0" />
        </radialGradient>
        <mask id="wp-crescent">
          <rect width={W} height={H} fill="white" />
          <circle cx="262" cy="84" r="26" fill="black" />
        </mask>
      </defs>

      <g className="mac-wallpaper-night">
        {STARS.map((s, i) => (
          <circle key={i} cx={s.x} cy={s.y} r={s.r} fill={n.wallpaperDetail} opacity={s.o} />
        ))}
        <circle cx="250" cy="92" r="80" fill="url(#wp-moon-glow)" />
        <circle cx="250" cy="92" r="28" fill={n.wallpaperOrb} mask="url(#wp-crescent)" />
        <Hills colours={n.wallpaperHills} />
      </g>

      <g className="mac-wallpaper-day">
        <circle cx="250" cy="92" r="96" fill="url(#wp-sun-glow)" />
        <circle cx="250" cy="92" r="32" fill={d.wallpaperOrb} />
        {CLOUDS.map((c, i) => (
          <Cloud key={i} {...c} fill={d.wallpaperDetail} />
        ))}
        <Hills colours={d.wallpaperHills} />
      </g>
    </svg>
  );
}
