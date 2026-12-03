import { site } from '../data/sections.js';

// "Built with Claude" credit with the Claude mark, shown in the 3D view and on the 2D page.
export default function BuiltWith({ className = '' }) {
  const { label, url, logo } = site.credit;
  return (
    <a className={`built-with ${className}`.trim()} href={url} target="_blank" rel="noreferrer">
      <img className="built-with-logo" src={logo} alt="" width="14" height="14" />
      {label}
      <span className="sr-only"> (opens in a new tab)</span>
    </a>
  );
}
