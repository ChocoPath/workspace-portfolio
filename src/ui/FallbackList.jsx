import { sections, projects, caseStudies, playground, resume } from '../data/sections.js';

function LinkOr({ href, label, children }) {
  return href ? (
    <a href={href} target="_blank" rel="noreferrer">
      {label}
    </a>
  ) : (
    <p className="placeholder">{children}</p>
  );
}

// Same content as the Mac desktop (src/scene/MacScreen.jsx), in the same order.
function ProjectsContent() {
  return (
    <>
      <ul className="fallback-items">
        {projects.map((p) => (
          <li key={p.id}>
            <h3>{p.title}</h3>
            <p>{p.meta}</p>
            <p>{p.summary}</p>
            <LinkOr href={p.link} label="Visit project">
              [Link to the live project]
            </LinkOr>
          </li>
        ))}
      </ul>
      <h3>Case studies</h3>
      <ul className="fallback-items">
        {caseStudies.map((c) => (
          <li key={c.id}>
            <h4>{c.title}</h4>
            <p>{c.summary}</p>
            <LinkOr href={c.link} label="Read case study">
              [Link to the case study]
            </LinkOr>
          </li>
        ))}
      </ul>
      <h3>Playground</h3>
      <p>{playground.summary}</p>
      <h3>Resume</h3>
      <LinkOr href={resume.url} label="Open Resume.pdf">
        {resume.summary}
      </LinkOr>
    </>
  );
}

// The accessible 2D version of the portfolio. Keep in sync with the 3D sections.
export default function FallbackList({ onBack, canGoBack }) {
  const content = sections.filter((s) => s.id !== 'lighting');
  return (
    <main className="fallback" id="list">
      <div className="fallback-inner">
        <h1 className="fallback-title">[YOUR NAME]</h1>
        <p className="fallback-sub">[Your role] · [City]</p>
        {canGoBack && (
          <button type="button" className="skip-btn" onClick={onBack}>
            Back to the 3D desk
          </button>
        )}
        {content.map((s) => (
          <section key={s.id} className="fallback-section" aria-labelledby={`h-${s.id}`}>
            <h2 id={`h-${s.id}`}>{s.label}</h2>
            <p>{s.description}</p>
            {s.id === 'projects' ? (
              <ProjectsContent />
            ) : (
              <p className="placeholder">[Content for {s.label} goes here]</p>
            )}
          </section>
        ))}
      </div>
    </main>
  );
}
