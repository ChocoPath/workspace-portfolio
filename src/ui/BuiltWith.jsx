import { site } from '../data/sections.js';

// Text-only credit (no logo), shown in the 3D view and on the 2D page.
export default function BuiltWith({ className = '' }) {
  const { label, url } = site.credit;
  return (
    <a className={`built-with ${className}`.trim()} href={url} target="_blank" rel="noreferrer">
      <span className="built-with-spark" aria-hidden="true">✦</span>
      {label}
      <span className="sr-only"> (opens in a new tab)</span>
    </a>
  );
}
