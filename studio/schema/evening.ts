import { ClockIcon } from '@sanity/icons/Clock';
import { defineField, defineType } from 'sanity';
import { clock, group, line, list, para, photo, seo } from './fields';

export const evening = defineType({
  name: 'evening',
  title: 'Evening',
  type: 'document',
  icon: ClockIcon,
  fields: [
    group('hero', 'Opening', [
      para('line', 'Line under the clock', { rows: 2 }),
      line('corner', 'Small line in the corner'),
    ], { open: true, description: 'The clock starts at the arrival time from Settings.' }),
    group('rail', 'The light, beside the clock', [
      list('light', 'Words for the light', 'Light', [
        clock('from', 'From', { description: 'The word shows from this time on the clock, until the next one.' }),
        line('word', 'Word', { max: 12 }),
      ], { min: 3, max: 3, preview: { title: 'word', subtitle: 'from' }, description: 'Three, in order. The page turns from light to dark between the second and the third.' }),
    ]),
    group('arrival', '1. Arrival', [
      clock('time', 'Time'),
      line('name', 'Name beside the clock', { max: 20 }),
      para('lead', 'Large text'),
      photo('image', 'Photograph'),
      line('caption', 'Caption'),
      para('body', 'Small text'),
    ]),
    group('nir', '2. Nir comes out', [
      clock('time', 'Time'),
      line('name', 'Name beside the clock', { max: 20 }),
      para('statement', 'Large text'),
      para('body', 'Small text'),
    ]),
    group('menu', '3. The menu', [
      clock('time', 'Time'),
      line('name', 'Name beside the clock', { max: 20 }),
      para('lead', 'Large text'),
      line('servedOn', 'When the example menu was served'),
      line('servedNote', 'Note under it'),
      line('readAs', 'Label of the meat or fish choice'),
      group('choices', 'The two choices', [line('meat', 'Meat and fish'), line('fish', 'Fish only')], { open: true }),
      list('courses', 'Courses of the example menu', 'Course', [
        line('name', 'Name'),
        para('description', 'Description, the same for everyone', { rows: 2, optional: true, description: 'Fill this in, or the two below when the course changes with the choice.' }),
        para('meat', 'For meat and fish', { rows: 2, optional: true }),
        para('fish', 'For fish only', { rows: 2, optional: true }),
        defineField({
          name: 'glass', title: 'A glass is poured with it', type: 'number',
          description: 'The smallest pairing that pours a glass with this course. Empty: no glass.',
          options: { list: [{ title: 'From four glasses', value: 4 }, { title: 'Only with five glasses', value: 5 }] },
        }),
      ], { preview: { title: 'name', subtitle: 'description' } }),
      line('glassLabel', 'Word for a glass on a course'),
      para('after', 'Text after the menu'),
    ]),
    group('wine', '4. The wine', [
      clock('time', 'Time'),
      line('name', 'Name beside the clock', { max: 20 }),
      para('lead', 'Large text'),
      line('label', 'Label of the pairing choice'),
      group('choices', 'The three choices', [line('none', 'Without'), line('four', 'Four glasses'), line('five', 'Five glasses')], { open: true }),
      para('totalNote', 'Note under the total', { rows: 3, description: 'The prices are in Settings.' }),
    ]),
    group('music', '5. The music', [
      clock('time', 'Time'),
      line('name', 'Name beside the clock', { max: 20 }),
      para('lead', 'Large text'),
      photo('image', 'Photograph'),
      line('caption', 'Caption'),
    ]),
    group('lastGlass', '6. The last glass', [
      clock('time', 'Time'),
      line('name', 'Name beside the clock', { max: 20 }),
      para('statement', 'Large text'),
    ]),
    seo(),
  ],
  preview: { prepare: () => ({ title: 'Evening' }) },
});
