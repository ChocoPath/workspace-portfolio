import { useEffect, useMemo, useRef } from 'react';
import { useFrame, useThree } from '@react-three/fiber';
import * as THREE from 'three';

// The presets in src/data/sections.js are framed for the 1440 x 900 mockup (docs/reference) with
// this vertical field of view. Any viewport keeps that framing when the subject fits; otherwise
// (portrait tablets, small windows) the view widens and pans so the subject stays fully visible
// in the space the header and panel leave free.
export const DESIGN = { width: 1440, height: 900, fov: 40 };
const HEADER = 72;

// What each kind of shot must keep in view, in mockup px.
const SUBJECT = {
  overview: { x0: 200, x1: 1240, y0: 84, y1: 832 }, // every hotspot plus the desk
  section: { x0: 444, x1: 1416, y0: 72, y1: 884 }, // the area right of the preview panel
};

// Screen area (px) the subject should fill: below the header, and beside or above the panel.
function freeArea(kind, panel, W, H) {
  if (kind === 'overview' || !panel) return { x0: 16, y0: HEADER, x1: W - 16, y1: H - 56 };
  if (panel.width > W / 2) return { x0: 16, y0: HEADER, x1: W - 16, y1: panel.top - 12 }; // bottom sheet
  return { x0: panel.right + 24, y0: HEADER, x1: W - 24, y1: H - 16 }; // side panel
}

const MAX_FOV = 85;

// Eases the camera toward `preset` and adds subtle mouse parallax on the overview.
export default function CameraRig({ preset, kind, panelRef, parallax, reducedMotion }) {
  const { camera, pointer, size } = useThree();
  const look = useRef(new THREE.Vector3(...preset.target));
  const v = useMemo(
    () => ({
      pos: new THREE.Vector3(),
      target: new THREE.Vector3(),
      fwd: new THREE.Vector3(),
      right: new THREE.Vector3(),
      up: new THREE.Vector3(),
    }),
    []
  );

  // The panel's on-screen box, kept current without reading layout every frame.
  const panelBox = useRef(null);
  const observed = useRef(null);
  const measure = () => {
    panelBox.current = observed.current?.getBoundingClientRect() ?? null;
  };
  const ro = useMemo(() => new ResizeObserver(measure), []);
  useEffect(() => {
    window.addEventListener('resize', measure);
    return () => {
      window.removeEventListener('resize', measure);
      ro.disconnect();
    };
  }, [ro]);

  useFrame((_, delta) => {
    const el = panelRef?.current ?? null;
    if (el !== observed.current) {
      if (observed.current) ro.unobserve(observed.current);
      observed.current = el;
      measure();
      if (el) ro.observe(el);
    }

    const W = size.width;
    const H = size.height;
    const { pos, target, fwd, right, up } = v;
    pos.set(...preset.position);
    target.set(...preset.target);
    fwd.subVectors(target, pos);
    const dist = fwd.length();
    fwd.normalize();
    right.crossVectors(fwd, camera.up).normalize();
    up.crossVectors(right, fwd);

    // World units per mockup px at the target's depth.
    const k = (2 * dist * Math.tan(THREE.MathUtils.degToRad(DESIGN.fov / 2))) / DESIGN.height;
    const s = SUBJECT[kind];
    const area = freeArea(kind, panelBox.current, W, H);
    const aw = Math.max(area.x1 - area.x0, 50);
    const ah = Math.max(area.y1 - area.y0, 50);
    // Screen px per world unit: the mockup's, or smaller if the subject wouldn't fit.
    const designScale = H / (DESIGN.height * k);
    const fitScale = Math.min(aw / ((s.x1 - s.x0) * k), ah / ((s.y1 - s.y0) * k));
    let scale = Math.min(designScale, fitScale);
    let fov = THREE.MathUtils.radToDeg(2 * Math.atan(H / scale / (2 * dist)));
    if (fov > MAX_FOV) {
      fov = MAX_FOV;
      scale = H / (2 * dist * Math.tan(THREE.MathUtils.degToRad(MAX_FOV / 2)));
    }
    // Pan so the subject's centre lands on the free area's centre.
    const panX = ((s.x0 + s.x1) / 2 - DESIGN.width / 2) * k - ((area.x0 + area.x1) / 2 - W / 2) / scale;
    const panY = (DESIGN.height / 2 - (s.y0 + s.y1) / 2) * k - (H / 2 - (area.y0 + area.y1) / 2) / scale;
    right.multiplyScalar(panX);
    up.multiplyScalar(panY);
    pos.add(right).add(up);
    target.add(right).add(up);

    if (parallax && !reducedMotion) {
      pos.x += pointer.x * 0.3;
      pos.y += pointer.y * 0.15;
    }
    const t = reducedMotion ? 1 : 1 - Math.exp(-delta * 3.5);
    camera.position.lerp(pos, t);
    look.current.lerp(target, t);
    camera.lookAt(look.current);
    const nextFov = camera.fov + (fov - camera.fov) * t;
    if (Math.abs(nextFov - camera.fov) > 1e-4) {
      camera.fov = nextFov;
      camera.updateProjectionMatrix();
    }
  });

  return null;
}
