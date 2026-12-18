import { ClockIcon } from '@sanity/icons/Clock';
import { SunIcon } from '@sanity/icons/Sun';
import { UlistIcon } from '@sanity/icons/Ulist';
import { defineField, defineType } from 'sanity';
import { clock, group, line, list, para, photo, seo } from './fields';

export const evening = defineType({
  name: 'evening',
  title: 'Evening',
  type: 'document',
  icon: ClockIcon,
  groups: [
    { name: 'opening', title: 'Opening', default: true },
    { name: 'arrival', title: 'Arrival' },
    { name: 'nir', title: 'Nir' },
    { name: 'menu', title: 'Menu' },
    { name: 'wine', title: 'Wine' },
    { name: 'music', title: 'Music' },
    { name: 'last', title: 'Last glass' },
    { name: 'search', title: 'Search' },
  ],
  fields: [
    group('hero', 'Opening', [
      para('line', 'Line under the clock', { rows: 2 }),
      line('corner', 'Small line in the corner'),
    ], { description: 'The clock starts at the arrival time from Settings.', group: 'opening' }),
    group('rail', 'The light, beside the clock', [
      list('light', 'Words for the light', 'Light', [
        clock('from', 'From', { description: 'The word shows from this time on the clock, until the next one.' }),
        line('word', 'Word', { max: 12 }),
      ], { min: 3, max: 3, icon: SunIcon, preview: { title: 'word', subtitle: 'from' }, description: 'Three, in order. The page turns from light to dark between the second and the third.' }),
    ], { group: 'opening' }),
    group('arrival', '1. Arrival', [
      clock('time', 'Time'),
      line('name', 'Name beside the clock', { max: 20 }),
      para('lead', 'Large text'),
      photo('image', 'Photograph'),
      line('caption', 'Caption'),
      para('body', 'Small text'),
    ], { group: 'arrival' }),
    group('nir', '2. Nir comes out', [
      clock('time', 'Time'),
      line('name', 'Name beside the clock', { max: 20 }),
      para('statement', 'Large text'),
      para('body', 'Small text'),
    ], { group: 'nir' }),
    group('menu', '3. The menu', [
      clock('time', 'Time'),
      line('name', 'Name beside the clock', { max: 20 }),
      para('lead', 'Large text'),
      line('servedOn', 'When the example menu was served'),
      line('servedNote', 'Note under it'),
      line('readAs', 'Label of the meat or fish choice'),
      group('choices', 'The two choices', [line('meat', 'Meat and fish'), line('fish', 'Fish only')], { columns: 2 }),
      list('courses', 'Courses of the example menu', 'Course', [
        line('name', 'Name'),
        defineField({
          name: 'description', title: 'Description, the same for everyone', type: 'text', rows: 2,
          description: 'Fill this in, or the two below when the course changes with the choice.',
          // a course says what it is one way or the other
          validation: (rule) => rule.custom((value, context) => {
            const course = context.parent as { meat?: string; fish?: string } | undefined;
            return value || (course?.meat && course?.fish) ? true : 'Write a description, or both the meat and the fish versions.';
          }),
        }),
        para('meat', 'For meat and fish', { rows: 2, optional: true }),
        para('fish', 'For fish only', { rows: 2, optional: true }),
        defineField({
          name: 'glass', title: 'Wine with this course', type: 'number',
          description: 'Which pairing pours a glass with it.',
          // 0 is "no glass": the site reads it as none (scripts/cms-pull.mjs)
          options: { list: [{ title: 'No glass', value: 0 }, { title: 'Both pairings', value: 4 }, { title: 'Only the five-glass pairing', value: 5 }], layout: 'radio' },
          initialValue: 0,
          validation: (rule) => rule.required(),
        }),
      ], {
        icon: UlistIcon,
        select: { name: 'name', description: 'description', meat: 'meat' },
        prepare: ({ name, description, meat }) => ({ title: name, subtitle: description ?? meat }),
      }),
      line('glassLabel', 'Word for a glass on a course'),
      para('after', 'Text after the menu'),
    ], { group: 'menu' }),
    group('wine', '4. The wine', [
      clock('time', 'Time'),
      line('name', 'Name beside the clock', { max: 20 }),
      para('lead', 'Large text'),
      line('label', 'Label of the pairing choice'),
      group('choices', 'The three choices', [line('none', 'Without'), line('four', 'Four glasses'), line('five', 'Five glasses')], { columns: 3 }),
      para('totalNote', 'Note under the total', { rows: 3, description: 'The prices are in Settings.' }),
    ], { group: 'wine' }),
    group('music', '5. The music', [
      clock('time', 'Time'),
      line('name', 'Name beside the clock', { max: 20 }),
      para('lead', 'Large text'),
      photo('image', 'Photograph'),
      line('caption', 'Caption'),
    ], { group: 'music' }),
    group('lastGlass', '6. The last glass', [
      clock('time', 'Time'),
      line('name', 'Name beside the clock', { max: 20 }),
      para('statement', 'Large text'),
    ], { group: 'last' }),
    seo('search'),
  ],
  preview: { prepare: () => ({ title: 'Evening' }) },
});
