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
    // intro: the line under the heading on the 2D page, where there's no object to click.
    intro: 'Who I am, where I studied, and the tools I work with every day.',
    description:
      'Each book spine is a skill or tool. Clicking one pulls it off the shelf and opens experience, tools and links.',
    hotspot: [-4.0, 5.05, -2.2],
    camera: { position: [-4.5, 4.2, 2.6], target: [-4.0, 3.45, -2.3] },
  },
  {
    id: 'wall',
    label: 'Side projects',
    object: 'Corkboard',
    intro: 'Talks, awards, volunteering and certificates.',
    description: 'Pinned cards for experiments, awards and kind words from clients. Each card flips over for details.',
    hotspot: [-0.1, 5.9, -2.35],
    camera: { position: [-0.1, 5.1, 1.6], target: [-0.1, 5.1, -2.4] },
  },
  {
    id: 'projects',
    label: 'Projects',
    object: 'Mac',
    intro: "Selected projects, where I've worked, and experiments.",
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
    intro: 'Notes, case studies and blog posts.',
    description: 'The sketchbook flips open to process notes, case-study write-ups or blog posts.',
    hotspot: [-1.85, 1.8, -1.0],
    camera: { position: [-2.05, 3.0, 0.9], target: [-2.25, 1.6, -1.0] },
  },
  {
    id: 'lighting',
    label: 'Day / night',
    object: 'Window',
    intro: 'Switches the room between daylight and night.',
    description: 'Switches the room between daylight and a warm, lamp-lit night.',
    hotspot: [4.24, 3.05, -2.3],
    camera: null, // toggles theme; camera stays where it is
  },
  {
    id: 'contact',
    label: 'Contact',
    object: 'Phone',
    intro: 'Email me, find me online, or send a message here.',
    description: 'The phone lifts and turns toward you, showing your email, socials and a short message form.',
    hotspot: [3.4, 2.5, -1.5],
    // Frames the phone after it lifts off its stand (Room.jsx, DeskItems).
    camera: { position: [3.1, 2.55, 1.0], target: [3.3, 2.4, -1.0] },
  },
];

// Site owner, shown in the header, page title and 2D fallback.
export const owner = {
  name: 'Quaye Worsley',
  role: 'DevOps Engineer',
  location: 'Accra, Ghana · Open to remote',
  timeZone: 'Africa/Accra', // the Mac's Calendar shows the owner's local time
};

// Headline numbers for the top of the 2D page. Each one comes straight from the resume.
export const highlights = [
  { value: '99.9%', label: 'microservice uptime kept at Galt Sudoers' },
  { value: '$2–3k', label: 'cloud spend cut per month' },
  { value: '50%', label: 'fewer support escalations at WayaMoney' },
];

// Search and link previews (vite.config.js builds the <head> tags from this, owner and contact).
// url: where the site is deployed, with a trailing slash. Link previews need it to be exact.
export const site = {
  url: 'https://quayeworsley.vercel.app/',
  description:
    'DevOps engineer in Accra, Ghana, open to remote work. Kubernetes, Terraform, CI/CD, cloud and observability. Explore the portfolio as an interactive 3D desk.',
  image: 'og-image.png', // 1200 x 630, in public/ (regenerate with npm run share-assets)
  imageAlt: "Quaye Worsley's portfolio: an illustrated desk with a Mac, bookshelf and corkboard",
  locale: 'en_GB',
  // Small credit in the corner of the 3D view and at the foot of the 2D page.
  // logo: Anthropic's Claude mark, unaltered, from claude.com (public/claude-mark.svg).
  credit: { label: 'Built with Claude', url: 'https://claude.com/claude-code', logo: '/claude-mark.svg' },
};

// Content for the Mac desktop (projects section). Shown on the 3D screen and in the 2D fallback.
// thumb: index into props.cards in theme.js, matching the mockup's thumbnail colours.
export const projects = [
  {
    id: 'log-monitoring',
    title: 'Log Monitoring Stack',
    meta: 'Grafana · Loki · Prometheus · Fluent Bit · Docker Compose',
    summary:
      'A centralised logging and visualisation system: a complete log monitoring and observability stack built with Grafana, Loki, Prometheus and Fluent Bit, all containerised with Docker Compose.',
    link: 'https://github.com/ChocoPath/log-monitoring-stack',
    thumb: 3,
  },
  {
    id: 'k3d-microservices',
    title: 'Microservice Deployment with k3d',
    meta: 'Kubernetes · k3d · ArgoCD · FastAPI',
    summary:
      'Automated deployment pipelines with Kubernetes and ArgoCD, FastAPI endpoints that check the status of each microservice, and deployment through Kubernetes manifest files.',
    link: 'https://github.com/ChocoPath/Fido/',
    thumb: 2,
  },
  {
    id: 'do-k8s-challenge',
    title: 'DigitalOcean Kubernetes Challenge',
    meta: 'Kubernetes · ArgoCD · Tekton',
    summary: 'Automated deployment pipelines with Kubernetes and ArgoCD, plus a CI pipeline installed and built with Tekton.',
    link: 'https://github.com/ChocoPath/DigOcean',
    thumb: 1,
  },
];

// Work history, newest first (the "Experience" folder on the Mac desktop).
export const experience = [
  {
    id: 'opengateway',
    company: 'OpenGateway, Ghana',
    role: 'Senior DevOps Engineer',
    dates: 'Jan 2026 – Present',
    points: [
      'Architect and maintain Terraform infrastructure as code for provisioning and lifecycle management across multi-cloud environments.',
      'Lead the PCI-DSS certification process with security and cross-functional teams: controls, audits and remediation.',
      'Cut cloud costs by removing waste, adding auto-scaling policies and right-sizing instances.',
      'Build monitoring and logging dashboards with DataDog, Loki and Grafana for real-time visibility and alerting.',
      'Deployed an organisation-wide VPN with split tunnelling, improving remote-work performance and network security.',
    ],
  },
  {
    id: 'galt-sudoers',
    company: 'Galt Sudoers, United States',
    role: 'DevOps Engineer',
    dates: 'Jun 2023 – Dec 2024',
    points: [
      'Reduced infrastructure spend by $2,000–$3,000 per month.',
      'Kept microservice uptime at 99.9% or higher on average.',
      'Troubleshot big-data processing and analytics on Hadoop, Spark, Hive and Presto, fixing performance bottlenecks.',
      'Developed and managed Terraform infrastructure as code and automations.',
      'Wrote and managed Jenkins pipelines for build, test and deployment, and Bash scripts for routine tasks.',
    ],
  },
  {
    id: 'wayamoney',
    company: 'WayaMoney, United Kingdom',
    role: 'DevOps Engineer Lead · Tech Support Lead · QA Lead',
    dates: 'Nov 2021 – Dec 2023',
    points: [
      'Introduced Kubernetes to manage and deploy applications, improving deployment speed and reliability.',
      'Built and maintained CI/CD pipelines; managed SQL and NoSQL databases and the AWS and GCP organisation accounts.',
      'Resolved production incidents and wrote post-mortems; managed RBAC policies, GDPR policies, secrets and key rotation.',
      'Worked with external auditors on ISO 27001 and PCI DSS security audits.',
      'As Tech Support Lead, cut escalations by 50% and built an internal knowledge base.',
      'As QA Lead, led three QA analysts and introduced QA processes that reduced defects by 20%.',
    ],
  },
  {
    id: 'iotecgh',
    company: 'IoTecgh, Accra',
    role: 'System Administrator',
    dates: 'Oct 2018 – Dec 2020',
    points: [
      'Installed, configured and maintained operating systems, software and server hardware.',
      'Managed user accounts, permissions and access; monitored system performance and availability.',
      'Developed backup and disaster-recovery plans and maintained security measures.',
      'Provided technical support to users.',
    ],
  },
];

// Experiments and prototypes (the "Playground" folder).
export const playground = [
  {
    id: 'nav-assistant',
    title: 'Navigation Assistant for the Visually Impaired',
    summary:
      'Uses AI object recognition with text-to-speech and speech-to-text, running on a Raspberry Pi, to help visually impaired people find and navigate to objects.',
    link: 'https://github.com/ChocoPath/Navigation-Assistant-for-visually-impaired',
  },
];

// Terminal on the Mac (dock): types `kubectl get pods` on open, one pod per project.
// Pod names come from the project ids above; the rest is set dressing.
export const terminal = {
  user: 'quaye',
  host: 'desk',
  namespace: 'portfolio',
  // Desk stickers on the laptop lid (generic text, no trademarked logos).
  stickers: ['kubectl apply -f', 'YAML', 'it works on my machine', '$ sudo !!', 'CI/CD', '</>', 'ship it', 'on-call'],
};

// Music app on the Mac. It plays the site's own lo-fi loop (synthesised in the browser).
// spotifyEmbed: optionally, an embed URL for one of your Spotify playlists, shown with Spotify's
// official player, e.g. 'https://open.spotify.com/embed/playlist/<id>'. (Spotify: playlist →
// Share → Embed playlist → copy the src.) Leave null to show only the lo-fi player.
export const music = {
  title: 'Desk lo-fi',
  detail: 'Fmaj7 · Em7 · Dm7 · Cmaj7 · 72 BPM',
  spotifyEmbed: null,
};

// The owner's live Google Doc (view-only link), so resume edits show up on the site at once.
// downloadUrl is Google's PDF export of the same Doc. Keep the Doc free of anything that
// shouldn't be public: no References section (referees' contact details).
const RESUME_DOC = 'https://docs.google.com/document/d/1IR5p3_kxWbBVGCIpbQ-pkVvMpJGbNw4ndSzcHFWAuTA';
export const resume = {
  url: `${RESUME_DOC}/edit?usp=sharing`,
  downloadUrl: `${RESUME_DOC}/export?format=pdf`,
  details: 'Google Doc · always up to date',
  summary: 'Experience, projects, education, awards, volunteering and talks. References on request.',
};

// Desktop icons, top-right of the screen, in the mockup's order.
export const desktopIcons = [
  { id: 'projects', label: 'Projects', kind: 'folder' },
  { id: 'experience', label: 'Experience', kind: 'folder' },
  { id: 'resume', label: 'Resume.pdf', kind: 'doc' },
  { id: 'playground', label: 'Playground', kind: 'folder' },
];

// About: shown above the skills.
export const about = {
  summary:
    'Experienced DevOps engineer with a strong background in automating and optimising how software is built and shipped. I implement continuous integration and delivery pipelines, and monitor and maintain highly available systems. I work well in a team and enjoy solving hard problems.',
  education: {
    school: 'Ghana Institute of Management and Public Administration (GIMPA), Accra',
    degree: 'BSc Computer Science',
    dates: 'Sep 2016 – Dec 2020',
  },
};

// About & skills: one entry per book spine on the upper shelf, left to right (skills[i] is spine i).
// The shelf has 6 spines; any extra entries appear in the lists but not as books.
export const skills = [
  {
    id: 'containers',
    name: 'Kubernetes & containers',
    experience: 'Kubernetes · Docker · k3d · Microservices',
    summary:
      'Introduced Kubernetes at WayaMoney to deploy applications faster and more reliably; kept microservice uptime at 99.9%+ at Galt Sudoers.',
    links: [{ label: 'Microservice deployment with k3d', url: 'https://github.com/ChocoPath/Fido/' }],
  },
  {
    id: 'iac',
    name: 'Infrastructure as code',
    experience: 'Terraform · Ansible',
    summary: 'Architect and maintain Terraform for multi-cloud provisioning and lifecycle management at OpenGateway and Galt Sudoers.',
    links: [],
  },
  {
    id: 'cicd',
    name: 'CI/CD & GitOps',
    experience: 'Jenkins · GitHub Actions · Bitbucket Pipelines · ArgoCD · Tekton · Git',
    summary: 'Build and manage pipelines that automate build, test and deployment, and GitOps delivery with ArgoCD.',
    links: [{ label: 'DigitalOcean Kubernetes Challenge', url: 'https://github.com/ChocoPath/DigOcean' }],
  },
  {
    id: 'cloud',
    name: 'Cloud: AWS & GCP',
    experience: 'AWS · GCP · Linux',
    summary: 'Managed AWS and GCP organisation accounts; cut cloud costs through right-sizing, auto-scaling and removing waste.',
    links: [],
  },
  {
    id: 'observability',
    name: 'Observability',
    experience: 'DataDog · Grafana · Loki · Prometheus · Fluent Bit · Splunk',
    summary: 'Design monitoring and logging dashboards for real-time visibility, proactive incident management and alerting.',
    links: [{ label: 'Log Monitoring Stack', url: 'https://github.com/ChocoPath/log-monitoring-stack' }],
  },
  {
    id: 'security',
    name: 'Security & compliance',
    experience: 'PCI-DSS · ISO 27001 · GDPR · RBAC · Secrets management · VPN',
    summary:
      'Lead PCI-DSS certification at OpenGateway; worked with auditors on ISO 27001 and PCI DSS, and managed RBAC, GDPR policies and key rotation at WayaMoney.',
    links: [],
  },
  {
    id: 'data-scripting',
    name: 'Scripting, data & QA',
    experience: 'Python · Shell · Java · PostgreSQL · MongoDB · Hive · Spark · Airflow · Presto · QA · Documentation',
    summary: 'Automate routine work with Bash and Python, support big-data tooling, manage SQL and NoSQL databases, and lead QA.',
    links: [],
  },
];

// Side projects: one entry per corkboard card, in the mockup's order (cards[i] is card i).
export const sideProjects = [
  {
    id: 'pycon-namibia',
    title: 'Speaker, PyCon Namibia 2024',
    kind: 'Talk',
    details: 'Shift Left, Stay Secure: Integrating Security into the Python DevOps Pipeline.',
    link: null,
  },
  {
    id: 'mainframe',
    title: 'Master the Mainframe 2020',
    kind: 'Award',
    details: 'Reached Level 2.',
    link: null,
  },
  {
    id: 'community',
    title: 'Python community',
    kind: 'Volunteering',
    details:
      'Moderator for PyCon Ghana 2022, technical consultant for PyCon Africa 2020, and logistics and technical support for Python Africa 2024.',
    link: null,
  },
  {
    id: 'certificates',
    title: 'Certificates',
    kind: 'Certifications',
    details:
      'Introduction to Networks: Linux/UNIX, Networking and DNS; Applied Computer Science Certificate Program in Network Administration (African Virtual University); Docker Essentials: A Developer Introduction.',
    link: null,
  },
];

// No posts yet: [BRACKETS] are placeholders for the owner to replace.
export const posts = [1, 2, 3].map((n) => ({
  id: `post-${n}`,
  title: `[Post title ${n}]`,
  date: '[Date]',
  summary: '[One-sentence summary of the post.]',
  link: null,
}));

// email enables the mailto link and the message form.
export const contact = {
  email: 'quayeworsley@gmail.com',
  // icon: a generic glyph from src/ui/Icon.jsx (no brand logos).
  socials: [
    { label: 'LinkedIn', url: 'https://linkedin.com/in/worsley-quaye', icon: 'profile' },
    { label: 'GitHub', url: 'https://github.com/ChocoPath', icon: 'code' },
    { label: 'Website', url: 'https://quayeworsley.vercel.app/', icon: 'globe' },
  ],
};
