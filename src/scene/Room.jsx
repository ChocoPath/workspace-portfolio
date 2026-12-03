// Greybox of the approved mockup. Replace with a baked .glb later (roadmap step 6),
// keeping object names that match section ids.
// Positions are back-projected from docs/reference/landing-night.svg through the
// overview camera in src/data/sections.js, so the overview lines up with the mockup.
import { useEffect, useMemo, useRef } from 'react';
import * as THREE from 'three';
import { useFrame } from '@react-three/fiber';
import { RoundedBox } from '@react-three/drei';
import { props, themes } from '../theme.js';
import { skills, sideProjects } from '../data/sections.js';
import { useThemeColor, useThemeMix, useThemeNumber, usePower, powerCurves } from './themeFade.jsx';
import Sky from './Sky.jsx';
import { castsShadow } from './shadows.js';
import { Keyboard, Mouse } from './Peripherals.jsx';
import { Laptop, PiCluster } from './DevOpsDesk.jsx';

// The Mac's display area, shared with MacScreen.jsx so the desktop UI lines up with the glass.
export const SCREEN = { position: [0, 3.01, -1.825], width: 3.4, height: 1.31 };

// `color` is a fixed colour; `token` is a theme token (e.g. 'desk') that fades with day/night.
function Box({ args, color, token, emissive, emissiveIntensity = 0, castShadow = castsShadow(args), ...rest }) {
  const material = useThemeColor(token);
  return (
    <mesh castShadow={castShadow} receiveShadow {...rest}>
      <boxGeometry args={args} />
      <meshStandardMaterial
        ref={material}
        color={token ? undefined : color}
        emissive={emissive ?? '#000000'}
        emissiveIntensity={emissiveIntensity}
      />
    </mesh>
  );
}

// A thin box running from one point to another in the XY plane (lamp arms).
function Rod({ from, to, thickness = 0.07, color }) {
  const dx = to[0] - from[0];
  const dy = to[1] - from[1];
  return (
    <Box
      args={[Math.hypot(dx, dy), thickness, thickness]}
      position={[(from[0] + to[0]) / 2, (from[1] + to[1]) / 2, 0]}
      rotation={[0, 0, Math.atan2(dy, dx)]}
      color={color}
    />
  );
}

// A group that eases toward `position`/`rotation` instead of jumping (instant with reduced motion).
function Eased({ position = [0, 0, 0], rotation = [0, 0, 0], reduced, children, ...rest }) {
  const ref = useRef(null);
  const placed = useRef(false);
  useFrame((_, delta) => {
    const g = ref.current;
    if (!g) return;
    const t = reduced || !placed.current ? 1 : 1 - Math.exp(-delta * 7);
    placed.current = true;
    g.position.x += (position[0] - g.position.x) * t;
    g.position.y += (position[1] - g.position.y) * t;
    g.position.z += (position[2] - g.position.z) * t;
    g.rotation.x += (rotation[0] - g.rotation.x) * t;
    g.rotation.y += (rotation[1] - g.rotation.y) * t;
    g.rotation.z += (rotation[2] - g.rotation.z) * t;
  });
  return (
    <group ref={ref} position={position} rotation={rotation} {...rest}>
      {children}
    </group>
  );
}

// Pointer handlers for a clickable object: pointer cursor on hover, and the click doesn't
// fall through to the canvas (which would close the section).
function clickable(onClick) {
  return {
    onClick: (e) => {
      e.stopPropagation();
      onClick();
    },
    onPointerOver: (e) => {
      e.stopPropagation();
      document.body.style.cursor = 'pointer';
    },
    onPointerOut: () => {
      document.body.style.cursor = '';
    },
  };
}

// Three tilted leaves, like the mockup's potted plants. They sway gently unless `reduced`.
function Leaves({ scale = 1, reduced, phase = 0, ...rest }) {
  const ref = useRef(null);
  useFrame(({ clock }) => {
    if (!ref.current) return;
    const t = clock.elapsedTime + phase;
    ref.current.rotation.z = reduced ? 0 : Math.sin(t * 0.9) * 0.05 + Math.sin(t * 2.3) * 0.015;
  });
  const leaves = [
    { x: -0.12, tilt: 0.5, h: 0.3 },
    { x: 0.12, tilt: -0.45, h: 0.32 },
    { x: 0, tilt: 0, h: 0.3 },
  ];
  return (
    <group ref={ref} scale={scale} {...rest}>
      {leaves.map((l, i) => (
        <mesh key={i} position={[l.x, l.h, 0]} rotation={[0, 0, l.tilt]} scale={[0.13, l.h, 0.13]}>
          <sphereGeometry args={[1, 16, 12]} />
          <meshStandardMaterial color={props.leaves[i]} />
        </mesh>
      ))}
    </group>
  );
}

function Bookshelf({ item, reduced, onOpen }) {
  // Upper-shelf spines, left to right: [width, height, tilt]. Spine i is skills[i] (sections.js).
  const spines = [
    [0.25, 0.74, 0],
    [0.21, 0.65, 0],
    [0.29, 0.82, 0],
    [0.19, 0.61, 0],
    [0.27, 0.7, 0],
    [0.21, 0.53, -0.24],
  ];
  const upperTop = 3.94;
  const lowerTop = 2.51;
  let x = -5.53;
  return (
    <group name="about">
      <Box args={[3.43, 0.13, 0.45]} position={[-4.0, upperTop - 0.065, -2.27]} color={props.shelf} />
      <Box args={[3.43, 0.13, 0.45]} position={[-4.0, lowerTop - 0.065, -2.27]} color={props.shelf} />
      {spines.map(([w, h, tilt], i) => {
        const cx = x + w / 2;
        x += w + 0.02;
        const skill = skills[i];
        // The selected book slides forward off the shelf and straightens up.
        const out = skill && item === skill.id;
        return (
          <Eased
            key={i}
            reduced={reduced}
            position={[cx + (tilt ? 0.1 : 0), upperTop + h / 2 + (out ? 0.12 : 0), out ? -1.75 : -2.25]}
            rotation={[0, out ? 0.35 : 0, out ? 0 : tilt]}
            {...(skill ? clickable(() => onOpen('about', skill.id)) : {})}
          >
            <Box args={[w, h, 0.35]} color={props.books[i]} />
          </Eased>
        );
      })}
      <Box args={[0.57, 0.36, 0.35]} position={[-3.14, upperTop + 0.18, -2.25]} color={props.box} />

      {/* Lower shelf: a stack of books lying flat, then a small plant. */}
      {[
        [0.65, 0.21, 3],
        [0.72, 0.15, 0],
        [0.61, 0.15, 2],
        [0.67, 0.15, 1],
      ].reduce(
        (acc, [w, h, c], i) => {
          acc.nodes.push(
            <Box key={i} args={[w, h, 0.35]} position={[-5.09, acc.y + h / 2, -2.25]} color={props.books[c]} />
          );
          acc.y += h;
          return acc;
        },
        { y: lowerTop, nodes: [] }
      ).nodes}
      <Box args={[0.42, 0.38, 0.35]} position={[-2.94, lowerTop + 0.19, -2.25]} color={props.pot} />
      <Leaves position={[-2.94, lowerTop + 0.3, -2.25]} scale={0.9} reduced={reduced} phase={1.7} />
    </group>
  );
}

function Corkboard({ item, reduced, onOpen }) {
  // [x, y, w, h, tilt, pin] relative to the board centre; pin is [x, y] on the card or null.
  // Card i is sideProjects[i] (sections.js).
  const cards = [
    [-0.8, 0.25, 0.79, 0.59, 0.07, [0.01, 0.25]],
    [0.15, 0.05, 0.69, 0.89, -0.05, [0, 0.4]],
    [0.94, 0.28, 0.59, 0.59, 0.035, [0, 0.25]],
    [-0.74, -0.37, 0.69, 0.43, -0.035, null],
  ];
  return (
    <group name="wall" position={[-0.1, 5.09, -2.45]}>
      <Box args={[2.96, 1.58, 0.06]} color={props.corkFrame} />
      <Box args={[2.76, 1.38, 0.07]} position={[0, 0, 0.01]} color={props.cork} />
      {cards.map(([cx, cy, w, h, tilt, pin], i) => {
        const card = sideProjects[i];
        // The selected card lifts off the board and flips to show its back.
        const flipped = card && item === card.id;
        return (
          <Eased
            key={i}
            reduced={reduced}
            position={[cx, cy, flipped ? 0.55 : 0.06]}
            rotation={[0, flipped ? Math.PI : 0, flipped ? 0 : tilt]}
            {...(card ? clickable(() => onOpen('wall', card.id)) : {})}
          >
            <Box args={[w, h, 0.01]} color={props.cards[i]} />
            {/* Back of the card: a few lines of "writing". */}
            {[0.2, 0.05, -0.1].map((ly, j) => (
              <Box key={j} args={[w * (j === 2 ? 0.45 : 0.7), 0.035, 0.004]} position={[0, ly * (h / 0.6), -0.008]} color={props.ink} />
            ))}
            {pin && !flipped && (
              <mesh position={[pin[0], pin[1], 0.02]}>
                <sphereGeometry args={[0.045, 12, 8]} />
                <meshStandardMaterial color={props.pins[i]} />
              </mesh>
            )}
          </Eased>
        );
      })}
    </group>
  );
}

function Window({ onToggle, reduced }) {
  const sky = useThemeColor('sky');
  const hillsMat = useThemeColor('hills');

  const hills = useMemo(() => {
    const s = new THREE.Shape();
    const pts = [
      [-1.33, -0.88],
      [-0.69, -0.49],
      [-0.2, -0.75],
      [0.49, -0.29],
      [1.33, -0.78],
      [1.33, -1.14],
      [-1.33, -1.14],
    ];
    s.moveTo(...pts[0]);
    pts.slice(1).forEach((p) => s.lineTo(...p));
    return new THREE.ShapeGeometry(s);
  }, []);
  useEffect(() => () => hills.dispose(), [hills]);

  return (
    // Clicking the window toggles day and night (same as its hotspot).
    <group name="lighting" position={[4.24, 4.6, -2.45]} {...clickable(onToggle)}>
      <Box args={[2.94, 2.57, 0.06]} token="frame" />
      <mesh position={[0, 0, 0.04]}>
        <planeGeometry args={[2.66, 2.29]} />
        <meshBasicMaterial ref={sky} />
      </mesh>
      <Sky reduced={reduced} />
      <mesh geometry={hills} position={[0, 0, 0.056]}>
        <meshBasicMaterial ref={hillsMat} />
      </mesh>
      <Box args={[0.08, 2.29, 0.08]} position={[0, 0, 0.06]} token="frame" />
      <Box args={[2.66, 0.08, 0.08]} position={[0, 0, 0.06]} token="frame" />
    </group>
  );
}

function Desk() {
  return (
    <group>
      <Box args={[8.6, 0.12, 2.4]} position={[0, 1.5, -1.2]} token="desk" />
      <Box args={[8.3, 0.3, 0.1]} position={[0, 1.3, 0.0]} token="deskFront" />
      <Box args={[0.2, 1.45, 0.2]} position={[-3.9, 0.72, -0.2]} token="deskFront" />
      <Box args={[0.2, 1.45, 0.2]} position={[3.9, 0.72, -0.2]} token="deskFront" />
      <Box args={[0.2, 1.45, 0.2]} position={[-3.9, 0.72, -2.2]} token="deskFront" />
      <Box args={[0.2, 1.45, 0.2]} position={[3.9, 0.72, -2.2]} token="deskFront" />
    </group>
  );
}

// Wallpaper gradient for the placeholder screen (replaced by the desktop UI in roadmap step 2).
function useGradient(from, to) {
  const tex = useMemo(() => {
    const c = document.createElement('canvas');
    c.width = 256;
    c.height = 128;
    const ctx = c.getContext('2d');
    const g = ctx.createLinearGradient(0, 0, 256, 128);
    g.addColorStop(0, from);
    g.addColorStop(1, to);
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, 256, 128);
    const t = new THREE.CanvasTexture(c);
    t.colorSpace = THREE.SRGBColorSpace;
    return t;
  }, [from, to]);
  useEffect(() => () => tex.dispose(), [tex]);
  return tex;
}

function Mac({ reduced }) {
  // Night and day wallpapers, crossfaded (mostly hidden behind the HTML desktop in MacScreen.jsx).
  const nightWall = useGradient(themes.night.wallpaperA, themes.night.wallpaperB);
  const dayWall = useGradient(themes.day.wallpaperA, themes.day.wallpaperB);
  const dayMat = useRef(null);
  const glow = useRef(null);
  useThemeMix((t) => dayMat.current && (dayMat.current.opacity = t));
  const power = usePower();
  useThemeNumber('screenGlow', (v) => glow.current && (glow.current.intensity = v * powerCurves.screen(power())));
  // Proportions follow the mockup: 3.6 wide, 1.76 tall (body + chin).
  return (
    <group name="projects">
      <Box args={[0.55, 0.62, 0.08]} position={[0, 1.86, -1.99]} rotation={[-0.2, 0, 0]} color={props.macStand} />
      <Box args={[0.9, 0.03, 0.55]} position={[0, 1.57, -1.85]} color={props.macStand} />
      <Box args={[3.6, 1.44, 0.1]} position={[0, 3.04, -1.9]} color={props.macBody} />
      <Box args={[3.6, 0.32, 0.11]} position={[0, 2.16, -1.9]} color={props.macChin} />
      <Box args={[3.47, 1.38, 0.02]} position={[0, 3.01, -1.84]} color={props.bezel} />
      {/* Wallpaper behind the desktop UI (MacScreen.jsx); shows if the HTML is hidden. */}
      <mesh position={SCREEN.position}>
        <planeGeometry args={[SCREEN.width, SCREEN.height]} />
        <meshBasicMaterial map={nightWall} toneMapped={false} />
      </mesh>
      <mesh position={[SCREEN.position[0], SCREEN.position[1], SCREEN.position[2] + 0.001]}>
        <planeGeometry args={[SCREEN.width, SCREEN.height]} />
        <meshBasicMaterial ref={dayMat} map={dayWall} toneMapped={false} transparent />
      </mesh>
      <pointLight ref={glow} position={[0, 3.0, -0.9]} color={props.screenGlow} distance={7} />
      <Keyboard position={[0, 1.5775, -0.85]} reduced={reduced} />
      <Mouse position={[1.5, 1.56, -0.85]} reduced={reduced} />
    </group>
  );
}

// The lamp's shadows are a cube map: six extra passes over every caster. The lamp never moves and the
// things near it move slowly (plant sway), so redraw them at 15 fps, or every frame while a nearby
// object animates (a book being pulled out, the sketchbook opening).
const LAMP_SHADOW_EVERY = 4;
function Lamp({ busy }) {
  const light = useRef(null);
  const frame = useRef(0);
  useEffect(() => {
    if (light.current) light.current.shadow.autoUpdate = false;
  }, []);
  useFrame(() => {
    const shadow = light.current?.shadow;
    if (!shadow) return;
    frame.current = (frame.current + 1) % LAMP_SHADOW_EVERY;
    if (busy || frame.current === 0) shadow.needsUpdate = true;
  });
  const bulbMat = useRef(null);
  const power = usePower();
  const bulbOff = useMemo(() => new THREE.Color(props.shade), []);
  const bulbOn = useMemo(() => new THREE.Color(props.bulb), []);
  useThemeNumber('lamp', (v) => {
    const on = powerCurves.lamp(power());
    if (light.current) light.current.intensity = v * on;
    bulbMat.current?.color.lerpColors(bulbOff, bulbOn, on);
  });
  // Points in the lamp's local space, origin at the base (x, y only).
  const elbow = [0.31, 1.03];
  const joint = [0.88, 1.32];
  const bulb = [1.1, 1.06];
  return (
    <group position={[-3.76, 1.56, -1.4]}>
      <mesh>
        <cylinderGeometry args={[0.36, 0.4, 0.06, 24]} />
        <meshStandardMaterial color={props.dark} />
      </mesh>
      <Rod from={[0, 0]} to={elbow} color={props.dark} />
      <Rod from={elbow} to={joint} color={props.dark} />
      {/* Shade opens down and to the right, toward the desk. */}
      <mesh position={[0.98, 1.2, 0]} rotation={[0, 0, 0.72]}>
        <coneGeometry args={[0.34, 0.45, 24, 1, true]} />
        <meshStandardMaterial color={props.shade} side={THREE.DoubleSide} />
      </mesh>
      <mesh position={[bulb[0], bulb[1], 0]}>
        <sphereGeometry args={[0.12, 16, 12]} />
        <meshBasicMaterial ref={bulbMat} color={props.bulb} toneMapped={false} />
      </mesh>
      <pointLight
        ref={light}
        position={[bulb[0] + 0.05, bulb[1] - 0.15, 0.1]}
        color={props.lampLight}
        distance={9}
        castShadow
      />
    </group>
  );
}

// Two wisps of steam rising from the mug (as in the mockup). Hidden with reduced motion.
function Steam({ reduced }) {
  // One material shared by every puff; its colour follows the theme's muted token.
  const material = useMemo(() => new THREE.MeshBasicMaterial({ transparent: true, opacity: 0.22, depthWrite: false }), []);
  useEffect(() => () => material.dispose(), [material]);
  const themed = useThemeColor('muted');
  themed.current = material;
  const puffs = useRef([]);
  const PER_WISP = 18; // many small, faint, overlapping puffs read as a wisp, not dots
  const RISE = 0.55; // height a puff travels before it fades out
  useFrame(({ clock }) => {
    puffs.current.forEach((m, i) => {
      if (!m) return;
      const wisp = i % 2;
      const k = Math.floor(i / 2);
      // 0..1 progress up the wisp, staggered so puffs follow each other.
      const p = (clock.elapsedTime * 0.35 + k / PER_WISP + wisp * 0.5) % 1;
      m.position.set((wisp ? 0.07 : -0.07) + Math.sin(p * 7 + wisp * 2) * 0.05, p * RISE, 0);
      const size = Math.sin(p * Math.PI) * 0.03; // grow, then shrink away
      m.scale.setScalar(Math.max(size, 0.0001));
    });
  });
  if (reduced) return null;
  return (
    <group position={[2.25, 2.0, -1.2]}>
      {Array.from({ length: PER_WISP * 2 }, (_, i) => (
        <mesh key={i} ref={(m) => (puffs.current[i] = m)} material={material}>
          <sphereGeometry args={[1, 10, 8]} />
        </mesh>
      ))}
    </group>
  );
}

// Blinking text cursor at the end of a half-typed message on the phone. Steady with reduced motion.
function PhoneCaret({ reduced }) {
  const ref = useRef(null);
  useFrame(({ clock }) => {
    if (ref.current) ref.current.visible = reduced || Math.floor(clock.elapsedTime / 0.53) % 2 === 0;
  });
  return (
    <group position={[0, -0.12, 0.027]}>
      <Box args={[0.2, 0.025, 0.002]} position={[-0.03, 0.06, 0]} color={props.phoneText} />
      <Box args={[0.12, 0.025, 0.002]} position={[-0.07, 0, 0]} color={props.phoneText} />
      <mesh ref={ref} position={[0.005, 0, 0]}>
        <planeGeometry args={[0.012, 0.045]} />
        <meshBasicMaterial color={props.phoneText} />
      </mesh>
    </group>
  );
}

function DeskItems({ activeId, reduced, onOpen }) {
  const writingOpen = activeId === 'writing';
  const contactOpen = activeId === 'contact';
  return (
    <group>
      {/* Sketchbook: cover on top (as in the mockup), hinged on its left edge; opens to the left. */}
      <group name="writing" position={[-2.25, 1.6, -1.0]} {...clickable(() => onOpen('writing'))}>
        <Box args={[0.9, 0.07, 0.62]} color={props.sketchPaper} />
        {[0.15, 0.03, -0.09, -0.21].map((z, j) => (
          <Box key={j} args={[j === 3 ? 0.4 : 0.66, 0.004, 0.025]} position={[0.02, 0.037, z]} color={props.ink} />
        ))}
        <Eased reduced={reduced} position={[-0.475, 0.055, 0]} rotation={[0, 0, writingOpen ? Math.PI : 0]}>
          <Box args={[0.95, 0.035, 0.65]} position={[0.475, 0, 0]} color={props.sketchCover} />
        </Eased>
      </group>
      <group position={[2.25, 1.76, -1.2]}>
        <mesh castShadow>
          <cylinderGeometry args={[0.2, 0.2, 0.4, 24]} />
          <meshStandardMaterial color={props.mug} />
        </mesh>
        <mesh position={[0.22, 0, 0]}>
          <torusGeometry args={[0.11, 0.035, 8, 16]} />
          <meshStandardMaterial color={props.mug} />
        </mesh>
      </group>
      <Steam reduced={reduced} />
      <Box args={[0.5, 0.1, 0.35]} position={[3.4, 1.61, -1.45]} color={props.dark} />
      {/* Phone: lifts off its stand and turns toward the viewer when Contact is open. */}
      <Eased
        name="contact"
        reduced={reduced}
        position={contactOpen ? [3.3, 2.45, -1.0] : [3.4, 1.98, -1.5]}
        rotation={contactOpen ? [0, -0.12, 0] : [-0.25, -0.2, 0.14]}
        {...clickable(() => onOpen('contact'))}
      >
        <Box args={[0.38, 0.72, 0.04]} color={props.phone} />
        <mesh position={[0, 0, 0.025]}>
          <planeGeometry args={[0.31, 0.6]} />
          <meshStandardMaterial color={props.phoneScreen} emissive={props.phoneScreen} emissiveIntensity={0.8} />
        </mesh>
        <PhoneCaret reduced={reduced} />
      </Eased>
      <group position={[4.0, 1.56, -1.9]}>
        <Box args={[0.45, 0.4, 0.45]} position={[0, 0.2, 0]} color={props.pot} />
        <Leaves position={[0, 0.32, 0]} scale={1.3} reduced={reduced} />
      </group>
    </group>
  );
}

function Chair() {
  const outer = useThemeColor('chair');
  const inner = useThemeColor('chairInner');
  // Back of the chair in the foreground, cropped by the bottom of the frame.
  return (
    <group position={[0, 0.47, 4]}>
      <RoundedBox args={[1.02, 1.6, 0.2]} radius={0.09} smoothness={4}>
        <meshStandardMaterial ref={outer} />
      </RoundedBox>
      <RoundedBox args={[0.78, 1.5, 0.04]} radius={0.015} position={[0, -0.05, 0.1]} smoothness={2}>
        <meshStandardMaterial ref={inner} />
      </RoundedBox>
    </group>
  );
}

export default function Room({ activeId, item, reducedMotion, onOpen, onToggleNight }) {
  const ambient = useRef(null);
  const sun = useRef(null);
  const power = usePower();
  useThemeNumber('ambient', (v) => ambient.current && (ambient.current.intensity = v * powerCurves.ambient(power())));
  useThemeNumber('sun', (v) => sun.current && (sun.current.intensity = v * powerCurves.sun(power())));
  const wallMat = useThemeColor('wall');
  const floorMat = useThemeColor('floor');
  const rugMat = useThemeColor('rug');
  const about = activeId === 'about' ? item : null;
  const wall = activeId === 'wall' ? item : null;
  return (
    <group>
      <ambientLight ref={ambient} />
      <directionalLight ref={sun} position={[6, 8, 4]} castShadow />

      <mesh position={[0, 4, -2.5]} receiveShadow>
        <planeGeometry args={[18, 9]} />
        <meshStandardMaterial ref={wallMat} />
      </mesh>
      <mesh rotation={[-Math.PI / 2, 0, 0]} receiveShadow>
        <planeGeometry args={[18, 14]} />
        <meshStandardMaterial ref={floorMat} />
      </mesh>
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.01, 0.63]} scale={[1, 0.55, 1]}>
        <circleGeometry args={[3.6, 48]} />
        <meshStandardMaterial ref={rugMat} />
      </mesh>

      <Bookshelf item={about} reduced={reducedMotion} onOpen={onOpen} />
      <Corkboard item={wall} reduced={reducedMotion} onOpen={onOpen} />
      <Window onToggle={onToggleNight} reduced={reducedMotion} />
      <Desk />
      <Mac reduced={reducedMotion} />
      <Lamp busy={activeId === 'about' || activeId === 'writing'} />
      <Laptop position={[-3.05, 1.56, -1.75]} rotation={[0, 0.25, 0]} />
      <PiCluster position={[2.86, 1.56, -1.3]} rotation={[0, -0.35, 0]} reduced={reducedMotion} />
      <DeskItems activeId={activeId} reduced={reducedMotion} onOpen={onOpen} />
      <Chair />
    </group>
  );
}
