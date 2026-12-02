// Day/night crossfade for the 3D scene (roadmap step 4).
// One shared value, `mix` (0 = night, 1 = day), moves toward the current theme over FADE_SECONDS.
// Materials and lights read it every frame through the hooks below, so a toggle doesn't
// re-render the scene. With prefers-reduced-motion the switch is instant.
import { createContext, useContext, useMemo, useRef } from 'react';
import * as THREE from 'three';
import { useFrame } from '@react-three/fiber';
import { themes } from '../theme.js';

export const FADE_SECONDS = 0.6;

const MixContext = createContext(null);

const smooth = (t) => t * t * (3 - 2 * t);

export function ThemeFade({ night, reduced, children }) {
  const mix = useRef(night ? 0 : 1);
  useFrame((_, delta) => {
    const target = night ? 0 : 1;
    if (reduced) mix.current = target;
    else {
      const step = delta / FADE_SECONDS;
      mix.current += Math.max(-step, Math.min(step, target - mix.current));
    }
  });
  return <MixContext.Provider value={mix}>{children}</MixContext.Provider>;
}

// Eased blend amount, 0 (night) to 1 (day).
function useMix() {
  const mix = useContext(MixContext);
  return () => smooth(mix.current);
}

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
