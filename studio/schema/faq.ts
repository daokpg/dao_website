import { FolderIcon } from '@sanity/icons/Folder';
import { HelpCircleIcon } from '@sanity/icons/HelpCircle';
import { HomeIcon } from '@sanity/icons/Home';
import { defineField, defineType } from 'sanity';
import { group, line, list, para, seo } from './fields';

/** Every question, by topic. Each answer is written once: the FAQ page shows them all, the home page the ones switched on. */
export const faq = defineType({
  name: 'faq',
  title: 'FAQ',
  type: 'document',
  icon: HelpCircleIcon,
  groups: [
    { name: 'questions', title: 'Questions', default: true },
    { name: 'search', title: 'Search' },
  ],
  fields: [
    line('title', 'Page heading', { group: 'questions' }),
    list('topics', 'Topics', 'Topic', [
      line('title', 'Topic'),
      list('items', 'Questions', 'Question', [
        line('question', 'Question'),
        para('answer', 'Answer', {
          rows: 5,
          description: 'For a price or the hour, write its placeholder and the value from Settings is filled in: {menu}, {pairingFour}, {pairingFive}, {cake}, {noShowFee}, {arrival}.',
        }),
        defineField({ name: 'onHome', title: 'Show on the home page', type: 'boolean', initialValue: false, description: 'The home page shows a few questions, in the order they have here. Five is a good number.' }),
      ], {
        icon: HelpCircleIcon,
        select: { question: 'question', answer: 'answer', onHome: 'onHome' },
        // the little house marks the questions the home page shows
        prepare: ({ question, answer, onHome }) => ({ title: question, subtitle: onHome ? `On the home page · ${answer ?? ''}` : answer, media: onHome ? HomeIcon : HelpCircleIcon }),
      }),
    ], {
      icon: FolderIcon,
      select: { title: 'title', items: 'items' },
      prepare: ({ title, items }) => ({ title, subtitle: `${items?.length ?? 0} ${items?.length === 1 ? 'question' : 'questions'}` }),
      group: 'questions',
    }),
    group('close', 'Closing, under the questions', [
      line('heading', 'Heading'),
      para('text', 'Text', { rows: 2 }),
    ], { group: 'questions' }),
    seo('search'),
  ],
  preview: { prepare: () => ({ title: 'FAQ' }) },
});
