import { CalendarIcon } from '@sanity/icons/Calendar';
import { defineType } from 'sanity';
import { para, seo } from './fields';

/** The booking page. Its nights and seats come from the reservations sheet; the words of the booking steps are part of the booking system. */
export const reserve = defineType({
  name: 'reserve',
  title: 'Reserve',
  type: 'document',
  icon: CalendarIcon,
  fields: [
    para('intro', 'Text at the top', { rows: 3, description: 'The nights and the seats come from the reservations sheet. The words of the booking steps are part of the booking system and are changed with it.' }),
    seo(),
  ],
  preview: { prepare: () => ({ title: 'Reserve' }) },
});
