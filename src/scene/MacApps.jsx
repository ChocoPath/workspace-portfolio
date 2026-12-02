// The Mac's dock apps: generic, original icons and names (no real app branding), each with a
// small working window. The Terminal lives in Terminal.jsx.
import { useEffect, useState } from 'react';
import { owner, sections, projects, contact, music, site } from '../data/sections.js';
import { desktop } from '../theme.js';
import { mailtoHref } from '../ui/mailto.js';

// Dock order, left to right (Trash sits after the separator). `pos`: where the window opens.
export const DOCK_APPS = [
  { id: 'browser', name: 'Browser', pos: { left: 120, top: 46, width: 600 } },
  { id: 'mail', name: 'Mail', pos: { left: 200, top: 40, width: 520 } },
  { id: 'music', name: 'Music', pos: { left: 150, top: 50, width: 560 } },
  { id: 'notes', name: 'Notes', pos: { left: 90, top: 44, width: 600 } },
  { id: 'calendar', name: 'Calendar', pos: { left: 170, top: 42, width: 560 } },
  { id: 'settings', name: 'Settings', pos: { left: 230, top: 50, width: 480 } },
  { id: 'terminal', name: 'Terminal', pos: { left: 70, top: 40, width: 640 } },
];
export const TRASH = { id: 'trash', name: 'Trash', pos: { left: 330, top: 90, width: 360 } };
export const APPS = Object.fromEntries([...DOCK_APPS, TRASH].map((a) => [a.id, a]));

// ---- Icons ----------------------------------------------------------------------------------

function Glyph({ id }) {
  const [, fg] = desktop.apps[id];
  const stroke = { fill: 'none', stroke: fg, strokeWidth: 2, strokeLinecap: 'round', strokeLinejoin: 'round' };
  switch (id) {
    case 'browser':
      return (
        <g {...stroke}>
          <circle cx="12" cy="12" r="8" />
          <ellipse cx="12" cy="12" rx="3.5" ry="8" />
          <path d="M4 12h16M5.5 8h13M5.5 16h13" />
        </g>
      );
    case 'mail':
      return (
        <g {...stroke}>
          <rect x="4" y="6.5" width="16" height="11" rx="1.5" />
          <path d="M4.5 7.5l7.5 5.5 7.5-5.5" />
        </g>
      );
    case 'music':
      return (
        <g {...stroke}>
          <path d="M9.5 16.5V6.5l9-2v10" />
          <circle cx="7.5" cy="16.5" r="2" fill={fg} />
          <circle cx="16.5" cy="14.5" r="2" fill={fg} />
        </g>
      );
    case 'notes':
      return (
        <g {...stroke}>
          <path d="M6 8h12M6 12h12M6 16h8" />
        </g>
      );
    case 'calendar':
      return (
        <>
          <rect x="0" y="0" width="24" height="7" fill={desktop.calendarAccent} />
          <text x="12" y="19.5" textAnchor="middle" fontSize="11" fontWeight="700" fill={fg} fontFamily="Inter, system-ui, sans-serif">
            {new Date().getDate()}
          </text>
        </>
      );
    case 'settings':
      return (
        <g {...stroke}>
          <circle cx="12" cy="12" r="3" />
          <path d="M12 4v2.5M12 17.5V20M4 12h2.5M17.5 12H20M6.3 6.3l1.8 1.8M15.9 15.9l1.8 1.8M6.3 17.7l1.8-1.8M15.9 8.1l1.8-1.8" />
        </g>
      );
    case 'terminal':
      return (
        <g {...stroke}>
          <path d="M6 8l4 4-4 4M12 16h6" />
        </g>
      );
    case 'trash':
      return (
        <g {...stroke}>
          <path d="M6 8h12l-1 11H7L6 8zM5 8h14M10 5h4M10 11v5M14 11v5" />
        </g>
      );
    default:
      return null;
  }
}

export function AppIcon({ id }) {
  const [bg] = desktop.apps[id];
  return (
    <svg className="mac-app-icon" viewBox="0 0 24 24" aria-hidden="true">
      <defs>
        <clipPath id={`clip-${id}`}>
          <rect width="24" height="24" rx="5.5" />
        </clipPath>
      </defs>
      <g clipPath={`url(#clip-${id})`}>
        <rect width="24" height="24" fill={bg} />
        <Glyph id={id} />
      </g>
    </svg>
  );
}

// ---- Windows --------------------------------------------------------------------------------

function Browser() {
  const host = new URL(site.url).host;
  const favourites = [
    ...contact.socials.map((s) => ({ label: s.label, url: s.url })),
    ...projects.filter((p) => p.link).map((p) => ({ label: p.title, url: p.link })),
  ];
  return (
    <div className="app-browser">
      <div className="app-address" aria-label="Address">
        {host}
      </div>
      <h4 className="app-h">Favourites</h4>
      <ul className="app-tiles">
        {favourites.map((f) => (
          <li key={f.url}>
            <a className="app-tile" href={f.url} target="_blank" rel="noreferrer">
              <span className="app-tile-badge" aria-hidden="true">
                {f.label[0]}
              </span>
              <span className="app-tile-label">{f.label}</span>
            </a>
          </li>
        ))}
      </ul>
    </div>
  );
}

function Mail() {
  const [status, setStatus] = useState('');
  if (!contact.email) return <p className="mac-muted">[Set contact.email in src/data/sections.js.]</p>;
  const onSubmit = (e) => {
    e.preventDefault();
    const d = new FormData(e.currentTarget);
    window.location.href = mailtoHref(contact.email, {
      name: d.get('name'),
      email: d.get('email'),
      subject: d.get('subject'),
      message: d.get('message'),
    });
    setStatus('Your email app should open with the message ready to send.');
  };
  return (
    <form className="app-mail" onSubmit={onSubmit}>
      <div className="app-mail-row">
        <span className="mac-muted">To:</span>
        <span className="app-mail-to">
          {owner.name} &lt;{contact.email}&gt;
        </span>
        <button type="submit" className="app-btn">
          Send
        </button>
      </div>
      <label className="app-mail-row">
        <span className="mac-muted">From:</span>
        <input name="name" placeholder="Your name" autoComplete="name" required />
        <input name="email" type="email" placeholder="you@example.com" autoComplete="email" required />
      </label>
      <label className="app-mail-row">
        <span className="mac-muted">Subject:</span>
        <input name="subject" placeholder="Hello" />
      </label>
      <textarea name="message" rows={3} aria-label="Message" placeholder="Write your message…" required />
      <p className="mac-muted app-small" role="status">
        {status}
      </p>
    </form>
  );
}

function Music({ soundOn, reduced, onToggleSound }) {
  return (
    <div className="app-music">
      <div className="app-player">
        <div className={`app-record${soundOn && !reduced ? ' is-spinning' : ''}`} aria-hidden="true">
          <span className="app-record-label" />
        </div>
        <div className="app-player-info">
          <p className="mac-muted app-kicker">{soundOn ? 'Now playing' : 'Paused'}</p>
          <h4 className="app-track">{music.title}</h4>
          <p className="mac-muted">{music.detail}</p>
          <div className="app-player-row">
            <button type="button" className="app-play" aria-pressed={soundOn} onClick={onToggleSound}>
              {soundOn ? 'Pause' : 'Play'}
            </button>
            <span className={`app-eq${soundOn && !reduced ? ' is-playing' : ''}`} aria-hidden="true">
              <i />
              <i />
              <i />
              <i />
            </span>
          </div>
          <p className="mac-muted app-small">Synthesised live in your browser. Same as the sound button up top.</p>
        </div>
      </div>
      {music.spotifyEmbed && (
        <iframe
          className="app-embed"
          title="Spotify playlist"
          src={music.spotifyEmbed}
          height="152"
          loading="lazy"
          allow="autoplay; clipboard-write; encrypted-media; fullscreen; picture-in-picture"
        />
      )}
    </div>
  );
}

function Notes() {
  const notes = [
    {
      id: 'welcome',
      title: 'Welcome to the desk',
      lines: [
        'Everything on the desk opens part of the portfolio:',
        ...sections.map((s) => `${s.object} → ${s.label}`),
      ],
    },
    {
      id: 'tips',
      title: 'Tips',
      lines: [
        'Double-click a folder on this desktop to open it.',
        'Open the Terminal in the dock and type help.',
        'Press Esc to step back out of a section.',
        'Prefer a plain page? Use "Skip 3D" at the top.',
      ],
    },
  ];
  const [current, setCurrent] = useState(notes[0].id);
  const note = notes.find((n) => n.id === current);
  return (
    <div className="app-notes">
      <ul className="app-notes-list" aria-label="Notes">
        {notes.map((n) => (
          <li key={n.id}>
            <button type="button" aria-pressed={n.id === current} onClick={() => setCurrent(n.id)}>
              {n.title}
            </button>
          </li>
        ))}
      </ul>
      <article className="app-note">
        <h4 className="app-h">{note.title}</h4>
        {note.lines.map((l, i) => (
          <p key={i}>{l}</p>
        ))}
      </article>
    </div>
  );
}

function useNow(ms) {
  const [now, setNow] = useState(() => new Date());
  useEffect(() => {
    const t = setInterval(() => setNow(new Date()), ms);
    return () => clearInterval(t);
  }, [ms]);
  return now;
}

function Calendar() {
  const now = useNow(30000);
  const year = now.getFullYear();
  const month = now.getMonth();
  const first = new Date(year, month, 1);
  const days = new Date(year, month + 1, 0).getDate();
  const offset = (first.getDay() + 6) % 7; // weeks start on Monday
  const cells = [...Array(offset).fill(null), ...Array.from({ length: days }, (_, i) => i + 1)];
  const city = owner.location.split(' · ')[0];
  const ownerTime = owner.timeZone
    ? now.toLocaleTimeString([], { hour: 'numeric', minute: '2-digit', timeZone: owner.timeZone })
    : null;
  return (
    <div className="app-calendar">
      <div>
        <h4 className="app-h">{now.toLocaleDateString([], { month: 'long', year: 'numeric' })}</h4>
        <div className="app-cal-grid" role="grid" aria-label="This month">
          {['Mo', 'Tu', 'We', 'Th', 'Fr', 'Sa', 'Su'].map((d) => (
            <span key={d} className="app-cal-head" role="columnheader">
              {d}
            </span>
          ))}
          {cells.map((d, i) => (
            <span
              key={i}
              role="gridcell"
              className={`app-cal-day${d === now.getDate() ? ' is-today' : ''}`}
              aria-current={d === now.getDate() ? 'date' : undefined}
            >
              {d ?? ''}
            </span>
          ))}
        </div>
      </div>
      <aside className="app-cal-side">
        {ownerTime && (
          <>
            <p className="mac-muted app-kicker">Local time in {city.split(',')[0]}</p>
            <p className="app-big">{ownerTime}</p>
          </>
        )}
        <p className="mac-muted app-kicker">Availability</p>
        <p>{owner.location.split(' · ').slice(1).join(' · ') || city}</p>
      </aside>
    </div>
  );
}

function Switch({ label, on, onToggle, onText, offText }) {
  return (
    <div className="app-setting">
      <span>{label}</span>
      <button type="button" role="switch" aria-checked={on} aria-label={label} className="app-switch" onClick={onToggle}>
        <span className="app-switch-knob" />
      </button>
      <span className="mac-muted app-small">{on ? onText : offText}</span>
    </div>
  );
}

function Settings({ night, soundOn, reduced, onToggleNight, onToggleSound }) {
  return (
    <div className="app-settings">
      <Switch label="Night mode" on={night} onToggle={onToggleNight} onText="Lamp-lit night" offText="Daylight" />
      <Switch label="Sound" on={soundOn} onToggle={onToggleSound} onText="Lo-fi loop on" offText="Off" />
      <div className="app-setting">
        <span>Motion</span>
        <span className="mac-muted app-small">
          {reduced ? 'Reduced (from your system settings)' : 'Full (follows your system settings)'}
        </span>
      </div>
      <h4 className="app-h">About this desk</h4>
      <p className="mac-muted">Built with React, three.js and React Three Fiber. The desk, the sky and the music are all generated in your browser.</p>
    </div>
  );
}

function Trash() {
  return <p className="mac-muted app-center">Trash is empty.</p>;
}

// ctx: { night, soundOn, reduced, onToggleNight, onToggleSound }
export function AppWindowBody({ id, ctx }) {
  switch (id) {
    case 'browser':
      return <Browser />;
    case 'mail':
      return <Mail />;
    case 'music':
      return <Music {...ctx} />;
    case 'notes':
      return <Notes />;
    case 'calendar':
      return <Calendar />;
    case 'settings':
      return <Settings {...ctx} />;
    case 'trash':
      return <Trash />;
    default:
      return null;
  }
}
