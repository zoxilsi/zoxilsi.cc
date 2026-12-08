import test from 'node:test';
import assert from 'node:assert/strict';
import { readFile, stat } from 'node:fs/promises';
import { projects } from '../content.js';

const root = new URL('../', import.meta.url);
const read = file => readFile(new URL(file, root), 'utf8');
const pages = ['index.html', 'work.html', 'contact.html', '404.html'];

async function registeredIcons() {
  const source = await read('icons.js');
  return new Set([...source.matchAll(/\/vendor\/jiggicons\/icons\/([a-z0-9-]+)\.js/g)].map(match => match[1]));
}

test('every icon the site draws is registered in icons.js', async () => {
  const registered = await registeredIcons();
  const used = new Map();
  for (const page of pages) {
    for (const match of (await read(page)).matchAll(/<jigg-icon\b[^>]*\bname="([^"]+)"/g)) used.set(match[1], page);
  }
  for (const project of projects) used.set(project.icon, `content.js (${project.name})`);
  for (const [name, where] of used) assert.ok(registered.has(name), `"${name}" is used in ${where} but not imported in icons.js`);
});

test('every registered icon exists in the installed jiggicons package', async () => {
  for (const name of await registeredIcons()) {
    await assert.doesNotReject(stat(new URL(`node_modules/jiggicons/icons/${name}.js`, root)), `jiggicons has no free icon named "${name}"`);
  }
});

test('every project has an image with dimensions', () => {
  for (const project of projects) {
    assert.ok(project.image && project.width > 0 && project.height > 0, `${project.name} needs an image with dimensions`);
  }
});
