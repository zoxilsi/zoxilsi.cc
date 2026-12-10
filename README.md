# zoxilsi · portfolio 4.0

The personal portfolio of zoxilsi at [zoxilsi.cc](https://www.zoxilsi.cc/): products, experiments, and a portrait. zoxilsi is the only name the site uses, in the pages, the link previews, and the structured data.

The design is one white page and a single, quiet reading column. The homepage asks “Can I code happiness?”, then introduces zoxilsi beside a polaroid portrait, says what is happening now, and goes on to the projects as simple rows, experience, and education. Section labels are handwritten. Colour is kept for small moments: the brand dot, link underlines, and the live dot beside Eduport. /work and /contact follow the same restraint.

## What’s new in 4.0

- **The profile is the homepage.** What used to be /about (portrait, bio, now, experience, education) now opens the site, together with the projects. /about redirects permanently to /, so old links keep working.
- **Sound on by default**, with a header switch.
- **Built for search and AI answer engines**: static HTML for every page, structured data, `robots.txt`, `sitemap.xml`, and `llms.txt`, all generated from one file.
- **Faster**: bundled, minified, hashed scripts, inlined CSS, and only the icon drawings the site uses.

## Icons and sound

Icons are free [Jiggicons](https://jiggicons.com). Each one springs into motion and plays a short spatial sound made in the browser with Web Audio. An icon plays when the pointer enters, or keyboard focus reaches, the link, button, or labelled element around it.

- **Sound is on by default**, as on jiggicons.com. The header switch reads “Sound on” or “Sound off”, and turning it off is remembered across pages and visits. Browsers allow audio only after a click or key press, so on each new page hovering is silent until the visitor’s first click or key press; from then on every hover sounds.
- **Motion follows `prefers-reduced-motion`.** With reduced motion, icons stay still and nothing fades in.
- **Only what is used is shipped.** `icons.js` imports each icon by name. The production build bundles the Jiggicons runtime and exactly those icons into one script, keeping only the outline and solid drawings the site uses (about 18 KB gzipped), and loads it after the page has painted.

To add an icon, pick a name from `node_modules/jiggicons/icons.json`, import it in `icons.js`, add it to `register(...)`, and use it in a page:

```html
<jigg-icon name="rocket" sound size="16"></jigg-icon>
```

Use `variant="solid"` for a filled icon, and `animate="none"` for an icon that should only play when code calls `.play()`. A variant other than outline or solid also needs adding to `VARIANTS` in `scripts/build.mjs`. `npm test` fails if a page or project uses an icon that `icons.js` does not register.

The Jiggicons runtime is MIT licensed. The free icons may be used in personal and commercial projects without credit, but not redistributed as an icon set. That is why they are installed from npm and bundled at build time rather than committed here.

## Search and AI answer engines

Every page is complete as plain HTML, so search engines and AI crawlers (ChatGPT, Claude, Perplexity, Gemini, Copilot) can read and cite all of it without running JavaScript. The checks follow the site section of the [OpenAEO](https://github.com/wespreadjam/openaeo) audit, and `npm test` enforces them.

- **One source of truth.** `content.js` holds the facts about zoxilsi, each page’s title and description, and the projects. `scripts/render.mjs` writes them into the regions of each page marked `<!-- generated:… -->`, and writes `robots.txt`, `sitemap.xml`, and `llms.txt`. `npm run dev` and `npm run build` render first; run `npm run render` after editing `content.js` by hand. `npm test` fails if a page is out of date.
- **Each page’s head** has a unique title and description, a canonical URL, `max-image-preview:large` so search results may show large images, Open Graph and X (Twitter) link previews, and schema.org JSON-LD: the `WebSite`, the `Person` (zoxilsi, the @zoxilsi handle, role, employer, location, education, and the four profiles as `sameAs`), and the page itself (`ProfilePage` for the homepage, a `CollectionPage` listing every project for /work, `ContactPage`, breadcrumbs), with `dateModified` from `site.updated` in `content.js`.
- **Link previews.** Each page has its own 1200 × 630 card in the site’s style, with zoxilsi front and centre: `assets/og.png` (the homepage: the name, the question, and the polaroid), `assets/og-work.png` (two project screenshots), and `assets/og-contact.png` (the @zoxilsi profiles). Each has alt text, and X uses the same image.
- **Tabs and home screens.** `favicon.ico` (16, 32, and 48 px, which Google’s results need), the SVG favicon, `apple-touch-icon.png`, and `site.webmanifest` with 192 and 512 px icons, so a saved shortcut is named and drawn as zoxilsi.
- **Identity.** Links to GitHub, LinkedIn, X, and Instagram carry `rel="me"`, so engines connect the profiles to this site and to one person, and do not confuse zoxilsi with anyone else.
- **`robots.txt`** welcomes everyone, names the main search and AI crawlers explicitly, keeps `/api/` out, and points to the sitemap. Training crawlers (GPTBot, Google-Extended, Applebot-Extended, CCBot) are allowed too, for the widest reach; remove them from `AI_CRAWLERS` in `scripts/render.mjs` to opt out of training while staying citable.
- **`sitemap.xml`** lists the three pages with their last change date (`site.updated`) and their images (portrait and project screenshots). **`llms.txt`** is a plain summary for language models. **`404.html`** is a real page marked `noindex`.
- **The production address** is `site.url` in `content.js` (`https://www.zoxilsi.cc`). Canonical URLs, the sitemap, and structured data all use it; change it there if the site moves.

After deploying, measure how answer engines actually describe zoxilsi with the OpenAEO Claude Code plugin:

```sh
claude plugin marketplace add wespreadjam/openaeo
claude plugin install openaeo@jam
```

Then ask Claude Code to “run an OpenAEO audit for zoxilsi.cc”. It checks the live site and asks the engines the questions people would ask; it needs the site to be deployed.

## Run locally

Requires Node.js 20 or newer.

```sh
npm install
npm run dev
```

Open **http://localhost:3000**. The local server also serves **`/work`** and **`/contact`** directly, redirects the old **`/about`** address to the homepage, and answers unknown paths with the 404 page. Refresh after editing a file. To use another port:

```sh
npm run dev -- --port 3001
```

## Build for your hosting service

```sh
npm run build
```

The build writes a complete static site into **`dist/`**: the four pages (three plus the 404 page), `robots.txt`, `sitemap.xml`, `llms.txt`, and `assets/`. [esbuild](https://esbuild.github.io) bundles and minifies the JavaScript into a small entry script and one icons script, both named by content hash so they can be cached for a year; the minified CSS is inlined into each page, so nothing blocks the first paint. It prints each file’s size. It needs `npm install` to have run first. The pages can be served by a static host with clean HTML URL support. Other hosts need equivalent clean URL configuration for **`/work`** and **`/contact`**, and a permanent redirect from **`/about`** to **`/`**. The shared visitor count also needs the `/api/visitors` backend; uploading only `dist/` does not include a running counter.

On a throttled phone connection (150 ms latency, 1.6 Mbps, 4× slower CPU), the built homepage loads in 9 requests and paints its largest content in under half a second, served locally without compression.

On Vercel, `vercel.json` runs `npm ci`, builds the site, and publishes `dist/`. Its `cleanUrls: true` and `trailingSlash: false` settings serve the separate HTML files at clean paths, and Vercel serves `404.html` for unknown paths. `/about` and `/colophon` redirect permanently to the homepage. Hashed scripts and fonts are cached for a year, other assets for a week. The local development and preview server provides the same paths and redirects their `.html` and trailing-slash aliases. Vercel deploys `api/visitors.js` as a server function alongside the static pages; configure its Redis connection as described below.

Preview the production build locally:

```sh
npm run preview
```

Stop the development server first, or pass `-- --port 3001` to use a different port.

## Make it yours

- `content.js`: who zoxilsi is, each page’s title and description, the production address, and the projects (names, descriptions, screenshots, URLs, icons). Run `npm run render` after editing.
- `index.html`: the question, bio with a polaroid portrait, what’s happening now, project rows, experience, and education.
- `work.html`: Eduport, then every project with its screenshot.
- `contact.html`: email with a copy button, and social profiles.
- `404.html`: the page for unknown addresses.
- `icons.js`: the Jiggicons the site uses, and the sound on/off setting.
- `styles.css`: the palette (variables at the top), layout, type, and motion.
- `app.js`: the sound switch, reveal on scroll, email copy, and local time.
- `visitor-counter.js`: fetches and displays the shared visitor total in the footer.
- `api/visitors.js`: same-origin Vercel endpoint for the persistent shared counter.
- `scripts/render.mjs`: writes the generated parts of each page, `robots.txt`, `sitemap.xml`, and `llms.txt` from `content.js`.
- `scripts/build.mjs`: bundles, minifies, and writes the static site into `dist/`.
- `scripts/serve.mjs`: serves clean local page routes, the Jiggicons runtime, the 404 page, and the local visitor backend.
- `scripts/visitor-redis-store.mjs`: atomically records and deduplicates visitors in Redis.
- `scripts/visitor-store.mjs`: persists visitor counts in a private JSON file for the local Node server.
- `assets/`: locally stored images and fonts, including font licence notices, the link previews (`og.png`, `og-work.png`, `og-contact.png`), and the tab and home-screen icons (`favicon.svg`, `apple-touch-icon.png`, `icon-192.png`, `icon-512.png`). `favicon.ico` sits at the root, where browsers and crawlers look for it.

Type is Inter for reading, IBM Plex Mono for times, dates, and counts, and Caveat for the handwritten labels. All three are served locally and subset to Latin. Type uses relative units, so browser text-size preferences are respected. The layout accounts for phone safe areas.

Fonts, images, and icons are served locally. The visitor counter sends one request to this site's own backend on each page load. The browser does not load a third-party tracking script or contact Redis directly; production storage requests happen on the server.

## Visitor counter

The footer shows **Total visitors**. By default, the counter counts a browser once, so refreshing and reopening the page in that browser do not keep increasing the unique total. It is an estimate of visitors by browser, rather than an exact count of people across all their devices.

The server sets a first-party, anonymous `HttpOnly` cookie valid for one year. Only a SHA-256 hash of that random identifier is stored, alongside the counts; the counter does not store or forward IP addresses. The cookie covers every page, so page navigation does not add another unique visitor. Clearing cookies, using a different browser, or waiting until the cookie expires can count as a new visitor.

### On Vercel

Connect an owned Upstash Redis database to the existing `portfolio-v3` Vercel project, selecting the Free plan if available. The integration should add a complete server-side pair of **`UPSTASH_REDIS_REST_URL`** and **`UPSTASH_REDIS_REST_TOKEN`**, or **`KV_REST_API_URL`** and **`KV_REST_API_TOKEN`**. Use the normal read/write token; the endpoint needs atomic Lua commands. Never expose these values in HTML, browser JavaScript, or Git.

`api/visitors.js` and its Redis helper use Node's built-in APIs and need no package installation. Both unique visitors and total visits are retained, and the selected mode controls which one is displayed. Recording uses a single atomic Redis script, so concurrent serverless instances cannot lose increments or double-count the same identifier. No temporary filesystem or in-memory storage is used in production.

The optional `KEY_PREFIX` defaults to `zoxilsi:portfolio:visitors`. Keep that namespace unchanged across deployments to retain the existing count. The keys are `{zoxilsi:portfolio:visitors}:unique` and `{zoxilsi:portfolio:visitors}:visits`. `.env.example` lists the server-side settings without credentials. Production environment changes require a new deployment to take effect. Until a valid database connection is configured, the API returns an explicit 503 and the footer shows the count as unavailable; it does not invent a number.

### With the included Node server

Both `npm run dev` and `npm run preview` include the backend. Counts survive server restarts in **`.data/visitors.json`**. This private directory is ignored by Git, blocked from HTTP access, and excluded from `dist/`. If the service is unavailable, the page shows `—`, with an explanatory tooltip and screen-reader status.

For deployment, run the included server on a Node host with a persistent disk:

```sh
npm run build
HOST=0.0.0.0 VISITOR_DATA_FILE=/path/to/persistent-disk/visitors.json npm run preview
```

`PORT` is supported for hosts that assign a port. Use one running Node process against that file; multiple replicas or a serverless host require shared database storage behind the same API. Keep the data file on storage that survives redeploys. A static-only host needs a backend route connected to a database; there is no pretend browser-only fallback.

To count every page visit, including refreshes, instead of unique browsers:

```sh
VISITOR_COUNT_MODE=visits npm run dev
```

The label changes to **Total visits**. Switching modes preserves the recorded data. `GET /api/visitors` reads the total; `POST /api/visitors` records the visit. Neither endpoint exposes visitor identifiers or stored hashes.

Run the local persistence, Redis REST contract, and API checks with `npm test`. Redis contract tests use injected mock responses; they do not provision a database or substitute for checking the live production connection.

## Asset credits

Portrait and project screenshots were retrieved from the existing zoxilsi portfolio and compressed to WebP; `assets/avatar.webp` is a crop of the portrait, and `assets/portrait-480.webp` a smaller copy for the homepage. The link previews, app icons, and `favicon.ico` were rendered from the site’s own type, icons, portrait, and mark. Inter, IBM Plex Mono, and Caveat are distributed under the SIL Open Font License; their notices are in `assets/fonts/`. Icons are [Jiggicons](https://jiggicons.com) free icons, used under the Jiggicons terms; the runtime's MIT licence ships with the build in `dist/vendor/jiggicons/LICENSE.md`.
