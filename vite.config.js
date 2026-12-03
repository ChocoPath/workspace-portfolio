import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import { owner, site, contact, about, skills } from './src/data/sections.js';
import { themes } from './src/theme.js';

// Search and link-preview tags, built from src/data/sections.js so the name, role and links
// live in one place. Also serves robots.txt, sitemap.xml and the web app manifest.
function seo() {
  const esc = (s) => String(s).replace(/&/g, '&amp;').replace(/"/g, '&quot;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
  const abs = (path) => new URL(path, site.url).href;
  const title = `${owner.name} — ${owner.role}`;
  const image = abs(site.image);
  const city = owner.location.split(' · ')[0];
  const profiles = contact.socials.map((s) => s.url).filter((u) => u && abs(u) !== site.url);

  const meta = (attr, key, content) => ({ tag: 'meta', attrs: { [attr]: key, content }, injectTo: 'head' });
  const link = (attrs) => ({ tag: 'link', attrs, injectTo: 'head' });

  const person = {
    '@context': 'https://schema.org',
    '@type': 'Person',
    name: owner.name,
    jobTitle: owner.role,
    url: site.url,
    description: about.summary,
    homeLocation: { '@type': 'Place', name: city },
    alumniOf: { '@type': 'CollegeOrUniversity', name: about.education.school },
    knowsAbout: skills.map((s) => s.name),
    sameAs: profiles,
  };

  // For visitors and crawlers without JavaScript: who this is and where to find them.
  const noscript = `<main class="fallback"><div class="fallback-inner">
    <h1 class="fallback-title">${esc(owner.name)}</h1>
    <p class="fallback-sub">${esc(owner.role)} · ${esc(owner.location)}</p>
    <section class="fallback-section"><p>${esc(about.summary)}</p>
    <p>This portfolio is an interactive 3D desk and needs JavaScript. You can also find me here:</p>
    <ul>${contact.socials.map((s) => `<li><a href="${esc(s.url)}">${esc(s.label)}</a></li>`).join('')}</ul></section>
  </div></main>`;

  const files = {
    'robots.txt': `User-agent: *\nAllow: /\n\nSitemap: ${abs('sitemap.xml')}\n`,
    'sitemap.xml': `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n  <url><loc>${esc(site.url)}</loc></url>\n</urlset>\n`,
    'site.webmanifest': JSON.stringify(
      {
        name: title,
        short_name: owner.name,
        start_url: '/',
        display: 'standalone',
        background_color: themes.night.wall,
        theme_color: themes.night.wall,
        icons: [
          { src: '/icon-192.png', sizes: '192x192', type: 'image/png' },
          { src: '/icon-512.png', sizes: '512x512', type: 'image/png' },
        ],
      },
      null,
      2
    ),
  };
  const types = { 'robots.txt': 'text/plain', 'sitemap.xml': 'application/xml', 'site.webmanifest': 'application/manifest+json' };

  return {
    name: 'portfolio-seo',
    configureServer(server) {
      server.middlewares.use((req, res, next) => {
        const name = req.url?.split('?')[0].slice(1);
        if (!files[name]) return next();
        res.setHeader('Content-Type', types[name]);
        res.end(files[name]);
      });
    },
    generateBundle() {
      for (const [fileName, source] of Object.entries(files)) this.emitFile({ type: 'asset', fileName, source });
    },
    transformIndexHtml() {
      return [
        { tag: 'title', children: esc(title), injectTo: 'head' },
        meta('name', 'description', site.description),
        meta('name', 'author', owner.name),
        meta('name', 'theme-color', themes.night.wall),
        link({ rel: 'canonical', href: site.url }),
        link({ rel: 'icon', href: '/favicon.svg', type: 'image/svg+xml' }),
        link({ rel: 'icon', href: '/favicon-32.png', type: 'image/png', sizes: '32x32' }),
        link({ rel: 'apple-touch-icon', href: '/apple-touch-icon.png' }),
        link({ rel: 'manifest', href: '/site.webmanifest' }),
        // Open Graph: LinkedIn, Facebook, Slack, WhatsApp, iMessage…
        meta('property', 'og:type', 'website'),
        meta('property', 'og:site_name', owner.name),
        meta('property', 'og:title', title),
        meta('property', 'og:description', site.description),
        meta('property', 'og:url', site.url),
        meta('property', 'og:locale', site.locale),
        meta('property', 'og:image', image),
        meta('property', 'og:image:type', 'image/png'),
        meta('property', 'og:image:width', '1200'),
        meta('property', 'og:image:height', '630'),
        meta('property', 'og:image:alt', site.imageAlt),
        // X (Twitter)
        meta('name', 'twitter:card', 'summary_large_image'),
        meta('name', 'twitter:title', title),
        meta('name', 'twitter:description', site.description),
        meta('name', 'twitter:image', image),
        meta('name', 'twitter:image:alt', site.imageAlt),
        {
          tag: 'script',
          attrs: { type: 'application/ld+json' },
          children: JSON.stringify(person).replace(/</g, '\\u003c'),
          injectTo: 'head',
        },
        // Without JavaScript the boot screen would never finish: hide it and show the summary.
        { tag: 'noscript', children: '<style>.boot { display: none; }</style>', injectTo: 'head' },
        { tag: 'noscript', children: noscript, injectTo: 'body-prepend' },
      ];
    },
  };
}

export default defineConfig({
  plugins: [react(), seo()],
  build: {
    // The three chunk (~820 kB, ~220 kB gzipped) is expected: it loads only with the 3D desk.
    chunkSizeWarningLimit: 900,
    rollupOptions: {
      output: {
        // three.js and React Three Fiber change far less often than the scene, so they get their own
        // file that browsers can keep cached across deploys. Both load only with the 3D desk.
        manualChunks(id) {
          // React stays out of the three chunk: the 2D page needs React but not three.js.
          // Vite's import helpers go with it, or they land in the three chunk and drag it in.
          if (/node_modules\/(react|react-dom|scheduler)\//.test(id) || /preload-helper|commonjsHelpers/.test(id)) return 'react';
          if (/node_modules\/(three|three-stdlib|@react-three|troika|camera-controls|maath|meshline|stats-gl|zustand|suspend-react|its-fine)\//.test(id)) return 'three';
        },
      },
    },
  },
});
