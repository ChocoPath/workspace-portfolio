import { forwardRef } from 'react';
import SectionContent from './SectionContent.jsx';

// The ref lets CameraRig frame the scene around the panel.
const Panel = forwardRef(function Panel({ section, item, onItem, onClose }, ref) {
  if (!section) return null;
  return (
    <aside ref={ref} className="panel" aria-label={`${section.label} preview`}>
      <div className="panel-top">
        <span className="panel-eyebrow">{section.object}</span>
        <button type="button" className="panel-close" aria-label="Close preview" onClick={onClose}>
          <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" aria-hidden="true">
            <path d="M18 6 6 18M6 6l12 12" />
          </svg>
        </button>
      </div>
      {/* Announce the section when it opens; the interactive content below isn't a live region. */}
      <div aria-live="polite">
        <h2 className="panel-title">{section.label}</h2>
        <p className="panel-desc">{section.description}</p>
      </div>
      <div className="panel-body">
        <SectionContent id={section.id} mode="panel" item={item} onItem={onItem} />
      </div>
    </aside>
  );
});

export default Panel;
