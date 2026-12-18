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
    { name: 'menu', title: 'Navigation' },
    { name: 'other', title: 'Small lines' },
    { name: 'notFound', title: 'Page not found' },
  ],
  fields: [
    group('service', 'The evening', [
      defineField({
        name: 'arrival', title: 'Arrival time', type: 'string',
        description: 'Every place that shows the hour as numbers follows this. Where it is written in words ("half past eight") it does not: change those by hand in Home › The evening, Evening › Arrival and Evening › Search.',
        validation: (rule) => rule.required().regex(/^([01]\d|2[0-3]):[0-5]\d$/, { name: 'a time like 20:30' }),
      }),
      defineField({
        name: 'days', title: 'Nights open', type: 'array',
        description: 'Told to search engines. The nights guests can book come from the reservations sheet.',
        of: [defineArrayMember({ type: 'string' })],
        options: { list: ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday'], layout: 'grid' },
        validation: (rule) => rule.required().min(1),
      }),
    ], { group: 'evening' }),
    group('pricing', 'Prices, in Thai baht', [
      amount('menu', 'The menu, per guest'),
      amount('pairingFour', 'Wine pairing, four glasses'),
      amount('pairingFive', 'Wine pairing, five glasses'),
      amount('cake', 'Birthday cake'),
    ], { group: 'evening', columns: 2, description: 'Written once here. The pages and the questions show them wherever a price appears. The no-show fee is set with the booking system, not here.' }),
    group('contact', 'Contact details', [
      defineField({ name: 'email', title: 'Email', type: 'string', validation: (rule) => rule.required().email() }),
      line('phone', 'Phone', { description: 'With the country code, as a guest should read it: +66 61 062 3734.' }),
      line('area', 'Area', { description: 'Shown in the footer: Thong Sala, Koh Phangan.' }),
      line('address', 'Address', { description: 'One line.' }),
    ], { group: 'contact', columns: 2 }),
    group('menu', 'The pages in the menu', [
      page('home', 'Home'),
      page('story', 'Story'),
      page('evening', 'Evening'),
      page('reserve', 'Reserve'),
    ], { group: 'menu', description: 'The name of each page and the photograph the open menu shows for it.' }),
    line('place', 'Place, beside the logo', { group: 'other', max: 20 }),
    line('tagline', 'Line under the logo while the site loads', { group: 'other', max: 40 }),
    line('copyright', 'Copyright line in the footer', { group: 'other' }),
    group('notFound', 'The "page not found" page', [
      seo(),
      line('heading', 'Heading'),
      para('text', 'Text', { rows: 2 }),
    ], { group: 'notFound' }),
  ],
  preview: { prepare: () => ({ title: 'Settings' }) },
});
