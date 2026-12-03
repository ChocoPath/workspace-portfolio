// DevOps personality on the desk: a sticker-covered laptop (lid facing the viewer) and a small
// three-node Raspberry Pi cluster with blinking status LEDs. Stickers are generic text and shapes,
// no trademarked logos. LEDs hold steady with reduced motion.
import { useEffect, useMemo, useRef } from 'react';
import * as THREE from 'three';
import { useFrame } from '@react-three/fiber';
import { props } from '../theme.js';
import { terminal } from '../data/sections.js';
import { castsShadow } from './shadows.js';

function Part({ args, color, ...rest }) {
  return (
    <mesh castShadow={castsShadow(args)} receiveShadow {...rest}>
      <boxGeometry args={args} />
      <meshStandardMaterial color={color} />
    </mesh>
  );
}

// Sticker layout on the lid, in texture px (the canvas maps to the whole 0.9 x 0.6 lid).
const TEX = { w: 768, h: 512 };
const STICKERS = [
  { shape: 'pill', x: 40, y: 50, w: 330, h: 74, rot: -0.06 },
  { shape: 'hex', x: 480, y: 40, r: 70, rot: 0.1 },
  { shape: 'rect', x: 420, y: 330, w: 310, h: 120, rot: 0.05 },
  { shape: 'pill', x: 90, y: 400, w: 240, h: 70, rot: 0.08 },
  { shape: 'circle', x: 190, y: 250, r: 72, rot: 0 },
  { shape: 'rect', x: 600, y: 190, w: 130, h: 90, rot: -0.12 },
  { shape: 'circle', x: 360, y: 220, r: 64, rot: 0 },
  { shape: 'rect', x: 40, y: 150, w: 150, h: 60, rot: 0.15 },
];

function roundRect(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.roundRect(x, y, w, h, r);
}

function useStickerTexture() {
  const tex = useMemo(() => {
    const c = document.createElement('canvas');
    c.width = TEX.w;
    c.height = TEX.h;
    const ctx = c.getContext('2d');
    ctx.fillStyle = props.laptop;
    ctx.fillRect(0, 0, TEX.w, TEX.h);
    STICKERS.forEach((s, i) => {
      const label = terminal.stickers[i % terminal.stickers.length];
      const bg = props.stickers[i % props.stickers.length];
      const dark = bg === props.stickers[7];
      ctx.save();
      const cx = s.shape === 'hex' || s.shape === 'circle' ? s.x + s.r : s.x + s.w / 2;
      const cy = s.shape === 'hex' || s.shape === 'circle' ? s.y + s.r : s.y + s.h / 2;
      ctx.translate(cx, cy);
      ctx.rotate(s.rot);
      // White die-cut border, then the sticker.
      const draw = (grow) => {
        if (s.shape === 'circle') {
          ctx.beginPath();
          ctx.arc(0, 0, s.r + grow, 0, Math.PI * 2);
        } else if (s.shape === 'hex') {
          ctx.beginPath();
          for (let k = 0; k < 6; k++) {
            const a = (Math.PI / 3) * k + Math.PI / 6;
            ctx.lineTo(Math.cos(a) * (s.r + grow), Math.sin(a) * (s.r + grow));
          }
          ctx.closePath();
        } else {
          const r = s.shape === 'pill' ? s.h / 2 + grow : 14 + grow;
          roundRect(ctx, -s.w / 2 - grow, -s.h / 2 - grow, s.w + grow * 2, s.h + grow * 2, r);
        }
      };
      draw(6);
      ctx.fillStyle = props.stickerInkLight;
      ctx.fill();
      draw(0);
      ctx.fillStyle = bg;
      ctx.fill();
      // Text, shrunk to fit.
      ctx.fillStyle = dark ? props.stickerInkLight : props.stickerInk;
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      const maxW = (s.shape === 'hex' || s.shape === 'circle' ? s.r * 1.6 : s.w - 28);
      let size = 40;
      const mono = /[$<{-]/.test(label);
      do {
        ctx.font = `800 ${size}px ${mono ? 'ui-monospace, Menlo, monospace' : 'system-ui, sans-serif'}`;
        size -= 2;
      } while (ctx.measureText(label).width > maxW && size > 12);
      // Wrap long labels onto two lines when they'd get too small.
      const words = label.split(' ');
      if (size < 22 && words.length > 2) {
        const mid = Math.ceil(words.length / 2);
        const lines = [words.slice(0, mid).join(' '), words.slice(mid).join(' ')];
        size = 40;
        do {
          ctx.font = `800 ${size}px system-ui, sans-serif`;
          size -= 2;
        } while (Math.max(...lines.map((l) => ctx.measureText(l).width)) > maxW && size > 12);
        ctx.fillText(lines[0], 0, -size * 0.6);
        ctx.fillText(lines[1], 0, size * 0.6);
      } else {
        ctx.fillText(label, 0, 2);
      }
      ctx.restore();
    });
    const t = new THREE.CanvasTexture(c);
    t.colorSpace = THREE.SRGBColorSpace;
    t.anisotropy = 4;
    return t;
  }, []);
  useEffect(() => () => tex.dispose(), [tex]);
  return tex;
}

export function Laptop(rest) {
  const stickers = useStickerTexture();
  const LID = { w: 0.9, h: 0.6, d: 0.025 };
  return (
    // Seen from behind: the hinge faces the viewer and the base runs back toward the wall.
    <group {...rest}>
      <Part args={[LID.w, 0.03, 0.6]} position={[0, 0.015, -0.3]} color={props.laptopBase} />
      {/* Lid, tilted back toward the viewer; stickers on its outer face. */}
      <group position={[0, 0.03, 0]} rotation={[0.22, 0, 0]}>
        <Part args={[LID.w, LID.h, LID.d]} position={[0, LID.h / 2, 0]} color={props.laptop} />
        <mesh position={[0, LID.h / 2, LID.d / 2 + 0.001]}>
          <planeGeometry args={[LID.w, LID.h]} />
          <meshStandardMaterial map={stickers} />
        </mesh>
      </group>
    </group>
  );
}

// One Raspberry Pi board: PCB, SoC, ports along the front edge, two status LEDs.
function PiBoard({ y, ledRef }) {
  return (
    <group position={[0, y, 0]}>
      <Part args={[0.34, 0.012, 0.24]} color={props.pcb} />
      <Part args={[0.08, 0.012, 0.08]} position={[-0.02, 0.012, -0.02]} color={props.chip} />
      <Part args={[0.05, 0.01, 0.06]} position={[0.08, 0.011, -0.05]} color={props.chip} />
      {/* USB and Ethernet ports along the front edge */}
      <Part args={[0.06, 0.05, 0.07]} position={[0.03, 0.031, 0.095]} color={props.port} />
      <Part args={[0.06, 0.05, 0.07]} position={[0.1, 0.031, 0.095]} color={props.port} />
      <Part args={[0.07, 0.055, 0.075]} position={[-0.05, 0.034, 0.093]} color={props.port} />
      {/* Power (steady red) and activity (blinking green) LEDs */}
      <mesh position={[-0.135, 0.012, 0.11]}>
        <boxGeometry args={[0.014, 0.01, 0.01]} />
        <meshBasicMaterial color={props.ledRed} toneMapped={false} />
      </mesh>
      <mesh ref={ledRef} position={[-0.11, 0.012, 0.11]}>
        <boxGeometry args={[0.014, 0.01, 0.01]} />
        <meshBasicMaterial color={props.ledGreen} toneMapped={false} />
      </mesh>
    </group>
  );
}

const LEVELS = [0.03, 0.15, 0.27];

export function PiCluster({ reduced, ...rest }) {
  const leds = useRef([]);
  // Each node's activity LED flickers in its own irregular rhythm, like real disk/network activity.
  useFrame(({ clock }) => {
    const t = clock.elapsedTime;
    leds.current.forEach((m, i) => {
      if (!m) return;
      if (reduced) {
        m.visible = true;
        return;
      }
      const slot = Math.floor(t * (6 + i * 1.7));
      const noise = Math.sin(slot * 12.9898 + i * 78.233) * 43758.5453;
      m.visible = noise - Math.floor(noise) > 0.45;
    });
  });
  const corners = [
    [-0.15, -0.1],
    [0.15, -0.1],
    [-0.15, 0.1],
    [0.15, 0.1],
  ];
  return (
    <group {...rest}>
      <Part args={[0.36, 0.012, 0.26]} position={[0, 0.006, 0]} color={props.cable} />
      {LEVELS.map((y, i) => (
        <PiBoard key={i} y={y} ledRef={(m) => (leds.current[i] = m)} />
      ))}
      {/* Brass standoffs holding the stack together */}
      {corners.map(([x, z], i) => (
        <mesh key={i} position={[x, 0.2, z]}>
          <cylinderGeometry args={[0.007, 0.007, 0.4, 6]} />
          <meshStandardMaterial color={props.standoff} />
        </mesh>
      ))}
      {/* Top plate with a fan */}
      <Part args={[0.36, 0.01, 0.26]} position={[0, 0.4, 0]} color={props.cable} />
      <mesh position={[0, 0.41, 0]} rotation={[-Math.PI / 2, 0, 0]}>
        <ringGeometry args={[0.03, 0.08, 24]} />
        <meshStandardMaterial color={props.chip} side={THREE.DoubleSide} />
      </mesh>
      {/* Network cable running back off the desk */}
      <Part args={[0.02, 0.02, 0.5]} position={[-0.05, 0.01, -0.38]} color={props.cable} />
    </group>
  );
}
