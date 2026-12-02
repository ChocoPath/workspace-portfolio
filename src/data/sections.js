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
    // Off-centre so the preview panel (bottom-left) doesn't cover the screen.
    camera: { position: [-0.75, 3.01, 2.73], target: [-0.75, 3.01, -1.9] },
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
    // Frames the phone after it lifts off its stand (Room.jsx, DeskItems).
    camera: { position: [3.1, 2.55, 1.0], target: [3.3, 2.4, -1.0] },
  },
];

// Content for the Mac desktop (projects section). Shown on the 3D screen and in the 2D fallback.
// Everything in [BRACKETS] is placeholder copy for the owner to replace.
// thumb: index into props.cards in theme.js, matching the mockup's thumbnail colours.
export const projects = [
  { id: 'project-1', title: '[Project one]', meta: '[Role] · [Year]', summary: '[One-paragraph summary of the project.]', link: null, thumb: 3 },
  { id: 'project-2', title: '[Project two]', meta: '[Role] · [Year]', summary: '[One-paragraph summary of the project.]', link: null, thumb: 2 },
  { id: 'project-3', title: '[Project three]', meta: '[Role] · [Year]', summary: '[One-paragraph summary of the project.]', link: null, thumb: 1 },
];

export const caseStudies = [
  { id: 'case-1', title: '[Case study title]', summary: '[What the problem was and what changed.]', link: null },
  { id: 'case-2', title: '[Case study title]', summary: '[What the problem was and what changed.]', link: null },
];

export const playground = {
  summary: '[Experiments, prototypes and small tools go here.]',
};

// Set to a URL (e.g. '/resume.pdf' in public/) to make Resume.pdf open the CV.
export const resume = {
  url: null,
  summary: '[Add your CV as public/resume.pdf and set resume.url.]',
};

// Desktop icons, top-right of the screen, in the mockup's order.
export const desktopIcons = [
  { id: 'projects', label: 'Projects', kind: 'folder' },
  { id: 'case-studies', label: 'Case studies', kind: 'folder' },
  { id: 'resume', label: 'Resume.pdf', kind: 'doc' },
  { id: 'playground', label: 'Playground', kind: 'folder' },
];

// About & skills: one entry per book spine on the upper shelf, left to right (skills[i] is spine i).
// The shelf has 6 spines; any extra entries appear in the lists but not as books.
export const skills = [1, 2, 3, 4, 5, 6].map((n) => ({
  id: `skill-${n}`,
  name: `[Skill or tool ${n}]`,
  experience: '[Years of experience]',
  summary: '[How you use it and what you have made with it.]',
  links: [{ label: '[Example link]', url: null }],
}));

// Side projects: one entry per corkboard card, in the mockup's order (cards[i] is card i).
export const sideProjects = [1, 2, 3, 4].map((n) => ({
  id: `side-${n}`,
  title: `[Side project ${n}]`,
  kind: '[Experiment, award or testimonial]',
  details: '[Details shown on the back of the card.]',
  link: null,
}));

export const posts = [1, 2, 3].map((n) => ({
  id: `post-${n}`,
  title: `[Post title ${n}]`,
  date: '[Date]',
  summary: '[One-sentence summary of the post.]',
  link: null,
}));

// email: set to your address to enable the mailto link and the message form.
export const contact = {
  email: null,
  socials: [
    { label: '[Social network]', url: null },
    { label: '[Social network]', url: null },
    { label: '[Social network]', url: null },
  ],
};
