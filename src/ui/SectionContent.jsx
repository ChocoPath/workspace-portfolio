// Section content shared by the preview panel (mode "panel") and the 2D fallback (mode "list"),
// so both always show the same content in the same order.
import { useId, useState } from 'react';
import { mailtoHref } from './mailto.js';
import Icon from './Icon.jsx';
import { about, projects, experience, playground, resume, skills, sideProjects, posts, contact } from '../data/sections.js';

function LinkOr({ href, label, icon = 'external', children }) {
  return href ? (
    <a className="content-link" href={href} target="_blank" rel="noreferrer">
      {icon !== 'external' && <Icon name={icon} size={16} />}
      {label}
      {icon === 'external' && <Icon name="external" size={14} className="content-link-arrow" />}
    </a>
  ) : (
    <p className="placeholder">{children}</p>
  );
}

// "Grafana · Loki · Prometheus" as a row of tags.
function Tags({ text, label = 'Tools' }) {
  if (!text) return null;
  return (
    <ul className="tags" aria-label={label}>
      {text.split(' · ').map((t) => (
        <li key={t}>{t}</li>
      ))}
    </ul>
  );
}

// A row of toggle buttons (one per 3D object) plus the detail of the selected one.
function Picker({ items, label, item, onItem, hint, renderDetail }) {
  const selected = items.find((i) => i.id === item);
  return (
    <>
      <ul className="chips" aria-label={label}>
        {items.map((i) => (
          <li key={i.id}>
            <button type="button" className="chip" aria-pressed={i.id === item} onClick={() => onItem(i.id === item ? null : i.id)}>
              {i.name ?? i.title}
            </button>
          </li>
        ))}
      </ul>
      <div className="detail" aria-live="polite">
        {selected ? renderDetail(selected) : <p className="content-hint">{hint}</p>}
      </div>
    </>
  );
}

function Skill({ s }) {
  return (
    <>
      <h3>{s.name}</h3>
      <Tags text={s.experience} />
      <p>{s.summary}</p>
      {s.links.map((l, i) => (
        <LinkOr key={i} href={l.url} label={l.label}>
          {l.label}
        </LinkOr>
      ))}
    </>
  );
}

function SideProject({ p }) {
  return (
    <>
      <p className="kind-badge">{p.kind}</p>
      <h3>{p.title}</h3>
      <p>{p.details}</p>
      {p.link && (
        <a className="content-link" href={p.link} target="_blank" rel="noreferrer">
          Learn more
        </a>
      )}
    </>
  );
}

function Posts() {
  return (
    <ul className="content-items">
      {posts.map((p) => (
        <li key={p.id}>
          <h3>{p.title}</h3>
          <p className="content-meta">
            <Icon name="calendar" size={15} />
            {p.date}
          </p>
          <p>{p.summary}</p>
          <LinkOr href={p.link} label="Read post">
            [Link to the post]
          </LinkOr>
        </li>
      ))}
    </ul>
  );
}

function Contact() {
  const uid = useId();
  const [status, setStatus] = useState('');
  const onSubmit = (e) => {
    e.preventDefault();
    if (!contact.email) {
      setStatus('[Set contact.email in src/data/sections.js to enable this form.]');
      return;
    }
    const data = new FormData(e.currentTarget);
    window.location.href = mailtoHref(contact.email, {
      name: data.get('name'),
      email: data.get('email'),
      message: data.get('message'),
    });
    setStatus('Your email app should open with the message ready to send.');
  };
  return (
    <>
      <LinkOr href={contact.email && `mailto:${contact.email}`} label={contact.email} icon="mail">
        [your@email]
      </LinkOr>
      <ul className="content-socials">
        {contact.socials.map((s, i) => (
          <li key={i}>
            <LinkOr href={s.url} label={s.label} icon={s.icon ?? 'external'}>
              {s.label}
            </LinkOr>
          </li>
        ))}
      </ul>
      <form className="contact-form" onSubmit={onSubmit}>
        <label htmlFor={`${uid}-name`}>Name</label>
        <input id={`${uid}-name`} name="name" autoComplete="name" required />
        <label htmlFor={`${uid}-email`}>Email</label>
        <input id={`${uid}-email`} name="email" type="email" autoComplete="email" required />
        <label htmlFor={`${uid}-message`}>Message</label>
        <textarea id={`${uid}-message`} name="message" rows={3} required />
        <button type="submit" className="skip-btn">
          Send message
        </button>
        <p className="content-hint" role="status">
          {status}
        </p>
      </form>
    </>
  );
}

function AboutIntro() {
  const { school, degree, dates } = about.education;
  return (
    <div className="content-intro">
      <p>{about.summary}</p>
      <h3 className="content-subhead">
        <Icon name="cap" />
        Education
      </h3>
      <p>
        {degree}, {school} · {dates}
      </p>
      <h3 className="content-subhead">
        <Icon name="wrench" />
        Skills
      </h3>
    </div>
  );
}

// The resume as a document card with View and Download (2D list).
export function ResumeCard({ headingLevel = 'h4' }) {
  const Heading = headingLevel;
  if (!resume.url) return <p className="placeholder">{resume.summary}</p>;
  return (
    <div className="resume-card">
      <svg className="resume-card-icon" viewBox="0 0 40 50" aria-hidden="true">
        <path d="M2 2h25l11 11v35H2z" className="resume-card-page" />
        <path d="M27 2v11h11" className="resume-card-fold" />
        <path d="M9 22h22M9 29h22M9 36h15" className="resume-card-lines" />
      </svg>
      <div className="resume-card-text">
        <Heading className="resume-card-title">Resume</Heading>
        <p className="resume-card-meta">{resume.details}</p>
        <p className="resume-card-summary">{resume.summary}</p>
      </div>
      <div className="resume-card-actions">
        <a className="skip-btn resume-card-btn" href={resume.url} target="_blank" rel="noreferrer">
          View resume
        </a>
        {resume.downloadUrl && (
          <a className="resume-card-btn is-secondary" href={resume.downloadUrl} rel="noreferrer">
            Download PDF
          </a>
        )}
      </div>
    </div>
  );
}

function ProjectsList() {
  return (
    <>
      <ul className="content-items">
        {projects.map((p) => (
          <li key={p.id}>
            <h3 className="content-title">
              <Icon name="folder" />
              {p.title}
            </h3>
            <Tags text={p.meta} />
            <p>{p.summary}</p>
            <LinkOr href={p.link} label="View project">
              [Link to the project]
            </LinkOr>
          </li>
        ))}
      </ul>
      <h3 className="content-subhead">
        <Icon name="briefcase" />
        Experience
      </h3>
      <ul className="content-items timeline">
        {experience.map((job) => (
          <li key={job.id}>
            <h4>{job.role}</h4>
            <p className="content-meta">
              <Icon name="calendar" size={15} />
              {job.company} · {job.dates}
            </p>
            <ul className="content-points">
              {job.points.map((point, i) => (
                <li key={i}>{point}</li>
              ))}
            </ul>
          </li>
        ))}
      </ul>
      <h3 className="content-subhead">
        <Icon name="flask" />
        Playground
      </h3>
      <ul className="content-items">
        {playground.map((item) => (
          <li key={item.id}>
            <h4>{item.title}</h4>
            <p>{item.summary}</p>
            <LinkOr href={item.link} label="View project">
              [Link]
            </LinkOr>
          </li>
        ))}
      </ul>
      <ResumeCard headingLevel="h3" />
    </>
  );
}

export default function SectionContent({ id, mode, item, onItem }) {
  const panel = mode === 'panel';
  switch (id) {
    case 'about':
      return (
        <>
          <AboutIntro />
          {panel ? (
            <Picker items={skills} label="Skills" item={item} onItem={onItem} hint="Pick a book to pull it off the shelf." renderDetail={(s) => <Skill s={s} />} />
          ) : (
            <ul className="content-items card-grid">
              {skills.map((s) => (
                <li key={s.id}>
                  <Skill s={s} />
                </li>
              ))}
            </ul>
          )}
        </>
      );
    case 'wall':
      return panel ? (
        <Picker items={sideProjects} label="Side projects" item={item} onItem={onItem} hint="Pick a card to flip it over." renderDetail={(p) => <SideProject p={p} />} />
      ) : (
        <ul className="content-items card-grid">
          {sideProjects.map((p) => (
            <li key={p.id}>
              <SideProject p={p} />
            </li>
          ))}
        </ul>
      );
    case 'writing':
      return <Posts />;
    case 'contact':
      return <Contact />;
    case 'projects':
      // In 3D the projects live on the Mac's desktop (MacScreen.jsx).
      return panel ? null : <ProjectsList />;
    default:
      return null;
  }
}
