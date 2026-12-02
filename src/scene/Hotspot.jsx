import { Html } from '@react-three/drei';

export default function Hotspot({ section, active, onSelect }) {
  return (
    <Html position={section.hotspot} center zIndexRange={[20, 0]}>
      <button
        type="button"
        className={`hotspot${active ? ' is-active' : ''}`}
        data-hotspot={section.id}
        aria-pressed={active}
        onClick={(e) => {
          e.stopPropagation();
          onSelect(section.id);
        }}
        // A double-click would otherwise reach the canvas as a "missed" click and close the section.
        onDoubleClick={(e) => e.stopPropagation()}
      >
        <span className="hotspot-dot" aria-hidden="true" />
        {section.label}
      </button>
    </Html>
  );
}
