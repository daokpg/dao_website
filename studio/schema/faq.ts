import { HelpCircleIcon } from '@sanity/icons/HelpCircle';
import { defineField, defineType } from 'sanity';
import { group, line, list, para, seo } from './fields';

/** Every question, by topic. Each answer is written once: the FAQ page shows them all, the home page the ones switched on. */
export const faq = defineType({
  name: 'faq',
  title: 'FAQ',
  type: 'document',
  icon: HelpCircleIcon,
  fields: [
    line('title', 'Page heading'),
    list('topics', 'Topics', 'Topic', [
      line('title', 'Topic'),
      list('items', 'Questions', 'Question', [
        line('question', 'Question'),
        para('answer', 'Answer', {
          rows: 5,
          description: 'For a price or the hour, write its placeholder and the value from Settings is filled in: {menu}, {pairingFour}, {pairingFive}, {cake}, {noShowFee}, {arrival}.',
        }),
        defineField({ name: 'onHome', title: 'Show on the home page', type: 'boolean', initialValue: false, description: 'The home page shows a few questions, in the order they have here. Five is a good number.' }),
      ], { preview: { title: 'question', subtitle: 'answer' } }),
    ], { preview: { title: 'title' } }),
    group('close', 'Closing, under the questions', [
      line('heading', 'Heading'),
      para('text', 'Text', { rows: 2 }),
    ]),
    seo(),
  ],
  preview: { prepare: () => ({ title: 'FAQ' }) },
});
