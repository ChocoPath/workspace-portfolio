// The whole 3D desk: everything inside the <Canvas>. App.jsx loads this file lazily, so phones and
// the 2D page never download three.js.
import { useRef } from 'react';
import { Canvas, useFrame } from '@react-three/fiber';
import Room from './Room.jsx';
import CameraRig, { DESIGN } from './CameraRig.jsx';
import Hotspot from './Hotspot.jsx';
import MacScreen from './MacScreen.jsx';
import { ThemeFade } from './themeFade.jsx';
import { sections, overview } from '../data/sections.js';

// Calls onReady once the scene has drawn a couple of frames (shaders compiled, nothing blank).
function FirstFrames({ onReady }) {
  const frames = useRef(0);
  useFrame(() => {
    frames.current += 1;
    if (frames.current === 3) onReady();
  });
  return null;
}

export default function Desk({
  theme,
  night,
  activeId,
  item,
  reducedMotion,
  powered,
  soundOn,
  panelRef,
  onReady,
  onClose,
  onSelect,
  onOpenItem,
  onToggleSound,
  onToggleNight,
}) {
  const active = sections.find((s) => s.id === activeId) ?? null;
  const preset = active?.camera ?? overview;
  return (
    <Canvas
      shadows
      flat
      dpr={[1, 2]}
      camera={{ position: overview.position, fov: DESIGN.fov }}
      onPointerMissed={onClose}
      style={{ background: theme.wall, transition: reducedMotion ? 'none' : 'background-color 0.6s' }}
    >
      <FirstFrames onReady={onReady} />
      <CameraRig
        preset={preset}
        kind={active?.camera ? 'section' : 'overview'}
        panelRef={panelRef}
        parallax={!active || !active.camera}
        reducedMotion={reducedMotion}
      />
      <ThemeFade night={night} reduced={reducedMotion} powered={powered}>
        <Room
          activeId={activeId}
          item={item}
          reducedMotion={reducedMotion}
          onOpen={onOpenItem}
          onToggleNight={() => onSelect('lighting')}
        />
      </ThemeFade>
      <MacScreen
        theme={theme}
        night={night}
        active={activeId === 'projects'}
        reduced={reducedMotion}
        powered={powered}
        soundOn={soundOn}
        onToggleSound={onToggleSound}
        onToggleNight={onToggleNight}
        onActivate={() => onSelect('projects')}
      />
      {sections.map((s) => (
        <Hotspot key={s.id} section={s} active={s.id === activeId} onSelect={onSelect} />
      ))}
    </Canvas>
  );
}
