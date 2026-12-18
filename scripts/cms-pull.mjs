/**
 * Copies the published content out of Sanity, so the site builds from files and needs nothing from
 * Sanity while it is being visited:
 *   - src/content/cms.json: the six documents (settings, home, story, evening, reserve, faq) in the
 *     shapes of src/content, their photographs already turned into this site's `Image`;
 *   - public/assets/cms/: each photograph as a JPEG and its WebP copies, fetched from Sanity's
 *     image service at the widths scripts/photo-variants.mjs uses for the local ones;
 *   - src/lib/cms-photos.json: which copies exist, for ui/Picture.astro.
 * Runs before every build and every `npm run dev` (package.json); none of what it writes is
 * committed. The dataset is public, so no key is needed.
 *
 * It stops the build, and so leaves the site as it was, when Sanity cannot be reached, a document
 * is missing, or a sentence holds a placeholder the site does not know. On your own machine, when
 * Sanity cannot be reached and an earlier copy exists, it keeps that copy and says so.
 */
import { mkdir, readdir, readFile, rm, stat, writeFile } from 'node:fs/promises';
import path from 'node:path';

const PROJECT = 'ni545mbc';
const DATASET = 'production';
const API = `https://${PROJECT}.api.sanity.io/v2025-02-19/data/query/${DATASET}`;
const DOCS = ['settings', 'home', 'story', 'evening', 'reserve', 'faq'];
/** Placeholders a sentence may hold; lib/content.ts fills them from the settings. Keep in step with studio/schema/fields.ts. */
const TOKENS = ['arrival', 'menu', 'pairingFour', 'pairingFive', 'noShowFee', 'cake'];

const CONTENT = 'src/content/cms.json';
const MANIFEST = 'src/lib/cms-photos.json';
const PHOTOS = 'public/assets/cms';
const WIDTHS = [800, 1600]; // as scripts/photo-variants.mjs
const MAX_WIDTH = 2400; // a photograph straight from a camera is served no wider than this
const KEEP_FULL = 0.85; // a copy at the photograph's own width must weigh under 85% of it

const inCi = Boolean(process.env.CI || process.env.WORKERS_CI);
const exists = (file) => stat(file).then((s) => s.size > 0, () => false);
const fail = (message) => { console.error(`\n[cms] ${message}\n`); process.exit(1); };

// ---- fetch
const query = `{"docs": *[_id in $ids], "assets": *[_type == "sanity.imageAsset"]{_id, url, originalFilename, extension, size, "width": metadata.dimensions.width, "height": metadata.dimensions.height}}`;
let data;
try {
  const res = await fetch(`${API}?query=${encodeURIComponent(query)}&$ids=${encodeURIComponent(JSON.stringify(DOCS))}&perspective=published`);
  if (!res.ok) throw new Error(`Sanity answered ${res.status}: ${(await res.text()).slice(0, 200)}`);
  data = (await res.json()).result;
} catch (error) {
  if (!inCi && (await exists(CONTENT)) && (await readFile(CONTENT, 'utf8')).trim() !== '{}') {
    console.warn(`[cms] Sanity could not be reached (${error.message}). Keeping the copy from the last run.`);
    process.exit(0);
  }
  fail(`Sanity could not be reached: ${error.message}`);
}

const docs = Object.fromEntries(data.docs.map((d) => [d._id, d]));
const missing = DOCS.filter((id) => !docs[id]);
if (missing.length) fail(`Not published in Sanity yet: ${missing.join(', ')}. Publish ${missing.length > 1 ? 'them' : 'it'} in the Studio, or run the seed (docs/cms.md).`);
const assets = Object.fromEntries(data.assets.map((a) => [a._id, a]));

// ---- photographs: a Sanity image becomes this site's Image, and is noted for download
const used = new Map(); // src -> asset
const slug = (name) => name.toLowerCase().replace(/\.[a-z0-9]+$/, '').replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '').slice(0, 40) || 'photo';
function image(node, where) {
  const asset = assets[node.asset._ref];
  if (!asset) fail(`${where}: its photograph is missing from Sanity. Choose it again in the Studio.`);
  const { asset: _a, hotspot, crop, alt, _type, ...rest } = node;
  // a crop set in the Studio ("Edit hotspot and crop") is cut out of the photograph here, in pixels
  const c = { left: crop?.left ?? 0, top: crop?.top ?? 0, right: crop?.right ?? 0, bottom: crop?.bottom ?? 0 };
  const cropped = c.left + c.top + c.right + c.bottom > 0.001;
  const rect = cropped && [Math.round(c.left * asset.width), Math.round(c.top * asset.height), Math.round((1 - c.left - c.right) * asset.width), Math.round((1 - c.top - c.bottom) * asset.height)];
  // the file's name carries the photograph's id and its crop, so a changed one gets a new address
  const src = `/assets/cms/${slug(asset.originalFilename ?? 'photo')}-${asset._id.split('-')[1].slice(0, 8)}${rect ? `-${rect.join('-')}` : ''}.jpg`;
  used.set(src, { ...asset, rect, width: rect ? rect[2] : asset.width });
  // the hotspot's centre is what must stay in view: the site's object-position, measured inside the crop
  const within = (at, from, to) => Math.round(Math.min(1, Math.max(0, (at - from) / (1 - from - to))) * 100);
  return {
    src,
    alt: alt ?? '',
    ...(hotspot ? { position: `${within(hotspot.x, c.left, c.right)}% ${within(hotspot.y, c.top, c.bottom)}%` } : {}),
    ...rest,
  };
}

const problems = [];
function shape(node, where) {
  if (Array.isArray(node)) return node.map((item, i) => shape(item, `${where}[${i + 1}]`));
  if (node && typeof node === 'object') {
    if (node.asset?._ref) return image(node, where);
    const out = {};
    for (const [key, value] of Object.entries(node)) {
      if (key.startsWith('_') || value === null) continue;
      // a course with no glass is saved as 0 in the Studio; the site wants the field absent
      if (key === 'glass' && value === 0) continue;
      out[key] = shape(value, `${where}.${key}`);
    }
    return out;
  }
  if (typeof node === 'string') {
    for (const [, token] of node.matchAll(/\{(\w*)\}/g)) {
      if (!TOKENS.includes(token)) problems.push(`${where}: {${token}} is not a placeholder the site knows (${TOKENS.map((t) => `{${t}}`).join(', ')}).`);
    }
  }
  return node;
}

// a question's and a topic's id (its anchor on the page) is its key in Sanity
const anchor = (key) => (/^[a-z]/.test(key) ? key : `q-${key}`);
const faq = docs.faq;
for (const topic of faq.topics ?? []) {
  topic.id = anchor(topic._key);
  for (const item of topic.items ?? []) item.id = anchor(item._key);
}
// the spine's photographs: Sanity wraps each in a list item
for (const moment of docs.home.journey?.moments ?? []) moment.ribbon = (moment.ribbon ?? []).map((r) => r.image).filter(Boolean);

const content = Object.fromEntries(DOCS.map((id) => [id, shape(docs[id], id)]));
if (problems.length) fail(`Fix in the Studio, then publish again:\n  ${problems.join('\n  ')}`);

// ---- download the photographs and their copies
await mkdir(PHOTOS, { recursive: true });
async function download(url, file) {
  if (await exists(file)) return (await stat(file)).size;
  const res = await fetch(url);
  if (!res.ok) fail(`A photograph did not download (${res.status}): ${url}`);
  const bytes = Buffer.from(await res.arrayBuffer());
  await writeFile(file, bytes);
  return bytes.length;
}
const manifest = {};
const keep = new Set();
async function photo([src, asset]) {
  const file = path.join('public', src);
  const width = Math.min(asset.width, MAX_WIDTH);
  const from = `${asset.url}?${asset.rect ? `rect=${asset.rect.join(',')}&` : ''}`;
  const untouched = !asset.rect && /^jpe?g$/i.test(asset.extension) && asset.width <= MAX_WIDTH;
  const size = await download(untouched ? asset.url : `${from}fm=jpg&q=88&w=${width}&fit=max`, file);
  keep.add(path.basename(file));
  // one within 10% of the small width gets a copy at its own width only; never upscaled
  const wanted = width <= WIDTHS[0] * 1.1 ? [width] : [WIDTHS[0], Math.min(WIDTHS[1], width)];
  const webp = [];
  for (const w of wanted) {
    const copy = file.replace(/\.jpg$/, `-${w}.webp`);
    const weight = await download(`${from}fm=webp&q=85&w=${w}&fit=max`, copy);
    if (w === width && weight >= size * KEEP_FULL) { await rm(copy); continue; } // the JPEG serves that width
    webp.push(w);
    keep.add(path.basename(copy));
  }
  manifest[src] = { width, webp };
}
const queue = [...used];
await Promise.all(Array.from({ length: 6 }, async () => { while (queue.length) await photo(queue.shift()); }));
// photographs no longer used anywhere
for (const name of await readdir(PHOTOS)) if (!keep.has(name)) await rm(path.join(PHOTOS, name));

await writeFile(CONTENT, `${JSON.stringify(content, null, 2)}\n`);
await writeFile(MANIFEST, `${JSON.stringify(Object.fromEntries(Object.entries(manifest).sort()), null, 2)}\n`);
console.log(`[cms] ${DOCS.length} documents and ${used.size} photographs from Sanity (${PROJECT}/${DATASET})`);
