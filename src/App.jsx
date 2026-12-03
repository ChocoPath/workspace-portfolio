import { useEffect, useMemo, useRef, useState } from 'react';
import { Canvas, useFrame } from '@react-three/fiber';
import Room from './scene/Room.jsx';
import CameraRig, { DESIGN } from './scene/CameraRig.jsx';
import Hotspot from './scene/Hotspot.jsx';
import MacScreen from './scene/MacScreen.jsx';
import { ThemeFade } from './scene/themeFade.jsx';
import Header from './ui/Header.jsx';
import Panel from './ui/Panel.jsx';
import FallbackList from './ui/FallbackList.jsx';
import BuiltWith from './ui/BuiltWith.jsx';
import { sections, overview } from './data/sections.js';
import { themes } from './theme.js';
import { finishBoot } from './boot.js';

// Calls onReady once the scene has drawn a couple of frames (shaders compiled, nothing blank).
function FirstFrames({ onReady }) {
  const frames = useRef(0);
  useFrame(() => {
    frames.current += 1;
    if (frames.current === 3) onReady();
  });
  return null;
}

function useMedia(query) {
  const [match, setMatch] = useState(() => window.matchMedia(query).matches);
  useEffect(() => {
    const mq = window.matchMedia(query);
    const fn = () => setMatch(mq.matches);
    mq.addEventListener('change', fn);
    return () => mq.removeEventListener('change', fn);
  }, [query]);
  return match;
}

function hasWebGL() {
  try {
    const c = document.createElement('canvas');
    return !!(c.getContext('webgl2') || c.getContext('webgl'));
  } catch {
    return false;
  }
}

export default function App() {
  const [activeId, setActiveId] = useState(null);
  // The selected thing inside the active section (a book spine, a corkboard card), or null.
  const [item, setItem] = useState(null);
  const [night, setNight] = useState(true);
  const [soundOn, setSoundOn] = useState(false);
  const [skipped, setSkipped] = useState(false);
  const reducedMotion = useMedia('(prefers-reduced-motion: reduce)');
  const narrow = useMedia('(max-width: 700px)');
  const webgl = useMemo(hasWebGL, []);

  const show3D = !(skipped || narrow || !webgl);
  // False while the boot screen (index.html) is up; then the desk powers on.
  const [powered, setPowered] = useState(false);

  // The 2D fallback has nothing to wait for.
  useEffect(() => {
    if (!show3D) finishBoot({ reduced: reducedMotion, onPowered: () => setPowered(true) });
  }, [show3D, reducedMotion]);

  // Optional lo-fi loop: off by default, loaded on first use, and silent in the 2D fallback.
  const lofi = useRef(null);
  useEffect(() => {
    if (!soundOn || !show3D) {
      lofi.current?.stop();
      return;
    }
    let cancelled = false;
    import('./audio/lofi.js').then(({ createLofi }) => {
      if (cancelled) return;
      lofi.current ??= createLofi();
      lofi.current.start();
    });
    return () => {
      cancelled = true;
    };
  }, [soundOn, show3D]);

  const theme = night ? themes.night : themes.day;
  const active = sections.find((s) => s.id === activeId) ?? null;
  const preset = active?.camera ?? overview;
  const panelRef = useRef(null);

  // Expose theme tokens to CSS.
  useEffect(() => {
    const root = document.documentElement;
    for (const k of ['wall', 'text', 'muted', 'line', 'panel', 'accent', 'onAccent']) {
      root.style.setProperty(`--${k}`, theme[k]);
    }
  }, [theme]);

  // When a section closes and focus was left on nothing (panel close button removed) or inside
  // the Mac desktop (now inert), return it to that section's hotspot.
  const prevActive = useRef(null);
  useEffect(() => {
    const prev = prevActive.current;
    prevActive.current = activeId;
    if (!prev || activeId) return;
    const el = document.activeElement;
    if (!el || el === document.body || el.closest('.mac')) {
      document.querySelector(`[data-hotspot="${prev}"]`)?.focus({ preventScroll: true });
    }
  }, [activeId]);

  const close = () => {
    setActiveId(null);
    setItem(null);
  };

  useEffect(() => {
    const onKey = (e) => {
      if (e.key !== 'Escape') return;
      // Don't throw away a half-written message in the contact form.
      if (e.target.closest?.('input, textarea')) return;
      setActiveId(null);
      setItem(null);
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, []);

  const select = (id) => {
    if (id === 'lighting') setNight((n) => !n);
    setActiveId((cur) => (cur === id && id !== 'lighting' ? null : id));
    setItem(null);
  };

  // Clicking an object in the scene opens its section (never toggles it closed) and selects the item.
  const openItem = (id, itemId = null) => {
    setActiveId(id);
    setItem(itemId);
  };

  if (!show3D) {
    return <FallbackList canGoBack={webgl && !narrow} onBack={() => setSkipped(false)} />;
  }

  return (
    <div className={`app${active ? ' has-panel' : ''}${powered ? '' : ' is-booting'}`}>
      <Canvas
        shadows
        flat
        dpr={[1, 2]}
        camera={{ position: overview.position, fov: DESIGN.fov }}
        onPointerMissed={close}
        style={{ background: theme.wall, transition: reducedMotion ? 'none' : 'background-color 0.6s' }}
      >
        <FirstFrames onReady={() => finishBoot({ reduced: reducedMotion, onPowered: () => setPowered(true) })} />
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
            onOpen={openItem}
            onToggleNight={() => select('lighting')}
          />
        </ThemeFade>
        <MacScreen
          theme={theme}
          night={night}
          active={activeId === 'projects'}
          reduced={reducedMotion}
          powered={powered}
          soundOn={soundOn}
          onToggleSound={() => setSoundOn((v) => !v)}
          onToggleNight={() => setNight((n) => !n)}
          onActivate={() => select('projects')}
        />
        {sections.map((s) => (
          <Hotspot key={s.id} section={s} active={s.id === activeId} onSelect={select} />
        ))}
      </Canvas>

      <Header soundOn={soundOn} onToggleSound={() => setSoundOn((v) => !v)} onSkip={() => setSkipped(true)} />
      <Panel ref={panelRef} section={active} item={item} onItem={setItem} onClose={close} />
      <div className="hint">
        {/* Touch screens get tap wording (styles.css swaps these on hover: none). */}
        <span className="hint-pointer">Click a glowing object to explore · Move your mouse to look around</span>
        <span className="hint-touch">Tap a glowing object to explore</span>
      </div>
      <BuiltWith />
    </div>
  );
}
