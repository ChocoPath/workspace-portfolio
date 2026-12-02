// Single source of truth for portfolio sections.
// hotspot: world position of the label. camera: where the camera goes when the section opens.
// Units: 1 ≈ 25cm. Desk top sits at y = 1.5, back wall at z = -2.5.

export const overview = {
  // Fitted so the overview matches docs/reference/landing-night.svg at fov 40.
  position: [0, 2.25, 9.7],
  target: [0, 2.5, -1.5],
};

export const sections = [
  {
    id: 'about',
    label: 'About & skills',
    object: 'Bookshelf',
    description:
      'Each book spine is a skill or tool. Clicking one pulls it off the shelf and opens experience, tools and links.',
    hotspot: [-4.0, 5.05, -2.2],
    camera: { position: [-4.5, 4.2, 2.6], target: [-4.0, 3.45, -2.3] },
  },
  {
    id: 'wall',
    label: 'Side projects',
    object: 'Corkboard',
    description: 'Pinned cards for experiments, awards and kind words from clients. Each card flips over for details.',
    hotspot: [-0.1, 5.9, -2.35],
    camera: { position: [-0.1, 5.1, 1.6], target: [-0.1, 5.1, -2.4] },
  },
  {
    id: 'projects',
    label: 'Projects',
    object: 'Mac',
    description:
      'The camera glides into the Mac screen, which becomes a working desktop. Double-click a folder to open a project like an app window, or open Resume.pdf.',
    hotspot: [0, 3.62, -1.8],
    camera: { position: [0, 3.01, 2.3], target: [0, 3.01, -1.9] },
  },
  {
    id: 'writing',
    label: 'Writing',
    object: 'Sketchbook',
    description: 'The sketchbook flips open to process notes, case-study write-ups or blog posts.',
    hotspot: [-1.85, 1.8, -1.0],
    camera: { position: [-2.05, 3.0, 0.9], target: [-2.25, 1.6, -1.0] },
  },
  {
    id: 'lighting',
    label: 'Day / night',
    object: 'Window',
    description: 'Switches the room between daylight and a warm, lamp-lit night.',
    hotspot: [4.24, 3.05, -2.3],
    camera: null, // toggles theme; camera stays where it is
  },
  {
    id: 'contact',
    label: 'Contact',
    object: 'Phone',
    description: 'The phone lifts and turns toward you, showing your email, socials and a short message form.',
    hotspot: [3.4, 2.5, -1.5],
    camera: { position: [3.1, 2.4, 0.6], target: [3.4, 1.98, -1.5] },
  },
];
