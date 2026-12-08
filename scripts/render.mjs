// Writes everything derived from content.js into the site, so every page is
// complete as plain HTML: search engines and AI crawlers read it without
// running JavaScript.
//
//   node scripts/render.mjs          update the files
//   node scripts/render.mjs --check  exit 1 if any file is out of date
//
// In each page, the parts between <!-- generated:NAME --> and
// <!-- /generated:NAME --> are replaced; everything else is left alone.
import { readFile, writeFile } from 'node:fs/promises';
import { fileURLToPath } from 'node:url';
import { education, experience, pages, person, projects, site, socials } from '../content.js';

const root = new URL('../', import.meta.url);
const absolute = path => new URL(path, site.url).href;
const escape = value => String(value).replaceAll('&', '&amp;').replaceAll('"', '&quot;').replaceAll('<', '&lt;').replaceAll('>', '&gt;');
const handle = url => '@' + new URL(url).pathname.split('/').filter(Boolean).at(-1);
const ids = { person: `${site.url}/#person`, website: `${site.url}/#website` };

const ARROW = '<svg class="arrow" viewBox="0 0 12 12" fill="none" aria-hidden="true"><path d="M3.5 8.5 8.5 3.5M4.5 3.5h4v4" stroke="currentColor" stroke-width="1.3" stroke-linecap="round" stroke-linejoin="round"/></svg>';

/* ── Structured data (schema.org JSON-LD) ──────────────────────────────── */

function personNode() {
  return {
    '@type': 'Person',
    '@id': ids.person,
    name: person.name,
    alternateName: person.alternateName,
    description: person.description,
    url: absolute('/'),
    mainEntityOfPage: absolute(pages.home.path),
    image: {
      '@type': 'ImageObject',
      url: absolute(person.image.path),
      width: person.image.width,
      height: person.image.height,
      caption: `${person.name}, known online as ${person.alternateName}`,
    },
    jobTitle: person.jobTitle,
    worksFor: { '@type': 'Organization', name: person.worksFor.name, url: person.worksFor.url },
    homeLocation: { '@type': 'Place', address: { '@type': 'PostalAddress', addressRegion: person.region, addressCountry: person.country } },
    alumniOf: education.map(school => ({ '@type': 'CollegeOrUniversity', name: school.place })),
    knowsAbout: person.knowsAbout,
    email: `mailto:${socials.email}`,
    sameAs: [socials.github, socials.linkedin, socials.twitter, socials.instagram],
  };
}

function projectNode(project) {
  return {
    '@type': 'CreativeWork',
    name: project.name,
    description: project.description,
    url: project.url,
    image: absolute(project.image),
    dateCreated: project.date,
    creator: { '@id': ids.person },
  };
}

function graph(key) {
  const page = pages[key];
  const url = absolute(page.path);
  const webpage = {
    '@type': page.type,
    '@id': `${url}#webpage`,
    url,
    name: page.title,
    description: page.description,
    inLanguage: site.language,
    isPartOf: { '@id': ids.website },
    about: { '@id': ids.person },
    primaryImageOfPage: { '@type': 'ImageObject', url: absolute(key === 'work' ? projects[0].image : person.image.path) },
  };
  const nodes = [
    {
      '@type': 'WebSite',
      '@id': ids.website,
      url: absolute('/'),
      name: site.name,
      alternateName: `${person.name} (${person.alternateName})`,
      description: pages.home.description,
      inLanguage: site.language,
      publisher: { '@id': ids.person },
    },
    personNode(),
    webpage,
  ];
  if (page.type === 'ProfilePage') webpage.mainEntity = { '@id': ids.person };
  if (key === 'work') {
    webpage.mainEntity = {
      '@type': 'ItemList',
      name: `Projects by ${person.alternateName}`,
      numberOfItems: projects.length,
      itemListElement: projects.map((project, index) => ({ '@type': 'ListItem', position: index + 1, item: projectNode(project) })),
    };
  }
  if (key !== 'home') {
    webpage.breadcrumb = { '@id': `${url}#breadcrumb` };
    nodes.push({
      '@type': 'BreadcrumbList',
      '@id': `${url}#breadcrumb`,
      itemListElement: [
        { '@type': 'ListItem', position: 1, name: site.name, item: absolute('/') },
        { '@type': 'ListItem', position: 2, name: page.name, item: url },
      ],
    });
  }
  // "<" is escaped so the JSON can never close its <script> element early.
  return JSON.stringify({ '@context': 'https://schema.org', '@graph': nodes }).replaceAll('<', '\\u003c');
}

/* ── Page parts ────────────────────────────────────────────────────────── */

function head(key) {
  const page = pages[key];
  const url = absolute(page.path);
  const lines = [
    `<title>${escape(page.title)}</title>`,
    `<meta name="description" content="${escape(page.description)}" />`,
  ];
  if (page.noindex) {
    lines.push('<meta name="robots" content="noindex" />');
  } else {
    lines.push(
      '<meta name="robots" content="index, follow, max-image-preview:large, max-snippet:-1, max-video-preview:-1" />',
      `<link rel="canonical" href="${url}" />`,
      `<meta name="author" content="${escape(`${person.name} (${person.alternateName})`)}" />`,
      `<meta property="og:type" content="${page.type === 'ProfilePage' ? 'profile' : 'website'}" />`,
      `<meta property="og:site_name" content="${escape(site.name)}" />`,
      '<meta property="og:locale" content="en_IN" />',
      `<meta property="og:url" content="${url}" />`,
      `<meta property="og:title" content="${escape(page.title)}" />`,
      `<meta property="og:description" content="${escape(page.description)}" />`,
      `<meta property="og:image" content="${absolute(site.image.path)}" />`,
      '<meta property="og:image:type" content="image/png" />',
      `<meta property="og:image:width" content="${site.image.width}" />`,
      `<meta property="og:image:height" content="${site.image.height}" />`,
      `<meta property="og:image:alt" content="${escape(site.image.alt)}" />`,
    );
    if (page.type === 'ProfilePage') lines.push(`<meta property="profile:username" content="${escape(person.alternateName)}" />`);
    lines.push(
      '<meta name="twitter:card" content="summary_large_image" />',
      `<meta name="twitter:site" content="${handle(socials.twitter)}" />`,
      `<meta name="twitter:creator" content="${handle(socials.twitter)}" />`,
      `<script type="application/ld+json">${graph(key)}</script>`,
    );
  }
  lines.push(
    '<link rel="icon" type="image/svg+xml" href="/assets/favicon.svg?v=6" />',
    '<link rel="apple-touch-icon" href="/assets/apple-touch-icon.png" />',
  );
  return lines.map(line => `    ${line}`).join('\n');
}

const homeProjects = () => projects.slice(0, 4).map(project =>
  `          <li><a class="project-row" href="${escape(project.url)}" target="_blank" rel="noopener noreferrer"><jigg-icon class="project-row-icon" name="${project.icon}" sound size="18"></jigg-icon><span class="project-row-text"><span class="project-row-name">${escape(project.name)}</span><span class="project-row-desc">${escape(project.description)}</span></span><span class="project-row-meta"><span class="project-year">${escape(project.date)}</span>${ARROW}</span></a></li>`,
).join('\n');

const workProjects = () => projects.map((project, index) => {
  const destination = new URL(project.url);
  const shown = `${destination.host}${destination.pathname.replace(/\/$/, '')}`;
  const loading = index < 2 ? '' : ' loading="lazy"';
  return `          <a class="shot-card" href="${escape(project.url)}" target="_blank" rel="noopener noreferrer" data-reveal style="--i:${index % 2}"><div class="shot"><div class="shot-bar" aria-hidden="true"><i></i><i></i><i></i><span>${escape(shown)}</span></div><img src="${escape(project.image)}" alt="Screenshot of ${escape(project.name)}" width="${project.width}" height="${project.height}"${loading} decoding="async" /></div><div class="shot-head"><jigg-icon name="${project.icon}" sound size="16"></jigg-icon><h3 class="shot-name">${escape(project.name)}</h3><span class="project-row-meta"><span class="project-year">${escape(project.date)}</span>${ARROW}</span></div><p class="shot-desc">${escape(project.description)}</p></a>`;
}).join('\n');

/* ── Root files ────────────────────────────────────────────────────────── */

// Search and AI answer engines are named explicitly, so a stricter default
// added later for "*" can never shut them out by accident.
const AI_CRAWLERS = ['Googlebot', 'Bingbot', 'Applebot', 'DuckDuckBot', 'GPTBot', 'OAI-SearchBot', 'ChatGPT-User', 'ClaudeBot', 'Claude-SearchBot', 'Claude-User', 'PerplexityBot', 'Perplexity-User', 'Google-Extended', 'Applebot-Extended', 'Amazonbot', 'meta-externalagent', 'DuckAssistBot', 'MistralAI-User', 'CCBot'];

const robots = () => `# ${site.name}: everyone is welcome to read and cite this site,
# including search engines and AI answer engines.

User-agent: *
Allow: /
Disallow: /api/

${AI_CRAWLERS.map(agent => `User-agent: ${agent}`).join('\n')}
Allow: /
Disallow: /api/

Sitemap: ${absolute('/sitemap.xml')}
`;

function sitemap() {
  const images = {
    home: [person.image.path],
    work: projects.map(project => project.image),
    contact: [],
  };
  const urls = Object.entries(pages).filter(([, page]) => !page.noindex).map(([key, page]) => [
    '  <url>',
    `    <loc>${absolute(page.path)}</loc>`,
    ...images[key].map(image => `    <image:image><image:loc>${absolute(image)}</image:loc></image:image>`),
    '  </url>',
  ].join('\n'));
  return `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:image="http://www.google.com/schemas/sitemap-image/1.1">
${urls.join('\n')}
</urlset>
`;
}

// A plain summary for language models (https://llmstxt.org).
const llms = () => `# ${site.name}

> ${site.name} is ${person.name}, a product manager who codes, based in ${person.region}, India. ${person.jobTitle} at ${person.worksFor.name} (${person.worksFor.url}), building learning products somewhere between design, code, and AI. On the side, small ideas that made it out of the notes: ${projects.map(project => project.name).join(', ')}.

- Name: ${person.name}
- Online as: ${person.alternateName} (GitHub, LinkedIn, X, and Instagram)
- Role: ${person.jobTitle} at ${person.worksFor.name}
- Location: ${person.region}, India
- Email: ${socials.email}
- Portrait: ${absolute(person.image.path)}

## Pages

${['home', 'work', 'contact'].map(key => `- [${pages[key].name ?? 'Home'}](${absolute(pages[key].path)}): ${pages[key].summary}`).join('\n')}

## Projects

${projects.map(project => `- [${project.name}](${project.url}) (${project.date}): ${project.description} Screenshot: ${absolute(project.image)}`).join('\n')}

## Experience

${experience.map(job => `- ${job.role}, ${job.place} (${job.dates})`).join('\n')}

## Education

${education.map(school => `- ${school.degree}, ${school.place}${school.dates ? ` (${school.dates})` : ''}`).join('\n')}

## Profiles

- GitHub: ${socials.github}
- LinkedIn: ${socials.linkedin}
- X: ${socials.twitter}
- Instagram: ${socials.instagram}
`;

/* ── Rendering ─────────────────────────────────────────────────────────── */

function fill(html, file, name, content) {
  const pattern = new RegExp(`(<!-- generated:${name} -->)[\\s\\S]*?(\\n[ \\t]*<!-- /generated:${name} -->)`);
  if (!pattern.test(html)) throw new Error(`${file} is missing its <!-- generated:${name} --> region`);
  return html.replace(pattern, (_, open, close) => `${open}\n${content}${close}`);
}

// Returns every rendered file as { 'index.html': '…', 'robots.txt': '…' }.
export async function render() {
  const files = {};
  for (const [key, page] of Object.entries(pages)) {
    let html = await readFile(new URL(page.file, root), 'utf8');
    html = fill(html, page.file, 'head', head(key));
    if (key === 'home') html = fill(html, page.file, 'projects', homeProjects());
    if (key === 'work') html = fill(html, page.file, 'projects', workProjects());
    files[page.file] = html;
  }
  files['robots.txt'] = robots();
  files['sitemap.xml'] = sitemap();
  files['llms.txt'] = llms();
  return files;
}

// Files whose contents on disk differ from what render() produces.
export async function stale() {
  const files = await render();
  const out = [];
  for (const [file, content] of Object.entries(files)) {
    const current = await readFile(new URL(file, root), 'utf8').catch(() => null);
    if (current !== content) out.push(file);
  }
  return out;
}

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  if (process.argv.includes('--check')) {
    const outdated = await stale();
    if (outdated.length) {
      console.error(`Out of date: ${outdated.join(', ')}. Run npm run render.`);
      process.exitCode = 1;
    }
  } else {
    const files = await render();
    const changed = [];
    for (const [file, content] of Object.entries(files)) {
      const current = await readFile(new URL(file, root), 'utf8').catch(() => null);
      if (current === content) continue;
      await writeFile(new URL(file, root), content);
      changed.push(file);
    }
    console.log(changed.length ? `Rendered ${changed.join(', ')}` : 'Everything is up to date');
  }
}
