import { CogIcon } from '@sanity/icons/Cog';
import { defineArrayMember, defineField, defineType } from 'sanity';
import { amount, group, line, para, photo, seo } from './fields';

const page = (name: string, title: string) =>
  group(name, title, [
    line('label', 'Name', { description: 'As the menu, the footer and the page change show it.', max: 14 }),
    photo('image', 'Photograph in the menu', { decorative: true }),
  ]);

/** What every page shares: how to reach Dao, the evening's hour and prices, and the menu. */
export const settings = defineType({
  name: 'settings',
  title: 'Settings',
  type: 'document',
  icon: CogIcon,
  groups: [
    { name: 'evening', title: 'Hour and prices', default: true },
    { name: 'contact', title: 'Contact' },
    { name: 'menu', title: 'Menu' },
    { name: 'other', title: 'Other' },
  ],
  fields: [
    group('service', 'The evening', [
      defineField({
        name: 'arrival', title: 'Arrival time', type: 'string',
        description: 'When everyone arrives, like 20:30. Every place that shows the hour as numbers follows this. Sentences that spell it out ("half past eight") do not: after a change, also read Home › The evening in four facts, Evening › Arrival and Evening › Search and sharing. The other times of the Evening page (Nir comes out, the menu, the light) are set on that page.',
        validation: (rule) => rule.required().regex(/^([01]\d|2[0-3]):[0-5]\d$/, { name: 'a time like 20:30' }),
      }),
      defineField({
        name: 'days', title: 'Nights open', type: 'array',
        description: 'Told to search engines. The nights guests can book come from the reservations sheet.',
        of: [defineArrayMember({ type: 'string' })],
        options: { list: ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday'], layout: 'grid' },
        validation: (rule) => rule.required().min(1),
      }),
    ], { group: 'evening', open: true }),
    group('pricing', 'Prices, in Thai baht', [
      amount('menu', 'The menu, per guest'),
      amount('pairingFour', 'Wine pairing, four glasses'),
      amount('pairingFive', 'Wine pairing, five glasses'),
      amount('cake', 'Birthday cake'),
    ], { group: 'evening', open: true, description: 'Written once here. The pages and the questions show them wherever a price appears. The no-show fee is set with the booking system, not here.' }),
    group('contact', 'Contact details', [
      defineField({ name: 'email', title: 'Email', type: 'string', validation: (rule) => rule.required().email() }),
      line('phone', 'Phone', { description: 'With the country code, as a guest should read it: +66 61 062 3734.' }),
      line('area', 'Area', { description: 'Shown in the footer: Thong Sala, Koh Phangan.' }),
      line('address', 'Address', { description: 'One line.' }),
    ], { group: 'contact', open: true }),
    group('menu', 'The pages in the menu', [
      page('home', 'Home'),
      page('story', 'Story'),
      page('evening', 'Evening'),
      page('reserve', 'Reserve'),
    ], { group: 'menu', open: true, description: 'The name of each page and the photograph the open menu shows for it.' }),
    line('place', 'Place, beside the logo', { group: 'other', max: 20 }),
    line('tagline', 'Line under the logo while the site loads', { group: 'other', max: 40 }),
    line('copyright', 'Copyright line in the footer', { group: 'other' }),
    group('notFound', 'The "page not found" page', [
      seo(),
      line('heading', 'Heading'),
      para('text', 'Text', { rows: 2 }),
    ], { group: 'other' }),
  ],
  preview: { prepare: () => ({ title: 'Settings' }) },
});
