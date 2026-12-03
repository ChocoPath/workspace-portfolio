import { useEffect, useState } from 'react';
import { owner, sections, contact, highlights, resume } from '../data/sections.js';
import { sectionHues, pageColours } from '../theme.js';
import SectionContent from './SectionContent.jsx';
import BuiltWith from './BuiltWith.jsx';
import Icon, { SECTION_ICONS } from './Icon.jsx';

// The accessible 2D version of the portfolio, and the whole site on phones.
// Keep in sync with the 3D sections: same content, same order.
const content = sections.filter((s) => s.id !== 'lighting');
const initials = owner.name
  .split(/\s+/)
  .map((w) => w[0])
  .join('')
  .slice(0, 2);
const [city, ...status] = owner.location.split(' · ');

const reduceMotion = () => window.matchMedia('(prefers-reduced-motion: reduce)').matches;
const scrollToId = (id) => (e) => {
  const el = document.getElementById(id);
  if (!el) return;
  e.preventDefault();
  el.scrollIntoView({ behavior: reduceMotion() ? 'auto' : 'smooth', block: 'start' });
  history.replaceState(null, '', `#${id}`);
};

// Which section is in the middle of the screen, for the sticky menu.
function useCurrentSection() {
  const [current, setCurrent] = useState(null);
  useEffect(() => {
    const io = new IntersectionObserver(
      (entries) => {
        const hit = entries.find((e) => e.isIntersecting);
        if (hit) setCurrent(hit.target.dataset.section ?? null);
      },
      { rootMargin: '-35% 0px -60% 0px' }
    );
    document.querySelectorAll('[data-section]').forEach((el) => io.observe(el));
    return () => io.disconnect();
  }, []);
  return current;
}

function useScrolledPast(px) {
  const [past, setPast] = useState(false);
  useEffect(() => {
    const onScroll = () => setPast(window.scrollY > px);
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, [px]);
  return past;
}

// The active menu item scrolls into view inside the (horizontally scrolling) menu.
function useKeepVisible(current) {
  useEffect(() => {
    const link = current && document.querySelector(`.fb-nav-link[data-for="${current}"]`);
    const wrap = link?.closest('.fb-nav-wrap');
    if (!wrap) return;
    // Scroll only the menu sideways: scrollIntoView would also move the page and cut a jump short.
    const left = link.offsetLeft - (wrap.clientWidth - link.offsetWidth) / 2;
    wrap.scrollTo({ left: Math.max(0, left), behavior: reduceMotion() ? 'auto' : 'smooth' });
  }, [current]);
}

function SectionNav({ current, scrolled }) {
  useKeepVisible(current);
  return (
    <header className={`fb-bar${scrolled ? ' is-scrolled' : ''}`}>
      <a className="fb-bar-name" href="#top" onClick={scrollToId('top')} aria-label={`${owner.name}, back to top`}>
        <span className="fb-mono" aria-hidden="true">
          {initials}
        </span>
        <span className="fb-bar-text">{owner.name}</span>
      </a>
      <nav aria-label="Sections" className="fb-nav-wrap">
        <ul className="fb-nav">
          {content.map((s) => (
            <li key={s.id}>
              <a
                href={`#s-${s.id}`}
                data-for={s.id}
                onClick={scrollToId(`s-${s.id}`)}
                className="fb-nav-link"
                aria-current={current === s.id ? 'true' : undefined}
                style={{ '--hue': sectionHues[s.id] }}
              >
                <Icon name={SECTION_ICONS[s.id]} size={15} />
                {s.label}
              </a>
            </li>
          ))}
        </ul>
      </nav>
    </header>
  );
}

function Hero({ onBack, canGoBack }) {
  return (
    <section className="fb-hero" id="top" aria-labelledby="fb-name">
      <div className="fb-hero-top">
        <div className="fb-avatar" aria-hidden="true">
          {initials}
        </div>
        <div className="fb-hero-name">
          <h1 className="fallback-title" id="fb-name">
            {owner.name}
          </h1>
          <p className="fb-role">{owner.role}</p>
        </div>
      </div>
      <p className="fb-meta">
        <span className="fb-meta-item">
          <Icon name="location" size={16} />
          {city}
        </span>
        {status.length > 0 && (
          <span className="fb-status">
            <span className="fb-status-dot" aria-hidden="true" />
            {status.join(' · ')}
          </span>
        )}
      </p>
      <div className="fb-actions">
        {resume.url && (
          <a className="skip-btn fb-action-main" href={resume.url} target="_blank" rel="noreferrer">
            <Icon name="folder" size={17} />
            View resume
          </a>
        )}
        {resume.downloadUrl && (
          <a className="fb-icon-btn" href={resume.downloadUrl} rel="noreferrer" aria-label="Download resume (PDF)" title="Download resume (PDF)">
            <Icon name="download" />
          </a>
        )}
        {contact.email && (
          <a className="fb-icon-btn" href={`mailto:${contact.email}`} aria-label={`Email ${contact.email}`} title="Email">
            <Icon name="mail" />
          </a>
        )}
        {contact.socials
          .filter((s) => s.url && s.icon !== 'globe')
          .map((s) => (
            <a
              key={s.label}
              className="fb-icon-btn"
              href={s.url}
              target="_blank"
              rel="noreferrer"
              aria-label={`${s.label} (opens in a new tab)`}
              title={s.label}
            >
              <Icon name={s.icon ?? 'external'} />
            </a>
          ))}
      </div>
      {highlights.length > 0 && (
        <ul className="fb-stats" aria-label="Highlights">
          {highlights.map((h) => (
            <li key={h.label}>
              <strong>{h.value}</strong>
              <span>{h.label}</span>
            </li>
          ))}
        </ul>
      )}
      {canGoBack ? (
        <button type="button" className="fb-desk-link" onClick={onBack}>
          <Icon name="monitor" size={16} />
          Back to the 3D desk
        </button>
      ) : (
        <p className="fb-desk-note">
          <Icon name="monitor" size={16} />
          On a laptop, this site is an interactive 3D desk.
        </p>
      )}
    </section>
  );
}

export default function FallbackList({ onBack, canGoBack }) {
  const current = useCurrentSection();
  const scrolled = useScrolledPast(280);
  return (
    <div
      className="fallback-page"
      style={{ '--status': pageColours.status, '--glow': pageColours.glow, '--avatar-end': pageColours.avatarEnd }}
    >
      <SectionNav current={current} scrolled={scrolled} />
      <main className="fallback" id="list">
        <div className="fallback-inner">
          <Hero onBack={onBack} canGoBack={canGoBack} />
          {content.map((s, i) => (
            <section
              key={s.id}
              id={`s-${s.id}`}
              data-section={s.id}
              className={`fallback-section is-${s.id}`}
              aria-labelledby={`h-${s.id}`}
              style={{ '--hue': sectionHues[s.id], '--delay': `${i * 70}ms` }}
            >
              <h2 id={`h-${s.id}`} className="fallback-heading">
                <span className="section-icon">
                  <Icon name={SECTION_ICONS[s.id]} size={22} />
                </span>
                {s.label}
              </h2>
              <p className="fallback-intro">{s.intro ?? s.description}</p>
              <SectionContent id={s.id} mode="list" />
            </section>
          ))}
          <footer className="fallback-footer">
            <BuiltWith className="is-inline" />
          </footer>
        </div>
      </main>
      <a
        href="#top"
        className={`fb-top${scrolled ? ' is-shown' : ''}`}
        onClick={scrollToId('top')}
        aria-label="Back to top"
        tabIndex={scrolled ? 0 : -1}
        aria-hidden={scrolled ? undefined : 'true'}
      >
        <Icon name="arrowUp" size={20} />
      </a>
    </div>
  );
}
