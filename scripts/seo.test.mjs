// Search and answer-engine readiness, checked on the source files. The site
// checks follow the OpenAEO audit (github.com/wespreadjam/openaeo): crawlers
// allowed in robots.txt, content readable without JavaScript, structured data,
// canonicals, no stray noindex, llms.txt, and a sitemap.
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFile, stat } from 'node:fs/promises';
import { pages, person, projects, site, socials } from '../content.js';
import { stale } from './render.mjs';

const root = new URL('../', import.meta.url);
const read = file => readFile(new URL(file, root), 'utf8');
const indexable = Object.entries(pages).filter(([, page]) => !page.noindex);
const attr = (html, pattern) => html.match(pattern)?.[1];
const jsonLd = html => [...html.matchAll(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/g)].map(match => JSON.parse(match[1]));

test('generated parts of the site match content.js', async () => {
  assert.deepEqual(await stale(), [], 'run npm run render');
});

test('every indexable page has a title, description, canonical, and link preview', async () => {
  const titles = new Set();
  const descriptions = new Set();
  for (const [, page] of indexable) {
    const html = await read(page.file);
    const url = new URL(page.path, site.url).href;
    assert.match(html, /<html lang="en">/, `${page.file}: language`);
    assert.equal(html.match(/<title>/g)?.length, 1, `${page.file}: one <title>`);
    assert.equal(html.match(/<h1[\s>]/g)?.length, 1, `${page.file}: one <h1>`);
    const description = attr(html, /<meta name="description" content="([^"]+)"/);
    assert.ok(description && description.length <= 165, `${page.file}: description of at most 165 characters`);
    assert.equal(attr(html, /<link rel="canonical" href="([^"]+)"/), url, `${page.file}: canonical`);
    assert.equal(attr(html, /<meta property="og:url" content="([^"]+)"/), url, `${page.file}: og:url`);
    assert.match(attr(html, /<meta property="og:image" content="([^"]+)"/) ?? '', /^https:\/\//, `${page.file}: absolute og:image`);
    assert.doesNotMatch(html, /noindex/, `${page.file} must stay indexable`);
    titles.add(page.title);
    descriptions.add(page.description);
  }
  assert.equal(titles.size, indexable.length, 'titles are unique');
  assert.equal(descriptions.size, indexable.length, 'descriptions are unique');
});

test('zoxilsi is the name everywhere, and each page has its own link preview', async () => {
  const previews = new Set();
  for (const [, page] of indexable) {
    const html = await read(page.file);
    assert.match(page.title, /zoxilsi/, `${page.file}: title names zoxilsi`);
    assert.equal(attr(html, /<meta name="author" content="([^"]+)"/), person.name, `${page.file}: author`);
    const image = attr(html, /<meta property="og:image" content="([^"]+)"/);
    assert.equal(attr(html, /<meta name="twitter:image" content="([^"]+)"/), image, `${page.file}: X uses the same preview`);
    assert.ok(attr(html, /<meta property="og:image:alt" content="([^"]+)"/), `${page.file}: preview alt text`);
    previews.add(image);
  }
  assert.equal(person.name, site.name, 'the person and the site share one name');
  assert.equal(previews.size, indexable.length, 'every page has its own preview');
});

test('home screen and tab icons: manifest, favicon.ico, and their files exist', async () => {
  const manifest = JSON.parse(await read('site.webmanifest'));
  assert.equal(manifest.name, site.name);
  for (const icon of manifest.icons) await assert.doesNotReject(stat(new URL(`.${icon.src}`, root)), `manifest icon ${icon.src} exists`);
  await assert.doesNotReject(stat(new URL('favicon.ico', root)));
  for (const page of Object.values(pages)) {
    const html = await read(page.file);
    assert.match(html, /<link rel="manifest" href="\/site\.webmanifest" \/>/, `${page.file}: manifest`);
    assert.match(html, /<link rel="icon" href="\/favicon\.ico"/, `${page.file}: favicon.ico`);
  }
});

test('the 404 page is not indexed and claims no canonical URL', async () => {
  const html = await read(pages.notFound.file);
  assert.match(html, /<meta name="robots" content="noindex" \/>/);
  assert.doesNotMatch(html, /rel="canonical"/);
});

test('structured data describes zoxilsi as one person on every page', async () => {
  for (const [key, page] of indexable) {
    const [data] = jsonLd(await read(page.file));
    assert.ok(data, `${page.file}: JSON-LD`);
    assert.equal(data['@context'], 'https://schema.org');
    const nodes = data['@graph'];
    const human = nodes.find(node => node['@type'] === 'Person');
    assert.equal(human?.name, person.name);
    assert.equal(human?.alternateName, person.handle);
    assert.equal(human?.['@id'], `${site.url}/#person`);
    for (const profile of [socials.github, socials.linkedin, socials.twitter, socials.instagram]) assert.ok(human.sameAs.includes(profile), `${page.file}: sameAs ${profile}`);
    assert.ok(nodes.some(node => node['@type'] === 'WebSite'), `${page.file}: WebSite`);
    assert.ok(nodes.some(node => node['@type'] === page.type), `${page.file}: ${page.type}`);
    if (key === 'work') {
      const list = nodes.find(node => node['@type'] === 'CollectionPage').mainEntity;
      assert.deepEqual(list.itemListElement.map(entry => entry.item.name), projects.map(project => project.name));
    }
  }
});

test('content reads without JavaScript: every project is in the HTML', async () => {
  const home = await read('index.html');
  for (const project of projects.slice(0, 4)) assert.ok(home.includes(`href="${project.url}"`) && home.includes(project.description), `index.html: ${project.name}`);
  const work = await read('work.html');
  for (const project of projects) assert.ok(work.includes(`href="${project.url}"`) && work.includes(project.description) && work.includes(`src="${project.image}"`), `work.html: ${project.name}`);
});

test('robots.txt lets search and AI answer engines in and points to the sitemap', async () => {
  const robots = await read('robots.txt');
  assert.doesNotMatch(robots, /^Disallow:\s*\/\s*$/m, 'nothing disallows the whole site');
  for (const agent of ['GPTBot', 'OAI-SearchBot', 'ChatGPT-User', 'ClaudeBot', 'Claude-SearchBot', 'PerplexityBot', 'Google-Extended', 'Googlebot', 'Bingbot']) {
    assert.match(robots, new RegExp(`^User-agent: ${agent}$`, 'm'), `${agent} is named`);
  }
  assert.match(robots, new RegExp(`^Sitemap: ${site.url}/sitemap\\.xml$`, 'm'));
});

test('sitemap.xml lists every indexable page and its images, which exist', async () => {
  const sitemap = await read('sitemap.xml');
  for (const [, page] of indexable) assert.ok(sitemap.includes(`<loc>${new URL(page.path, site.url).href}</loc>\n    <lastmod>${site.updated}</lastmod>`), `sitemap: ${page.path} with lastmod`);
  assert.doesNotMatch(sitemap, /404/);
  for (const [, image] of sitemap.matchAll(/<image:loc>([^<]+)<\/image:loc>/g)) {
    await assert.doesNotReject(stat(new URL(`.${new URL(image).pathname}`, root)), `sitemap image ${image} exists`);
  }
});

test('llms.txt names the person, every project, and every profile', async () => {
  const llms = await read('llms.txt');
  assert.match(llms, new RegExp(`^# ${site.name}$`, 'm'));
  assert.ok(llms.includes(person.name));
  for (const project of projects) assert.ok(llms.includes(`[${project.name}](${project.url})`), `llms.txt: ${project.name}`);
  for (const profile of [socials.github, socials.linkedin, socials.twitter, socials.instagram, socials.email]) assert.ok(llms.includes(profile));
});

test('images have alt text and dimensions, and every local file exists', async () => {
  for (const page of Object.values(pages)) {
    const html = await read(page.file);
    for (const [tag] of html.matchAll(/<img\b[^>]*>/g)) {
      assert.match(tag, /\balt="/, `${page.file}: ${tag.slice(0, 60)} has alt`);
      assert.match(tag, /\bwidth="\d+"/, `${page.file}: ${tag.slice(0, 60)} has width`);
      assert.match(tag, /\bheight="\d+"/, `${page.file}: ${tag.slice(0, 60)} has height`);
    }
    const local = [...html.matchAll(/(?:src|href|content)="(\/assets\/[^"?]+)/g), ...html.matchAll(/(\/assets\/[^\s",?]+) \d+w/g), ...html.matchAll(new RegExp(`="${site.url.replaceAll('.', '\\.')}(/assets/[^"?]+)`, 'g'))].map(match => match[1]);
    for (const file of new Set(local)) await assert.doesNotReject(stat(new URL(`.${file}`, root)), `${page.file}: ${file} exists`);
  }
});

test('profile links say they are the same person (rel="me")', async () => {
  for (const file of ['index.html', 'contact.html']) {
    const html = await read(file);
    for (const profile of [socials.github, socials.linkedin, socials.twitter, socials.instagram]) {
      assert.match(html, new RegExp(`href="${profile.replaceAll('.', '\\.')}"[^>]*rel="me `), `${file}: rel="me" on ${profile}`);
    }
  }
});
