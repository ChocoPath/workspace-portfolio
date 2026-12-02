import { owner } from '../data/sections.js';

export default function Header({ soundOn, onToggleSound, onSkip }) {
  return (
    <header className="header">
      <div className="brand">
        <span className="brand-name">{owner.name}</span>
        <span className="brand-role">
          {owner.role} · {owner.location}
        </span>
      </div>
      <nav aria-label="Main" className="header-actions">
        <button
          type="button"
          className="icon-btn"
          aria-label={soundOn ? 'Turn sound off' : 'Turn sound on'}
          aria-pressed={soundOn}
          onClick={onToggleSound}
        >
          <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
            <path d="M11 5 6 9H2v6h4l5 4V5z" />
            {soundOn ? (
              <>
                <path d="M15.5 8.5a5 5 0 0 1 0 7" />
                <path d="M19 5a10 10 0 0 1 0 14" />
              </>
            ) : (
              <path d="m22 9-6 6M16 9l6 6" />
            )}
          </svg>
        </button>
        <button type="button" className="skip-btn" onClick={onSkip}>
          Skip 3D — view projects
        </button>
      </nav>
    </header>
  );
}
