import { Html } from '@react-three/drei';

export default function Hotspot({ section, active, onSelect }) {
  return (
    <Html position={section.hotspot} center zIndexRange={[20, 0]}>
      <button
        type="button"
        className={`hotspot${active ? ' is-active' : ''}`}
        aria-pressed={active}
        onClick={(e) => {
          e.stopPropagation();
          onSelect(section.id);
        }}
      >
        <span className="hotspot-dot" aria-hidden="true" />
        {section.label}
      </button>
    </Html>
  );
}
