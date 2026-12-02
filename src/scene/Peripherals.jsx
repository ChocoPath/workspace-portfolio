// The Mac's keyboard and mouse.
// Keyboard: a full set of keycaps; when the visitor types (anywhere on the page), the matching
// key dips. Mouse: drifts a little with the visitor's real pointer. Both hold still with
// reduced motion.
import { useEffect, useMemo, useRef } from 'react';
import * as THREE from 'three';
import { useFrame } from '@react-three/fiber';
import { props } from '../theme.js';

// [event.code, width in key units]. Every row adds up to 14.5 units.
const ROWS = [
  [['Escape', 1.5], ...Array.from({ length: 12 }, (_, i) => [`F${i + 1}`, 1]), ['', 1]],
  [
    ['Backquote', 1],
    ...'1234567890'.split('').map((d) => [`Digit${d}`, 1]),
    ['Minus', 1],
    ['Equal', 1],
    ['Backspace', 1.5],
  ],
  [['Tab', 1.5], ...'QWERTYUIOP'.split('').map((c) => [`Key${c}`, 1]), ['BracketLeft', 1], ['BracketRight', 1], ['Backslash', 1]],
  [['CapsLock', 1.75], ...'ASDFGHJKL'.split('').map((c) => [`Key${c}`, 1]), ['Semicolon', 1], ['Quote', 1], ['Enter', 1.75]],
  [['ShiftLeft', 2.25], ...'ZXCVBNM'.split('').map((c) => [`Key${c}`, 1]), ['Comma', 1], ['Period', 1], ['Slash', 1], ['ShiftRight', 2.25]],
  [
    ['', 1],
    ['ControlLeft', 1],
    ['AltLeft', 1],
    ['MetaLeft', 1.25],
    ['Space', 5],
    ['MetaRight', 1.25],
    ['AltRight', 1],
    ['ArrowLeft', 1],
    ['ArrowUp', 1],
    ['ArrowRight', 1],
  ],
];
const ALIASES = { ArrowDown: 'ArrowUp', ControlRight: 'ControlLeft', NumpadEnter: 'Enter' };

const BASE = { width: 2.16, depth: 0.55, height: 0.035 };
const UNIT = 2.04 / 14.5; // key pitch across
const ROW_PITCH = 0.47 / 5.5; // the function row is half depth
const GAP = 0.014;
const KEY_HEIGHT = 0.018;
const PRESS_DEPTH = 0.012;

function buildKeys() {
  const keys = [];
  let z = -0.235;
  ROWS.forEach((row, r) => {
    const depth = (r === 0 ? 0.5 : 1) * ROW_PITCH;
    let x = -1.02;
    row.forEach(([code, w]) => {
      keys.push({ code, x: x + (w * UNIT) / 2, z: z + depth / 2, w: w * UNIT - GAP, d: depth - GAP });
      x += w * UNIT;
    });
    z += depth;
  });
  return keys;
}

export function Keyboard({ position, reduced }) {
  const keys = useMemo(buildKeys, []);
  const byCode = useMemo(() => new Map(keys.map((k, i) => [k.code, i]).filter(([c]) => c)), [keys]);
  const mesh = useRef(null);
  const press = useRef(new Float32Array(keys.length)); // 1 = fully down, decays to 0
  const dirty = useRef(true);
  const m = useMemo(() => new THREE.Matrix4(), []);

  useEffect(() => {
    if (reduced) return;
    const onKey = (e) => {
      const i = byCode.get(ALIASES[e.code] ?? e.code);
      if (i === undefined) return;
      press.current[i] = 1;
      dirty.current = true;
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [byCode, reduced]);

  useFrame((_, delta) => {
    if (!mesh.current || !dirty.current) return;
    let moving = false;
    keys.forEach((k, i) => {
      const p = press.current[i];
      m.makeScale(k.w, KEY_HEIGHT, k.d);
      m.setPosition(k.x, BASE.height / 2 + KEY_HEIGHT / 2 - p * PRESS_DEPTH, k.z);
      mesh.current.setMatrixAt(i, m);
      if (p > 0) {
        press.current[i] = Math.max(0, p - delta * 6);
        moving = true;
      }
    });
    mesh.current.instanceMatrix.needsUpdate = true;
    dirty.current = moving;
  });

  return (
    <group position={position}>
      <mesh castShadow receiveShadow>
        <boxGeometry args={[BASE.width, BASE.height, BASE.depth]} />
        <meshStandardMaterial color={props.keyboardBase} />
      </mesh>
      <instancedMesh ref={mesh} args={[undefined, undefined, keys.length]} castShadow receiveShadow>
        <boxGeometry />
        <meshStandardMaterial color={props.keycap} />
      </instancedMesh>
    </group>
  );
}

export function Mouse({ position, reduced }) {
  const ref = useRef(null);
  useFrame(({ pointer }, delta) => {
    const g = ref.current;
    if (!g) return;
    const tx = reduced ? 0 : pointer.x * 0.12;
    const tz = reduced ? 0 : -pointer.y * 0.09;
    const k = reduced ? 1 : 1 - Math.exp(-delta * 4);
    const dx = tx - g.position.x;
    g.position.x += dx * k;
    g.position.z += (tz - g.position.z) * k;
    // A slight turn in the direction of travel.
    g.rotation.y += (THREE.MathUtils.clamp(-dx * 2, -0.25, 0.25) - g.rotation.y) * k;
  });
  return (
    <group position={position}>
      {/* Mouse pad */}
      <mesh receiveShadow position={[0, 0.005, 0]}>
        <boxGeometry args={[0.72, 0.01, 0.6]} />
        <meshStandardMaterial color={props.mousePad} />
      </mesh>
      <group ref={ref}>
        {/* Domed body: the top half of a stretched sphere */}
        <mesh castShadow position={[0, 0.01, 0]} scale={[0.13, 0.075, 0.21]}>
          <sphereGeometry args={[1, 32, 16, 0, Math.PI * 2, 0, Math.PI / 2]} />
          <meshStandardMaterial color={props.mouse} />
        </mesh>
        {/* Seam between the two buttons */}
        <mesh position={[0, 0.072, -0.11]} rotation={[-0.24, 0, 0]}>
          <boxGeometry args={[0.006, 0.006, 0.12]} />
          <meshStandardMaterial color={props.mouseSeam} />
        </mesh>
        {/* Scroll wheel */}
        <mesh position={[0, 0.078, -0.07]} rotation={[0, 0, Math.PI / 2]}>
          <cylinderGeometry args={[0.018, 0.018, 0.014, 16]} />
          <meshStandardMaterial color={props.mouseSeam} />
        </mesh>
      </group>
    </group>
  );
}
