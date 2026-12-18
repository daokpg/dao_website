import { BookIcon } from '@sanity/icons/Book';
import { defineType } from 'sanity';
import { group, line, lines, list, para, photo, seo } from './fields';

export const story = defineType({
  name: 'story',
  title: 'Story',
  type: 'document',
  icon: BookIcon,
  groups: [
    { name: 'opening', title: 'Opening', default: true },
    { name: 'route', title: 'Route' },
    { name: 'morning', title: 'Morning' },
    { name: 'press', title: 'In print' },
    { name: 'room', title: 'Room' },
    { name: 'closing', title: 'Closing' },
    { name: 'search', title: 'Search' },
  ],
  fields: [
    group('hero', 'Opening', [
      lines('lines', 'Headline', { description: 'Each entry is one line of the headline.', min: 1, max: 3 }),
      line('corner', 'Small line in the corner'),
      photo('image', 'Photograph'),
    ], { group: 'opening' }),
    para('family', 'The family paragraph', { rows: 5, group: 'opening' }),
    group('route', 'The route', [
      line('heading', 'Heading'),
      list('stops', 'Cities', 'City', [
        line('city', 'City'),
        para('text', 'Text', { rows: 3 }),
        photo('image', 'Photograph', { decorative: true }),
      ], { min: 2, preview: { title: 'city', media: 'image' } }),
    ], { group: 'route' }),
    group('morning', 'The morning', [
      photo('image', 'Large photograph'),
      line('caption', 'Its caption'),
      line('heading', 'Heading'),
      lines('paragraphs', 'Paragraphs', { long: true }),
      group('detail', 'Small photograph', [photo('image', 'Photograph'), line('caption', 'Caption')]),
    ], { group: 'morning' }),
    group('press', 'In print', [
      line('heading', 'Heading'),
      para('lead', 'Text', { rows: 3, description: 'The logos and years under it are part of the design.' }),
    ], { group: 'press' }),
    group('room', 'The room', [
      line('heading', 'Heading'),
      para('text', 'Text', { rows: 5 }),
      photo('image', 'Photograph'),
      line('caption', 'Caption'),
    ], { group: 'room' }),
    group('toEvening', 'Closing, the way to the Evening page', [
      photo('image', 'Photograph'),
      para('text', 'Text', { rows: 2 }),
      group('cta', 'Link', [line('label', 'Words on the link')]),
    ], { group: 'closing' }),
    seo('search'),
  ],
  preview: { prepare: () => ({ title: 'Story' }) },
});
