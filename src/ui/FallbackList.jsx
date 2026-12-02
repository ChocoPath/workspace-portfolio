import { owner, sections } from '../data/sections.js';
import SectionContent from './SectionContent.jsx';

// The accessible 2D version of the portfolio. Keep in sync with the 3D sections.
export default function FallbackList({ onBack, canGoBack }) {
  const content = sections.filter((s) => s.id !== 'lighting');
  return (
    <main className="fallback" id="list">
      <div className="fallback-inner">
        <h1 className="fallback-title">{owner.name}</h1>
        <p className="fallback-sub">
          {owner.role} · {owner.location}
        </p>
        {canGoBack && (
          <button type="button" className="skip-btn" onClick={onBack}>
            Back to the 3D desk
          </button>
        )}
        {content.map((s) => (
          <section key={s.id} className="fallback-section" aria-labelledby={`h-${s.id}`}>
            <h2 id={`h-${s.id}`}>{s.label}</h2>
            <p>{s.description}</p>
            <SectionContent id={s.id} mode="list" />
          </section>
        ))}
      </div>
    </main>
  );
}
