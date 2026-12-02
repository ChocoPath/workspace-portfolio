// What's seen through the window (window-local coordinates; the glass is 2.66 x 2.29).
// Night: moon with craters and a soft halo, twinkling stars, the odd shooting star.
// Day: sun with slowly turning rays, drifting clouds.
// On a theme toggle the moon sets behind the hills and the sun rises (and back).
// With reduced motion everything holds still and the swap is instant (ThemeFade).
import { useEffect, useMemo, useRef } from 'react';
import * as THREE from 'three';
import { useFrame } from '@react-three/fiber';
import { props, themes } from '../theme.js';
import { useThemeMix } from './themeFade.jsx';

const ORB = { x: 0.69, y: 0.59, r: 0.26 };
const SET_DEPTH = 1.44; // how far an orb sinks to hide behind the hills
// Layer depths (in front of the sky at z 0.04, behind the hills).
const Z = { star: 0.044, halo: 0.046, orb: 0.048, detail: 0.05, cloud: 0.052 };

const STARS = [
  [-0.88, 0.78, 0.02],
  [-0.39, 0.29, 0.015],
  [0.1, 0.88, 0.015],
  [0.98, -0.2, 0.02],
  [-1.08, 0.2, 0.012],
  [-0.55, 0.95, 0.012],
  [0.28, 0.42, 0.012],
  [1.12, 0.98, 0.014],
  [-0.15, 0.62, 0.01],
];
const CRATERS = [
  [-0.08, 0.07, 0.055],
  [0.09, -0.06, 0.04],
  [-0.05, -0.12, 0.03],
  [0.1, 0.1, 0.025],
];
const CLOUDS = [
  { y: 0.85, speed: 0.05, scale: 1, offset: 0 },
  { y: 0.3, speed: 0.032, scale: 0.75, offset: 0.55 },
];
const CLOUD_RANGE = 1.0; // clouds drift from -1 to 1 and fade at the ends, staying inside the glass
const RAYS = 12;

const clamp01 = (v) => Math.min(1, Math.max(0, v));
const smooth = (t) => t * t * (3 - 2 * t);

// `opacity` null = opaque (solid shapes); a number = translucent (glows, stars).
function useMaterial(color, opacity = null) {
  const m = useMemo(
    () =>
      opacity === null
        ? new THREE.MeshBasicMaterial({ color })
        : new THREE.MeshBasicMaterial({ color, transparent: true, opacity, depthWrite: false }),
    [color, opacity]
  );
  useEffect(() => () => m.dispose(), [m]);
  return m;
}

export default function Sky({ reduced }) {
  const mix = useRef(0);
  useThemeMix((t) => (mix.current = t));

  const moonMat = useMaterial(themes.night.orb);
  const craterMat = useMaterial(props.moonCrater);
  const moonHalo = useMaterial(themes.night.orb, 0.12);
  const sunMat = useMaterial(themes.day.orb);
  const sunHalo = useMaterial(props.cloud, 0.25);
  const rayMat = useMaterial(themes.day.orb, 1);
  const cloudMat = useMaterial(props.cloud);
  const starMats = useMemo(
    () => STARS.map(() => new THREE.MeshBasicMaterial({ color: props.star, transparent: true, depthWrite: false })),
    []
  );
  useEffect(() => () => starMats.forEach((m) => m.dispose()), [starMats]);
  const shootMat = useMaterial(props.star, 0);

  const moon = useRef(null);
  const sun = useRef(null);
  const rays = useRef(null);
  const clouds = useRef([]);
  const shoot = useRef(null);

  useFrame(({ clock }) => {
    const t = mix.current; // 0 night .. 1 day
    const time = reduced ? 0 : clock.elapsedTime;
    // First half of the fade the moon sets, second half the sun rises.
    const moonSet = smooth(clamp01(t * 2));
    const sunSet = 1 - smooth(clamp01(t * 2 - 1));
    if (moon.current) {
      moon.current.position.y = ORB.y - SET_DEPTH * moonSet;
      moon.current.visible = moonSet < 1;
    }
    if (sun.current) {
      sun.current.position.y = ORB.y - SET_DEPTH * sunSet;
      sun.current.visible = sunSet < 1;
    }
    // Halos and rays would poke out below the glass as an orb sets, so they fade out first.
    const moonGlow = clamp01(1 - moonSet * 1.6);
    const sunGlow = clamp01(1 - sunSet * 1.6);
    moonHalo.opacity = (0.1 + 0.04 * Math.sin(time * 0.8)) * moonGlow;
    sunHalo.opacity = (0.22 + 0.06 * Math.sin(time * 0.6)) * sunGlow;
    rayMat.opacity = sunGlow;
    if (rays.current) rays.current.rotation.z = -time * 0.12;

    // Stars twinkle, each at its own pace.
    const night = 1 - t;
    starMats.forEach((m, i) => {
      m.opacity = night * (0.9 - 0.45 * (0.5 + 0.5 * Math.sin(time * (1.1 + i * 0.37) + i * 2.1)));
    });

    // A shooting star every 14 s, lasting 0.7 s.
    if (shoot.current) {
      const p = reduced ? 1 : ((clock.elapsedTime + 5) % 14) / 0.7;
      const on = p < 1;
      shoot.current.visible = on && night > 0.5;
      if (on) {
        shoot.current.position.set(-0.75 + p * 0.7, 0.95 - p * 0.35, Z.star);
        shootMat.opacity = Math.sin(p * Math.PI) * 0.8 * night;
      }
    }

    // Clouds drift left to right by day. They're solid (translucent overlapping puffs show
    // seams), so they grow in and shrink away at the edges of the glass and with the theme.
    CLOUDS.forEach((c, i) => {
      const g = clouds.current[i];
      if (!g) return;
      const p = (time * c.speed + c.offset) % 1;
      g.position.x = -CLOUD_RANGE + p * 2 * CLOUD_RANGE;
      const edge = Math.min(1, Math.sin(p * Math.PI) * 3);
      const size = c.scale * edge * smooth(clamp01(t * 2 - 1));
      g.scale.setScalar(Math.max(size, 0.0001));
      g.visible = size > 0.001;
    });
  });

  return (
    <group>
      {STARS.map(([x, y, r], i) => (
        <mesh key={i} position={[x, y, Z.star]} material={starMats[i]}>
          <circleGeometry args={[r, 8]} />
        </mesh>
      ))}
      {/* Shooting star: a thin streak along its direction of travel. */}
      <mesh ref={shoot} rotation={[0, 0, Math.atan2(-0.35, 0.7)]} material={shootMat} visible={false}>
        <planeGeometry args={[0.28, 0.008]} />
      </mesh>

      {CLOUDS.map((c, i) => (
        <group key={i} ref={(g) => (clouds.current[i] = g)} position={[0, c.y, Z.cloud]} scale={c.scale}>
          {[
            [-0.13, -0.02, 0.1],
            [0, 0.04, 0.13],
            [0.14, -0.01, 0.1],
            [0.02, -0.05, 0.11],
          ].map(([x, y, r], j) => (
            <mesh key={j} position={[x, y, 0]} material={cloudMat}>
              <circleGeometry args={[r, 20]} />
            </mesh>
          ))}
        </group>
      ))}

      <group ref={moon} position={[ORB.x, ORB.y, 0]}>
        <mesh position={[0, 0, Z.halo]} material={moonHalo}>
          <circleGeometry args={[ORB.r * 1.6, 40]} />
        </mesh>
        <mesh position={[0, 0, Z.orb]} material={moonMat}>
          <circleGeometry args={[ORB.r, 40]} />
        </mesh>
        {CRATERS.map(([x, y, r], i) => (
          <mesh key={i} position={[x, y, Z.detail]} material={craterMat}>
            <circleGeometry args={[r, 16]} />
          </mesh>
        ))}
      </group>

      <group ref={sun} position={[ORB.x, ORB.y - SET_DEPTH, 0]} visible={false}>
        <mesh position={[0, 0, Z.halo]} material={sunHalo}>
          <circleGeometry args={[ORB.r * 1.55, 40]} />
        </mesh>
        <group ref={rays} position={[0, 0, Z.halo + 0.001]}>
          {Array.from({ length: RAYS }, (_, i) => {
            const a = (i / RAYS) * Math.PI * 2;
            const d = ORB.r + 0.1;
            return (
              <mesh key={i} position={[Math.cos(a) * d, Math.sin(a) * d, 0]} rotation={[0, 0, a]} material={rayMat}>
                <planeGeometry args={[0.1, 0.025]} />
              </mesh>
            );
          })}
        </group>
        <mesh position={[0, 0, Z.orb]} material={sunMat}>
          <circleGeometry args={[ORB.r, 40]} />
        </mesh>
      </group>
    </group>
  );
}
