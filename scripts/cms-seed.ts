/**
 * Fills the Sanity project from the files in src/content: uploads their photographs and writes
 * the six documents, published. It was run once, when the CMS was set up, with the site's content
 * as it was live. Running it again REPLACES what the editors have written since with the files'
 * content, so it asks for `--replace` once the documents exist.
 *
 *   npx tsx --env-file=studio/.env scripts/cms-seed.ts [--replace]
 *
 * Needs SANITY_WRITE_TOKEN (a token of the project with write access).
 */
import { readFile } from 'node:fs/promises';
import path from 'node:path';
import { site } from '../src/content/site';
import { home } from '../src/content/home';
import { story } from '../src/content/story';
import { evening } from '../src/content/evening';
import { reserve } from '../src/content/reserve';
import { info } from '../src/content/info';
import type { Image } from '../src/content/types';

const PROJECT = 'ni545mbc';
const DATASET = 'production';
const API = `https://${PROJECT}.api.sanity.io/v2025-02-19`;
const token = process.env.SANITY_WRITE_TOKEN;
if (!token) throw new Error('SANITY_WRITE_TOKEN is not set (studio/.env).');
const auth = { Authorization: `Bearer ${token}` };

const existing = await (await fetch(`${API}/data/query/${DATASET}?query=${encodeURIComponent('count(*[_id in ["settings","home","story","evening","reserve","faq"]])')}`, { headers: auth })).json();
if (existing.result > 0 && !process.argv.includes('--replace')) {
  throw new Error('The documents already exist. Running the seed replaces what the editors wrote with the content of src/content. If that is what you want, add --replace.');
}

// ---- photographs: each file once
const uploaded = new Map<string, string>();
async function upload(src: string) {
  if (!uploaded.has(src)) {
    const bytes = await readFile(path.join('public', src));
    const res = await fetch(`${API}/assets/images/${DATASET}?filename=${encodeURIComponent(path.basename(src))}`, {
      method: 'POST', headers: { ...auth, 'Content-Type': 'image/jpeg' }, body: bytes,
    });
    if (!res.ok) throw new Error(`Upload of ${src} failed: ${res.status} ${await res.text()}`);
    uploaded.set(src, (await res.json()).document._id);
  }
  return uploaded.get(src)!;
}

let n = 0;
const key = () => `k${(n++).toString(36).padStart(4, '0')}`;
const isImage = (v: unknown): v is Image => typeof v === 'object' && v !== null && 'src' in v && 'alt' in v;

/** A site Image as a Sanity image: the crop position becomes the hotspot's centre. */
async function image(i: Image, extra: Record<string, unknown> = {}) {
  const [x, y] = (i.position ?? '50% 50%').split(' ').map((p) => parseFloat(p) / 100);
  return {
    _type: 'image',
    asset: { _type: 'reference', _ref: await upload(i.src) },
    hotspot: { _type: 'sanity.imageHotspot', x, y, width: 0.3, height: 0.3 },
    ...(i.alt ? { alt: i.alt } : {}),
    ...extra,
  };
}

/** Any content value as Sanity stores it: photographs uploaded, list items keyed. */
async function value(v: unknown): Promise<unknown> {
  if (isImage(v)) return image(v);
  if (Array.isArray(v)) {
    const out = [];
    for (const item of v) {
      const converted = await value(item);
      out.push(typeof converted === 'object' && converted !== null ? { _key: key(), ...(converted as object) } : converted);
    }
    return out;
  }
  if (typeof v === 'object' && v !== null) {
    const out: Record<string, unknown> = {};
    for (const [k, child] of Object.entries(v)) if (child !== undefined) out[k] = await value(child);
    return out;
  }
  return v;
}

/** Only the fields the Studio has (`spec`): true takes the value whole, an object goes deeper, [spec] is for each item of a list. */
type Spec = true | { [key: string]: Spec } | [Spec];
async function pick(source: any, spec: Spec): Promise<any> {
  if (spec === true) return value(source);
  if (Array.isArray(spec)) {
    const out = [];
    for (const item of source) out.push({ _key: key(), ...(await pick(item, spec[0])) });
    return out;
  }
  const out: Record<string, unknown> = {};
  for (const [k, child] of Object.entries(spec)) if (source[k] !== undefined) out[k] = await pick(source[k], child);
  return out;
}

const page = (k: string) => site.pages.find((p) => p.key === k)!;
const menuEntry = async (k: string) => ({ label: page(k).label, image: await image(page(k).image) });

const documents = [
  {
    _id: 'settings', _type: 'settings',
    ...(await pick(site, {
      service: { arrival: true, days: true },
      pricing: { menu: true, pairingFour: true, pairingFive: true, cake: true },
      contact: { email: true, phone: true, area: true, address: true },
      place: true, tagline: true, copyright: true,
      notFound: true,
    })),
    menu: { home: await menuEntry('home'), story: await menuEntry('story'), evening: await menuEntry('evening'), reserve: await menuEntry('reserve') },
  },
  {
    _id: 'home', _type: 'home',
    ...(await pick(home, {
      seo: true,
      hero: { lines: true, corner: true },
      intro: true,
      duo: true,
      evening: true,
      sharedTable: true,
      price: true,
      nir: { name: true, image: true, text: true, cta: { label: true } },
      faq: { heading: true, more: { label: true } },
    })),
    journey: {
      moments: await Promise.all(home.journey.moments.map(async (m) => ({
        _key: key(), time: m.time, label: m.label, text: m.text,
        image: await image(m.image),
        ribbon: await Promise.all(m.ribbon.map(async ({ tall, ...photo }) => ({ _key: key(), image: await image(photo, { tall: Boolean(tall) }) }))),
      }))),
    },
  },
  {
    _id: 'story', _type: 'story',
    ...(await pick(story, {
      seo: true, hero: true, family: true, route: true, morning: true, press: true, room: true,
      toEvening: { image: true, text: true, cta: { label: true } },
    })),
  },
  {
    _id: 'evening', _type: 'evening',
    ...(await pick(evening, {
      seo: true,
      hero: { line: true, corner: true },
      rail: { light: true },
      arrival: true, nir: true, menu: true, wine: true, music: true,
      lastGlass: { time: true, name: true, statement: true },
    })),
  },
  { _id: 'reserve', _type: 'reserve', ...(await pick(reserve, { seo: true, intro: true })) },
  {
    _id: 'faq', _type: 'faq',
    ...(await pick(info, { seo: true, title: true, close: { heading: true, text: true } })),
    // a question's id (its anchor on the page) is kept as its key
    topics: info.topics.map((t) => ({
      _key: t.id, title: t.title,
      items: t.items.map((q) => ({ _key: q.id, question: q.question, answer: q.answer, onHome: Boolean(q.onHome) })),
    })),
  },
];

const res = await fetch(`${API}/data/mutate/${DATASET}`, {
  method: 'POST', headers: { ...auth, 'Content-Type': 'application/json' },
  body: JSON.stringify({ mutations: documents.map((createOrReplace) => ({ createOrReplace })) }),
});
if (!res.ok) throw new Error(`Writing the documents failed: ${res.status} ${await res.text()}`);
console.log(`Seeded ${documents.length} documents and ${uploaded.size} photographs into ${PROJECT}/${DATASET}.`);
