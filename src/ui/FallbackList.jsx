import { owner, sections } from '../data/sections.js';
import SectionContent, { ResumeCard } from './SectionContent.jsx';
import BuiltWith from './BuiltWith.jsx';
import Icon, { SECTION_ICONS } from './Icon.jsx';
import { sectionHues } from '../theme.js';

// The accessible 2D version of the portfolio. Keep in sync with the 3D sections.
export default function FallbackList({ onBack, canGoBack }) {
  const content = sections.filter((s) => s.id !== 'lighting');
  return (
    <main className="fallback" id="list">
      <div className="fallback-inner">
        <h1 className="fallback-title">{owner.name}</h1>
        <p className="fallback-sub">
          <span className="fallback-sub-item">
            <Icon name="briefcase" size={16} />
            {owner.role}
          </span>
          <span className="fallback-sub-item">
            <Icon name="location" size={16} />
            {owner.location}
          </span>
        </p>
        {canGoBack && (
          <button type="button" className="skip-btn" onClick={onBack}>
            Back to the 3D desk
          </button>
        )}
        {/* Up front for recruiters; the same card also closes the Projects section, as on the Mac. */}
        <section className="fallback-resume" aria-label="Resume">
          <ResumeCard headingLevel="h2" />
        </section>
        {content.map((s, i) => (
          <section
            key={s.id}
            className="fallback-section"
            aria-labelledby={`h-${s.id}`}
            style={{ '--hue': sectionHues[s.id], '--delay': `${i * 70}ms` }}
          >
            <h2 id={`h-${s.id}`} className="fallback-heading">
              <span className="section-icon">
                <Icon name={SECTION_ICONS[s.id]} size={22} />
              </span>
              {s.label}
            </h2>
            <p>{s.description}</p>
            <SectionContent id={s.id} mode="list" />
          </section>
        ))}
        <footer className="fallback-footer">
          <BuiltWith className="is-inline" />
        </footer>
      </div>
    </main>
  );
}
