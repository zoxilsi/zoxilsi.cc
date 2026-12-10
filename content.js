// Everything the site says about zoxilsi, in one place. scripts/render.mjs
// turns it into each page's <head> (titles, link previews, structured data),
// the project rows and cards, robots.txt, sitemap.xml, and llms.txt.
// After editing, run `npm run render` (npm run dev and npm run build do it
// too); `npm test` fails if a page is out of date.

// The production address. Canonical URLs, the sitemap, and structured data
// all use it, so change it here if the site moves.
export const site = {
  url: 'https://www.zoxilsi.cc',
  name: 'zoxilsi',
  language: 'en',
  // When the content last changed: the pages' dateModified and the sitemap's
  // lastmod. Update it with any real change to what the site says.
  updated: '2026-12-08',
  // The default link preview (the homepage's), 1200 × 630. Pages with their
  // own preview set image below.
  image: { path: '/assets/og.png', width: 1200, height: 630, alt: 'zoxilsi, a polaroid portrait, and the question “Can I code happiness?”' },
};

// Only facts the pages themselves state. zoxilsi is the only name the site
// uses.
export const person = {
  name: 'zoxilsi',
  handle: '@zoxilsi',
  description: 'A product manager who codes, building learning products at Eduport, somewhere between design, code, and AI.',
  jobTitle: 'Product Engineer',
  worksFor: { name: 'Eduport', url: 'https://eduport.ai' },
  region: 'Kerala',
  country: 'IN',
  image: { path: '/assets/portrait.webp', width: 920, height: 1137 },
  knowsAbout: ['Product management', 'Product engineering', 'Web development', 'Interface design', 'AI products', 'EdTech'],
};

// Also written out in index.html.
export const experience = [
  { role: 'Product Engineer', place: 'Eduport', dates: 'Aug 2026 – now', start: '2026-08' },
  { role: 'Product Manager', place: 'Eduport', dates: 'May – Aug 2026', start: '2026-05', end: '2026-08' },
];

export const education = [
  { degree: 'Master of Computer Applications', place: 'Rajiv Gandhi Institute of Technology', dates: '2024 – 2026' },
  { degree: 'Bachelor of Computer Science', place: 'Kannur University' },
];

export const socials = {
  github: 'https://github.com/zoxilsi',
  linkedin: 'https://linkedin.com/in/zoxilsi',
  twitter: 'https://x.com/zoxilsi',
  instagram: 'https://instagram.com/zoxilsi',
  email: 'hey.abhijith@gmail.com',
};

// Each page's title and description, as search results and link previews
// show them. Keep descriptions under about 160 characters.
export const pages = {
  home: {
    path: '/',
    file: 'index.html',
    title: 'zoxilsi · product manager who codes',
    description: 'zoxilsi is a product manager who codes, building learning products at Eduport in Kerala, India. Projects: studio, BananaCV, Linara, malluKey.',
    type: 'ProfilePage',
    summary: 'Who zoxilsi is: bio, portrait, what is happening now, selected projects, experience, and education.',
  },
  work: {
    path: '/work',
    file: 'work.html',
    title: 'Work by zoxilsi · Eduport, studio, BananaCV, Linara',
    description: 'Products and experiments by zoxilsi: learning tools at Eduport, plus studio, BananaCV, Linara, malluKey, Vibe, and MCA Study Materials.',
    type: 'CollectionPage',
    image: { path: '/assets/og-work.png', width: 1200, height: 630, alt: 'Work by zoxilsi: ideas that made it out of my notes, with screenshots of studio and BananaCV.' },
    name: 'Work',
    summary: 'Eduport and every project, with screenshots and links.',
  },
  contact: {
    path: '/contact',
    file: 'contact.html',
    title: 'Contact zoxilsi · email, GitHub, LinkedIn, X, Instagram',
    description: 'Say hello to zoxilsi. Email hey.abhijith@gmail.com, or find @zoxilsi on GitHub, LinkedIn, X, and Instagram.',
    type: 'ContactPage',
    image: { path: '/assets/og-contact.png', width: 1200, height: 630, alt: 'Contact zoxilsi: @zoxilsi on GitHub, LinkedIn, X, and Instagram.' },
    name: 'Contact',
    summary: 'Email address and social profiles.',
  },
  notFound: {
    path: '/404',
    file: '404.html',
    title: 'Page not found · zoxilsi',
    description: 'This page does not exist. Head back to zoxilsi’s homepage.',
    noindex: true,
  },
};

// Projects shown on /work, in order; the first four also appear on the
// homepage. icon is a Jiggicon name registered in icons.js.
export const projects = [
  {
    name: 'studio',
    description: 'Make mesh gradients in your browser and export them.',
    date: '2025',
    url: 'https://studio.zoxilsi.cc/',
    image: '/assets/projects/studio.webp',
    width: 960,
    height: 551,
    icon: 'palette',
  },
  {
    name: 'BananaCV',
    description: 'Honest feedback on your résumé before you apply.',
    date: '2025',
    url: 'https://bananacv.fun/',
    image: '/assets/projects/bananacv.webp',
    width: 960,
    height: 499,
    icon: 'campfire',
  },
  {
    name: 'Linara',
    description: 'An AI terminal. Say what you want in plain English.',
    date: '2025',
    url: 'https://github.com/zoxilsi/Linara-Terminal',
    image: '/assets/projects/linara.webp',
    width: 960,
    height: 499,
    icon: 'laptop',
  },
  {
    name: 'malluKey',
    description: 'Learn to type Malayalam with guided practice.',
    date: '2024',
    url: 'https://mallu-key.vercel.app/',
    image: '/assets/projects/mallukey.webp',
    width: 960,
    height: 499,
    icon: 'key',
  },
  {
    name: 'Vibe',
    description: 'Turn an idea into a working app with AI.',
    date: '2024',
    url: 'https://github.com/zoxilsi/vibe',
    image: '/assets/projects/vibe.webp',
    width: 960,
    height: 544,
    icon: 'rocket',
  },
  {
    name: 'MCA Study Materials',
    description: 'KTU MCA notes and past papers in one place.',
    date: '2024',
    url: 'https://mca-rit.vercel.app/',
    image: '/assets/projects/mca.webp',
    width: 960,
    height: 509,
    icon: 'book',
  },
];
