// Day/night crossfade for the 3D scene (roadmap step 4).
// One shared value, `mix` (0 = night, 1 = day), moves toward the current theme over FADE_SECONDS.
// Materials and lights read it every frame through the hooks below, so a toggle doesn't
// re-render the scene. With prefers-reduced-motion the switch is instant.
import { createContext, useContext, useMemo, useRef } from 'react';
import * as THREE from 'three';
import { useFrame } from '@react-three/fiber';
import { themes } from '../theme.js';

export const FADE_SECONDS = 0.6;
// Power-on after the boot screen (src/boot.js): lights come up over this long.
export const POWER_SECONDS = 1.6;

const MixContext = createContext(null);

const smooth = (t) => t * t * (3 - 2 * t);

// `powered`: false while the boot screen is up; when it turns true the desk powers on.
export function ThemeFade({ night, reduced, powered = true, children }) {
  const mix = useRef(night ? 0 : 1);
  const power = useRef(powered ? 1 : 0);
  useFrame((_, delta) => {
    const target = night ? 0 : 1;
    if (reduced) mix.current = target;
    else {
      const step = delta / FADE_SECONDS;
      mix.current += Math.max(-step, Math.min(step, target - mix.current));
    }
    if (!powered) power.current = 0;
    else if (reduced) power.current = 1;
    else power.current = Math.min(1, power.current + delta / POWER_SECONDS);
  });
  const value = useMemo(() => ({ mix, power }), []);
  return <MixContext.Provider value={value}>{children}</MixContext.Provider>;
}

// Eased blend amount, 0 (night) to 1 (day).
function useMix() {
  const { mix } = useContext(MixContext);
  return () => smooth(mix.current);
}

// Power-on progress, 0 (off, behind the boot screen) to 1 (fully on). Linear; shape it per use.
export function usePower() {
  const { power } = useContext(MixContext);
  return () => power.current;
}

const clamp01 = (v) => Math.min(1, Math.max(0, v));
// Power-on curves for the scene's lights, from progress p (0..1).
export const powerCurves = {
  // The room is dim, not black, before power-on.
  ambient: (p) => 0.3 + 0.7 * smooth(clamp01(p / 0.8)),
  sun: (p) => smooth(p),
  // The desk lamp flickers a couple of times, then stays on.
  lamp: (p) => (p < 0.12 ? 0 : p < 0.18 ? 1 : p < 0.26 ? 0.1 : p < 0.3 ? 1 : p < 0.36 ? 0 : 1),
  // The Mac's screen glow comes up after the lamp (matches the .mac.is-off CSS delay).
  screen: (p) => smooth(clamp01((p - 0.45) / 0.35)),
};

// Ref for a material whose colour follows theme token `key` (e.g. 'wall'). No-op if key is falsy.
export function useThemeColor(key) {
  const ref = useRef(null);
  const getMix = useMix();
  const [a, b] = useMemo(
    () => (key ? [new THREE.Color(themes.night[key]), new THREE.Color(themes.day[key])] : [null, null]),
    [key]
  );
  useFrame(() => {
    if (key && ref.current) ref.current.color.lerpColors(a, b, getMix());
  });
  return ref;
}

// Calls apply(t) each frame with the eased blend amount, 0 (night) to 1 (day).
export function useThemeMix(apply) {
  const getMix = useMix();
  useFrame(() => apply(getMix()));
}

// Calls apply(value) each frame with numeric theme token `key` (e.g. 'ambient') blended.
export function useThemeNumber(key, apply) {
  useThemeMix((t) => apply(themes.night[key] + (themes.day[key] - themes.night[key]) * t));
}
