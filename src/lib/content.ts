/**
 * The one place pages get content from.
 *
 * What an editor can change lives in Sanity (the Studio in studio/). `npm run cms` copies the
 * published content into src/content/cms.json, with its photographs in public/assets/cms, and it
 * runs before every build and every `npm run dev`. Here that copy is laid over the files in
 * src/content, which keep what an editor never changes (the film, the booking's words, the labels,
 * the addresses of the pages) and a starting value for everything else. docs/cms.md has the whole
 * picture.
 *
 * Sentences may hold {arrival} and the price placeholders ({menu}, {pairingFour}, {pairingFive},
 * {noShowFee}, {cake}): they are filled here from the settings, so the hour and the prices are
 * written once.
 */
import snapshot from '../content/cms.json';
import { site as siteBase } from '../content/site';
import type { PageKey, PageLink, SiteSettings } from '../content/types';
import { home as homeBase } from '../content/home';
import { story as storyBase } from '../content/story';
import { evening as eveningBase } from '../content/evening';
import { reserve as reserveBase } from '../content/reserve';
import { info as infoBase } from '../content/info';
import { fill, money } from './format';

type Json = Record<string, unknown>;
const cms = snapshot as { settings?: Json; home?: Json; story?: Json; evening?: Json; reserve?: Json; faq?: Json };

const isObject = (v: unknown): v is Json => typeof v === 'object' && v !== null && !Array.isArray(v);

/** `over` laid on `base`: objects field by field, lists and values whole. What Sanity does not hold keeps its value from the file. */
function lay<T>(base: T, over: unknown): T {
  if (over === undefined || over === null) return base;
  if (Array.isArray(over)) return (over.length ? over : base) as T;
  if (isObject(over) && isObject(base)) {
    const out: Json = { ...base };
    for (const key of Object.keys(over)) out[key] = lay(base[key], over[key]);
    return out as T;
  }
  return over as T;
}

/** Every sentence in `value` with its placeholders filled. */
function filled<T>(value: T, values: Record<string, string>): T {
  if (typeof value === 'string') return fill(value, values) as T;
  if (Array.isArray(value)) return value.map((v) => filled(v, values)) as T;
  if (isObject(value)) return Object.fromEntries(Object.entries(value).map(([k, v]) => [k, filled(v, values)])) as T;
  return value;
}

// ---- the settings: Sanity's fields over the file's, and the menu's names and photographs onto the list of pages
const { menu, ...settings } = (cms.settings ?? {}) as { menu?: Record<string, Partial<PageLink>> } & Json;
const merged = lay<SiteSettings>(siteBase, settings);
const site: SiteSettings = { ...merged, pages: merged.pages.map((p) => lay(p, menu?.[p.key])) };

const { currency, ...amounts } = site.pricing;
const values = {
  arrival: site.service.arrival,
  ...Object.fromEntries(Object.entries(amounts).map(([k, v]) => [k, money(v, currency)])),
};

// ---- the pages
const info = filled(lay(infoBase, cms.faq), values);
const homeMerged = filled(lay(homeBase, cms.home), values);
// the home page shows the questions marked for it, in the info page's order
const home = { ...homeMerged, faq: { ...homeMerged.faq, items: info.topics.flatMap((t) => t.items).filter((q) => q.onHome) } };
const story = filled(lay(storyBase, cms.story), values);
const evening = filled(lay(eveningBase, cms.evening), values);
const reserve = filled(lay(reserveBase, cms.reserve), values);

export const getSite = async () => site;
export const getHome = async () => home;
export const getStory = async () => story;
export const getEvening = async () => evening;
export const getReserve = async () => reserve;
export const getInfo = async () => info;

/** A page's address from the one list of pages (site.pages, then site.unlisted), so a link never hard-codes it. */
export const pageHref = (key: PageKey) =>
  [...site.pages, ...site.unlisted].find((p) => p.key === key)?.href ?? '/';
