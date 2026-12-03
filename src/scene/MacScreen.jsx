// The Mac's desktop UI, rendered as real HTML on the 3D screen (roadmap step 2).
// Layout follows the screen in docs/reference/landing-night.svg, scaled up ~2.7x so text stays sharp.
import { Fragment, useEffect, useRef, useState } from 'react';
import { Html } from '@react-three/drei';
import { SCREEN } from './Room.jsx';
import Terminal from './Terminal.jsx';
import Wallpaper from './Wallpaper.jsx';
import { APPS, DOCK_APPS, TRASH, AppIcon, AppWindowBody } from './MacApps.jsx';
import { projects, experience, playground, resume, desktopIcons } from '../data/sections.js';
import { props, desktop, themes } from '../theme.js';

// Desktop size in CSS px. drei's <Html transform> draws 40 CSS px per world unit,
// so SCALE shrinks the desktop to exactly cover the screen.
const W = 1020;
const H = Math.round((W * SCREEN.height) / SCREEN.width);
const SCALE = SCREEN.width / (W / 40);

// Where each window opens, in desktop px.
const WINDOW_POS = {
  projects: { left: 40, top: 51, width: 594 },
  experience: { left: 110, top: 44, width: 600 },
  playground: { left: 170, top: 84, width: 480 },
  resume: { left: 210, top: 60, width: 480 },
};
const projectPos = (i) => ({ left: 250 + i * 24, top: 56 + i * 14, width: 560 });

function useClock() {
  const [now, setNow] = useState(() => new Date());
  useEffect(() => {
    const t = setInterval(() => setNow(new Date()), 30000);
    return () => clearInterval(t);
  }, []);
  return now.toLocaleTimeString([], { hour: 'numeric', minute: '2-digit' });
}

// Focusing an element inside a CSS-3D-transformed layer can scroll its overflow:hidden
// ancestors and shift the whole canvas. Undo any such scroll.
function unscroll(e) {
  for (let n = e.currentTarget.parentElement; n; n = n.parentElement) {
    if (n.scrollTop || n.scrollLeft) {
      n.scrollTop = 0;
      n.scrollLeft = 0;
    }
  }
}

function FolderIcon() {
  return (
    <svg className="mac-icon-img" viewBox="0 0 30 22" aria-hidden="true">
      <path
        d="M2 0h9l3 3h14a2 2 0 0 1 2 2v15a2 2 0 0 1-2 2H2a2 2 0 0 1-2-2V2a2 2 0 0 1 2-2z"
        fill={desktop.folder}
      />
    </svg>
  );
}

function DocIcon() {
  return (
    <svg className="mac-icon-img" viewBox="0 0 20 26" aria-hidden="true">
      <path d="M0 0h14l6 6v20H0z" fill={desktop.doc} />
      <path d="M14 0v6h6" fill={desktop.docFold} />
      <rect x="3" y="12" width="12" height="2" fill={desktop.docLines[0]} />
      <rect x="3" y="17" width="10" height="2" fill={desktop.docLines[1]} />
    </svg>
  );
}

function Win({ title, pos, z, focusOnOpen, onClose, onRaise, children }) {
  const heading = useRef(null);
  useEffect(() => {
    if (focusOnOpen) heading.current?.focus({ preventScroll: true });
    // Only on first open.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);
  return (
    <section className="mac-win" style={{ ...pos, zIndex: z }} aria-label={title} onPointerDown={onRaise}>
      <div className="mac-win-bar">
        {/* Title first in the DOM (it's absolutely positioned) so Tab goes title → close → content. */}
        <h3 ref={heading} tabIndex={-1} className="mac-win-title">
          {title}
        </h3>
        <button type="button" className="mac-dot" style={{ background: desktop.traffic[0] }} aria-label={`Close ${title}`} onClick={onClose} />
        <span className="mac-dot" style={{ background: desktop.traffic[1] }} aria-hidden="true" />
        <span className="mac-dot" style={{ background: desktop.traffic[2] }} aria-hidden="true" />
      </div>
      <div className="mac-win-body">{children}</div>
    </section>
  );
}

function Placeholder({ link, label, children }) {
  return link ? (
    <a className="mac-link" href={link} target="_blank" rel="noreferrer">
      {label}
    </a>
  ) : (
    <p className="mac-muted">{children}</p>
  );
}

// Rendered inside <Html>, which has its own React root, so effects here run after the
// desktop's DOM has updated (e.g. after `inert` is removed).
function Desktop({ theme, night, active, reduced, powered = true, soundOn, onToggleSound, onToggleNight, onActivate }) {
  const region = useRef(null);
  // Opening the section moves focus into the desktop, so keyboard users land on the icons.
  useEffect(() => {
    if (active) region.current?.focus({ preventScroll: true });
  }, [active]);

  // Open windows, bottom to top. The Projects window is open on load, as in the mockup.
  const [windows, setWindows] = useState(['projects']);
  const [opened, setOpened] = useState(null); // last window opened by the visitor (gets focus)
  const [selected, setSelected] = useState(null);
  const clock = useClock();

  const open = (id) => {
    setWindows((ws) => [...ws.filter((w) => w !== id), id]);
    setOpened(id);
  };
  const close = (id) => {
    setWindows((ws) => ws.filter((w) => w !== id));
    // The focused close button is about to disappear; keep focus inside the desktop.
    region.current?.focus({ preventScroll: true });
  };
  const raise = (id) => setWindows((ws) => (ws[ws.length - 1] === id ? ws : [...ws.filter((w) => w !== id), id]));

  // Desktop icons: click selects, double-click opens. Keyboard activation (detail 0) opens.
  const onIcon = (id) => (e) => {
    if (e.detail === 0 || e.detail >= 2) open(id);
    else setSelected(id);
  };

  const renderWindowBody = (id, z) => {
    const common = { z, focusOnOpen: opened === id, onClose: () => close(id), onRaise: () => raise(id) };
    if (id === 'projects') {
      return (
        <Win {...common} title="Projects" pos={WINDOW_POS.projects}>
          <ul className="mac-thumbs">
            {projects.map((p) => (
              <li key={p.id}>
                <button type="button" className="mac-thumb" onClick={() => open(p.id)}>
                  <span className="mac-thumb-img" style={{ background: props.cards[p.thumb] }} aria-hidden="true" />
                  <span className="mac-thumb-title">{p.title}</span>
                  <span className="mac-thumb-meta">{p.meta}</span>
                </button>
              </li>
            ))}
          </ul>
        </Win>
      );
    }
    if (id === 'experience') {
      return (
        <Win {...common} title="Experience" pos={WINDOW_POS.experience}>
          <ul className="mac-list">
            {experience.map((job) => (
              <li key={job.id}>
                <strong>{job.role}</strong>
                <p className="mac-muted">
                  {job.company} · {job.dates}
                </p>
                <ul className="mac-points">
                  {job.points.map((point, i) => (
                    <li key={i}>{point}</li>
                  ))}
                </ul>
              </li>
            ))}
          </ul>
        </Win>
      );
    }
    if (id === 'playground') {
      return (
        <Win {...common} title="Playground" pos={WINDOW_POS.playground}>
          <ul className="mac-list">
            {playground.map((item) => (
              <li key={item.id}>
                <strong>{item.title}</strong>
                <p>{item.summary}</p>
                <Placeholder link={item.link} label="View project">
                  [Link]
                </Placeholder>
              </li>
            ))}
          </ul>
        </Win>
      );
    }
    if (id === 'terminal') {
      return (
        <Win {...common} focusOnOpen={false} title="Terminal" pos={APPS.terminal.pos}>
          <Terminal reduced={reduced} focusOnOpen={opened === 'terminal'} onOpen={open} />
        </Win>
      );
    }
    if (APPS[id]) {
      return (
        <Win {...common} title={APPS[id].name} pos={APPS[id].pos}>
          <AppWindowBody id={id} ctx={{ night, soundOn, reduced, onToggleNight, onToggleSound }} />
        </Win>
      );
    }
    if (id === 'resume') {
      return (
        <Win {...common} title="Resume.pdf" pos={WINDOW_POS.resume}>
          {resume.url && (
            <>
              <p>{resume.summary}</p>
              <p className="mac-muted">{resume.details}</p>
            </>
          )}
          <Placeholder link={resume.url} label="Open resume">
            {resume.summary}
          </Placeholder>
          {resume.downloadUrl && (
            <>
              {' · '}
              <a className="mac-link" href={resume.downloadUrl} rel="noreferrer">
                Download PDF
              </a>
            </>
          )}
        </Win>
      );
    }
    const i = projects.findIndex((p) => p.id === id);
    if (i === -1) return null;
    const p = projects[i];
    return (
      <Win {...common} title={p.title} pos={projectPos(i)}>
        <div className="mac-project">
          <span className="mac-project-img" style={{ background: props.cards[p.thumb] }} aria-hidden="true" />
          <div>
            <p className="mac-muted">{p.meta}</p>
            <p>{p.summary}</p>
            <Placeholder link={p.link} label="View project">
              [Link to the live project]
            </Placeholder>
          </div>
        </div>
      </Win>
    );
  };

  const vars = {
    width: W,
    height: H,
    // Both wallpapers are drawn; the day one fades in over the night one (styles.css).
    '--night-a': themes.night.wallpaperA,
    '--night-b': themes.night.wallpaperB,
    '--day-a': themes.day.wallpaperA,
    '--day-b': themes.day.wallpaperB,
    '--menu-text': desktop.menuText,
    '--win-bg': theme.winBg,
    '--win-bar': theme.winBar,
    '--win-text': theme.winText,
    '--win-line': theme.winLine,
    '--mac-focus': desktop.focus,
    '--screen-off': props.bezel,
    '--dock-dot': desktop.dockDot,
    '--cal-accent': desktop.calendarAccent,
    '--apps-notes': desktop.apps.notes[0],
    '--term-bg': desktop.terminalBg,
    '--term-text': desktop.terminalText,
    '--term-prompt': desktop.terminalPrompt,
    '--term-muted': desktop.terminalMuted,
    '--term-ok': desktop.terminalRunning,
  };

  return (
    <>
      {/* In the overview the desktop is a picture: not focusable, and a click opens the section. */}
      <div
        className={`mac${active ? ' is-active' : ''}${night ? '' : ' is-day'}${powered ? '' : ' is-off'}`}
        style={vars}
        onClick={(e) => {
          // Keep clicks (and double-clicks, below) from reaching the canvas, where they'd count
          // as a click on empty space and close the section (onPointerMissed in App.jsx).
          e.stopPropagation();
          if (!active) onActivate();
        }}
        onDoubleClick={(e) => e.stopPropagation()}
        onContextMenu={(e) => e.stopPropagation()}
        onFocusCapture={unscroll}
      >
        <Wallpaper />
        <div
          ref={region}
          className="mac-inner"
          role="region"
          aria-label="Mac desktop"
          tabIndex={-1}
          inert={active ? undefined : ''}
        >
          <div className="mac-menubar">
            <span className="mac-menubar-dot" aria-hidden="true" />
            <span className="mac-menubar-items" aria-hidden="true">
              <b>{APPS[windows[windows.length - 1]]?.name ?? 'Finder'}</b>
              <span>File</span>
              <span>Edit</span>
              <span>View</span>
            </span>
            <span className="mac-clock">{clock}</span>
          </div>

          <ul className="mac-icons" aria-label="Desktop">
            {desktopIcons.map((icon) => (
              <li key={icon.id}>
                <button
                  type="button"
                  className={`mac-icon${selected === icon.id ? ' is-selected' : ''}`}
                  title="Double-click to open"
                  onClick={onIcon(icon.id)}
                >
                  {icon.kind === 'doc' ? <DocIcon /> : <FolderIcon />}
                  <span className="mac-icon-label">{icon.label}</span>
                </button>
              </li>
            ))}
          </ul>

          {windows.map((id, i) => (
            <Fragment key={id}>{renderWindowBody(id, i + 1)}</Fragment>
          ))}

          <ul className="mac-dock" aria-label="Dock">
            {[...DOCK_APPS, null, TRASH].map((app) =>
              app ? (
                <li key={app.id}>
                  <button
                    type="button"
                    className={`mac-dock-app${windows.includes(app.id) ? ' is-open' : ''}`}
                    aria-label={`Open ${app.name}`}
                    title={app.name}
                    onClick={() => open(app.id)}
                  >
                    <AppIcon id={app.id} />
                  </button>
                </li>
              ) : (
                <li key="sep" className="mac-dock-sep" aria-hidden="true" />
              )
            )}
          </ul>
        </div>
      </div>
    </>
  );
}

export default function MacScreen(props) {
  return (
    <Html
      transform
      occlude
      position={[SCREEN.position[0], SCREEN.position[1], SCREEN.position[2] + 0.004]}
      scale={SCALE}
      zIndexRange={[10, 0]}
    >
      <Desktop {...props} />
    </Html>
  );
}
