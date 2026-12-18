/**
 * The Studio the restaurant edits the site in. Six fixed documents: the five pages and Settings.
 * None can be created, duplicated or deleted, only edited and published. A publish rebuilds the
 * site (the webhook in the Sanity project calls Cloudflare's deploy hook; see docs/cms.md).
 */
import { visionTool } from '@sanity/vision';
import { defineConfig, isDev } from 'sanity';
import { structureTool } from 'sanity/structure';
import { pages, schemaTypes } from './schema';
import { settings } from './schema/settings';

const fixed = new Set<string>(schemaTypes.map((t) => t.name));

export default defineConfig({
  name: 'default',
  title: 'Dao',
  projectId: 'ni545mbc',
  dataset: 'production',
  plugins: [
    structureTool({
      structure: (S) =>
        S.list()
          .title('Dao')
          .items([
            ...pages.map((t) => S.listItem().id(t.name).title(t.title ?? t.name).icon(t.icon).child(S.document().schemaType(t.name).documentId(t.name).title(t.title ?? t.name))),
            S.divider(),
            S.listItem().id(settings.name).title('Settings').icon(settings.icon).child(S.document().schemaType(settings.name).documentId(settings.name).title('Settings')),
          ]),
    }),
    // the query tool, for whoever maintains the site: only when the Studio runs on their computer
    ...(isDev ? [visionTool()] : []),
  ],
  // The editors change a text and publish it. What they will not use is switched off, so the
  // Studio shows the pages and a Publish button and little else.
  releases: { enabled: false },
  scheduledDrafts: { enabled: false },
  scheduledPublishing: { enabled: false },
  tasks: { enabled: false },
  announcements: { enabled: false },
  // every list here is short: show all its rows, never "Show all 6 items"
  form: { arrays: { collapseItems: { enabled: false } } },
  schema: {
    types: schemaTypes,
    // nothing new can be created: every document already exists
    templates: (templates) => templates.filter((t) => !fixed.has(t.schemaType)),
  },
  document: {
    actions: (actions, { schemaType }) =>
      fixed.has(schemaType) ? actions.filter((a) => a.action && ['publish', 'discardChanges', 'restore'].includes(a.action)) : actions,
    newDocumentOptions: (options) => options.filter((o) => !fixed.has(o.templateId)),
    comments: { enabled: false },
  },
});
