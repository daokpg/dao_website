/**
 * Small builders for the fields, so each document below reads as a list of what an editor can
 * change. Every field is required unless it says `optional`: Sanity then refuses to publish a
 * document with a hole in it, and the site never builds from one.
 */
import type { ComponentType } from 'react';
import { defineArrayMember, defineField } from 'sanity';

type Opt = { description?: string; optional?: boolean; group?: string; max?: number };

/** Words in braces the site fills in from Settings. Anything else in braces is a typing mistake. */
export const TOKENS = ['arrival', 'menu', 'pairingFour', 'pairingFive', 'noShowFee', 'cake'];
const tokenCheck = (value: unknown) => {
  if (typeof value !== 'string') return true;
  const unknown = [...value.matchAll(/\{(\w*)\}/g)].map((m) => m[1]).filter((t) => !TOKENS.includes(t));
  return unknown.length ? `{${unknown[0]}} is not a known placeholder. The ones that work: ${TOKENS.map((t) => `{${t}}`).join(', ')}.` : true;
};

const rules = (opt: Opt) => (rule: any) => {
  let r = rule.custom(tokenCheck);
  if (!opt.optional) r = r.required();
  if (opt.max) r = r.max(opt.max).warning(`Longer than ${opt.max} characters may not fit the design.`);
  return r;
};

/** One line of text. */
export const line = (name: string, title: string, opt: Opt = {}) =>
  defineField({ name, title, type: 'string', description: opt.description, group: opt.group, validation: rules(opt) });

/** A paragraph. */
export const para = (name: string, title: string, opt: Opt & { rows?: number } = {}) =>
  defineField({ name, title, type: 'text', rows: opt.rows ?? 4, description: opt.description, group: opt.group, validation: rules(opt) });

/** A whole number. */
export const amount = (name: string, title: string, opt: Opt = {}) =>
  defineField({ name, title, type: 'number', description: opt.description, group: opt.group, validation: (rule) => rule.required().integer().min(0) });

/** A time on the clock, as the site shows it. */
export const clock = (name: string, title: string, opt: Opt = {}) =>
  defineField({
    name, title, type: 'string', group: opt.group,
    description: opt.description ?? 'A time like 21:00, or {arrival} to use the arrival time from Settings.',
    validation: (rule) => rule.required().custom((v) => (typeof v === 'string' && (/^([01]\d|2[0-3]):[0-5]\d$/.test(v) || v === '{arrival}') ? true : 'Write the time as 21:00, or {arrival}.')),
  });

/**
 * A photograph. The circle in "Edit hotspot" marks what must stay in view where the frame is
 * narrower or shorter than the photograph.
 */
export const photo = (name: string, title: string, opt: Opt & { decorative?: boolean; extra?: ReturnType<typeof defineField>[] } = {}) =>
  defineField({
    name, title, type: 'image', group: opt.group,
    description: opt.description,
    options: { hotspot: true },
    validation: (rule) => (opt.optional ? rule : rule.required().assetRequired()),
    // a decorative photograph has no description: the words next to it already say the same
    fields: [
      ...(opt.decorative ? [] : [defineField({
        name: 'alt', title: 'Description', type: 'string',
        description: 'One short sentence saying what is in the photograph. Read aloud to people who cannot see it.',
        validation: (rule) => rule.required(),
      })]),
      ...(opt.extra ?? []),
    ],
  });

/** A group of fields shown together, always open: the tabs at the top of a document do the folding. `columns` sets short fields side by side. */
export const group = (name: string, title: string, fields: ReturnType<typeof defineField>[], opt: Opt & { columns?: number } = {}) =>
  defineField({
    name, title, type: 'object', description: opt.description, group: opt.group, options: { collapsible: false, columns: opt.columns }, fields,
    // its name in the path at the top of an item's window
    preview: { prepare: () => ({ title }) },
  });

/** A list an editor can add to, remove from and reorder. */
export const list = (
  name: string, title: string, item: string, fields: ReturnType<typeof defineField>[],
  opt: Opt & { preview?: { title: string; subtitle?: string; media?: string }; prepare?: (v: Record<string, any>) => { title?: string; subtitle?: string; media?: any }; select?: Record<string, string>; icon?: ComponentType; min?: number; max?: number } = {},
) =>
  defineField({
    name, title, type: 'array', description: opt.description, group: opt.group,
    // `icon` stands in the row where an item has no photograph of its own
    of: [defineArrayMember({
      type: 'object', name: item, title: item, fields, icon: opt.icon,
      preview: opt.prepare ? { select: opt.select ?? {}, prepare: opt.prepare } : opt.preview ? { select: opt.preview } : undefined,
    })],
    validation: (rule) => {
      let r = rule.required().min(opt.min ?? 1);
      if (opt.max) r = r.max(opt.max);
      return r;
    },
  });

/** A list of plain lines. */
export const lines = (name: string, title: string, opt: Opt & { min?: number; max?: number; long?: boolean } = {}) =>
  defineField({
    name, title, type: 'array', description: opt.description, group: opt.group,
    of: [opt.long ? defineArrayMember({ type: 'text', rows: 4 }) : defineArrayMember({ type: 'string' })],
    validation: (rule) => {
      let r = rule.required().min(opt.min ?? 1);
      if (opt.max) r = r.max(opt.max);
      return r;
    },
  });

/** What search engines and link previews show for a page. */
export const seo = (group?: string) =>
  defineField({
    name: 'seo', title: 'Search and sharing', type: 'object', group,
    options: { collapsible: false },
    preview: { prepare: () => ({ title: 'Search and sharing' }) },
    fields: [
      line('title', 'Page title', { description: 'Shown in the browser tab and as the blue link in Google.', max: 60 }),
      para('description', 'Description', { description: 'One or two sentences. Shown under the link in Google and when the page is shared.', rows: 3, max: 160 }),
    ],
  });
