import { HomeIcon } from '@sanity/icons/Home';
import { defineField, defineType } from 'sanity';
import { clock, group, line, lines, list, para, photo, seo } from './fields';

export const home = defineType({
  name: 'home',
  title: 'Home',
  type: 'document',
  icon: HomeIcon,
  groups: [
    { name: 'opening', title: 'Opening', default: true },
    { name: 'day', title: 'The day' },
    { name: 'evening', title: 'The evening' },
    { name: 'table', title: 'Table' },
    { name: 'price', title: 'Price' },
    { name: 'nir', title: 'Nir' },
    { name: 'questions', title: 'FAQ' },
    { name: 'search', title: 'Search' },
  ],
  fields: [
    group('hero', 'Opening, over the film', [
      lines('lines', 'Headline', { description: 'Each entry is one line of the headline.', min: 1, max: 3 }),
      line('corner', 'Small line in the corner', { description: '{arrival} is replaced by the arrival time from Settings.' }),
    ], { group: 'opening' }),
    para('intro', 'First paragraph', { rows: 4, max: 260, group: 'opening' }),
    list('duo', 'The two photographs under it', 'Photograph', [
      photo('image', 'Photograph'),
      line('caption', 'Caption'),
    ], { min: 2, max: 2, preview: { title: 'caption', media: 'image' }, group: 'opening' }),
    group('journey', 'The day before dinner', [
      list('moments', 'Moments, morning to night', 'Moment', [
        clock('time', 'Time'),
        line('label', 'Name', { max: 24 }),
        para('text', 'Sentence', { rows: 2, max: 110, description: 'At most three lines on the page: keep it under about 110 characters.' }),
        photo('image', 'Photograph on phones'),
        list('ribbon', 'Photographs on larger screens', 'Photograph', [
          photo('image', 'Photograph', {
            extra: [defineField({ name: 'tall', title: 'Upright frame', type: 'boolean', description: 'On for an upright frame, off for a landscape one. They look best alternating.', initialValue: false })],
          }),
        ], { min: 1, max: 2, preview: { title: 'image.alt', media: 'image' } }),
      ], { min: 2, preview: { title: 'label', subtitle: 'time', media: 'image' }, description: 'The last moment ends on the photograph of the next section.' }),
    ], { group: 'day' }),
    group('evening', 'The evening in four facts', [
      photo('image', 'Photograph behind the rows', { decorative: true }),
      list('rows', 'Rows', 'Fact', [
        line('label', 'Label', { max: 16 }),
        line('figure', 'Figure', { description: 'The large value on the right. {arrival} is replaced by the arrival time from Settings.', max: 28 }),
        line('text', 'Sentence', { max: 80 }),
        photo('image', 'Photograph shown on hover', { decorative: true }),
      ], { preview: { title: 'label', subtitle: 'figure', media: 'image' } }),
    ], { group: 'evening' }),
    group('sharedTable', 'The shared table', [
      photo('image', 'Photograph'),
      para('text', 'Text'),
      line('corner', 'Small line in the corner'),
    ], { group: 'table' }),
    group('price', 'Price', [
      line('note', 'Line under the price', { description: 'The price itself is in Settings.' }),
      group('pairingLabels', 'Wine pairing labels', [line('four', 'Four glasses'), line('five', 'Five glasses')], { columns: 2 }),
      para('details', 'Small print', { rows: 5 }),
    ], { group: 'price' }),
    group('nir', 'Nir', [
      line('name', 'Name'),
      photo('image', 'Photograph'),
      para('text', 'Text'),
      group('cta', 'Link to the story', [line('label', 'Words on the link')]),
    ], { group: 'nir' }),
    group('faq', 'Questions', [
      line('heading', 'Heading'),
      group('more', 'Link to all questions', [line('label', 'Words on the link')]),
    ], { description: 'Which questions show here is chosen on the FAQ document: "Show on the home page".', group: 'questions' }),
    seo('search'),
  ],
  preview: { prepare: () => ({ title: 'Home' }) },
});
