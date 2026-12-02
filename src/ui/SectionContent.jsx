// Section content shared by the preview panel (mode "panel") and the 2D fallback (mode "list"),
// so both always show the same content in the same order.
import { useId, useState } from 'react';
import { about, projects, experience, playground, resume, skills, sideProjects, posts, contact } from '../data/sections.js';

function LinkOr({ href, label, children }) {
  return href ? (
    <a className="content-link" href={href} target="_blank" rel="noreferrer">
      {label}
    </a>
  ) : (
    <p className="placeholder">{children}</p>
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
      <p>{s.experience}</p>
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
      <h3>{p.title}</h3>
      <p>{p.kind}</p>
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
          <p>{p.date}</p>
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
    const subject = `Message from ${data.get('name')}`;
    const body = `${data.get('message')}\n\n${data.get('name')} <${data.get('email')}>`;
    window.location.href = `mailto:${contact.email}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;
    setStatus('Your email app should open with the message ready to send.');
  };
  return (
    <>
      <LinkOr href={contact.email && `mailto:${contact.email}`} label={contact.email}>
        [your@email]
      </LinkOr>
      <ul className="content-socials">
        {contact.socials.map((s, i) => (
          <li key={i}>
            <LinkOr href={s.url} label={s.label}>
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
      <h3>Education</h3>
      <p>
        {degree}, {school} · {dates}
      </p>
      <h3>Skills</h3>
    </div>
  );
}

function ProjectsList() {
  return (
    <>
      <ul className="content-items">
        {projects.map((p) => (
          <li key={p.id}>
            <h3>{p.title}</h3>
            <p>{p.meta}</p>
            <p>{p.summary}</p>
            <LinkOr href={p.link} label="View project">
              [Link to the project]
            </LinkOr>
          </li>
        ))}
      </ul>
      <h3>Experience</h3>
      <ul className="content-items">
        {experience.map((job) => (
          <li key={job.id}>
            <h4>{job.role}</h4>
            <p>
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
      <h3>Playground</h3>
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
      <h3>Resume</h3>
      <LinkOr href={resume.url} label="Open Resume.pdf">
        {resume.summary}
      </LinkOr>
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
            <ul className="content-items">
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
        <ul className="content-items">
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
