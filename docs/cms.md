# The CMS (Sanity)

The restaurant edits the site in Sanity. This file says what is where, how a change reaches the
site, and how to add a field.

## The parts

| Part | Where | What it does |
| --- | --- | --- |
| The content | Sanity project `ni545mbc`, dataset `production` (public, free plan) | Six fixed documents: `settings`, `home`, `story`, `evening`, `reserve`, `faq`. |
| The Studio | `studio/`, hosted at `https://dao-kpg.sanity.studio` | Where the editors change and publish. Its fields are in `studio/schema/`. |
| The pull | `scripts/cms-pull.mjs` (`npm run cms`) | Copies the published content into `src/content/cms.json` and the photographs into `public/assets/cms/`. Runs before every build and every `npm run dev`. |
| The join | `src/lib/content.ts` | Lays that copy over the files in `src/content/` and fills the placeholders. |
| The rebuild | A webhook in the Sanity project calls a Cloudflare deploy hook | A publish rebuilds the site. Live in two to three minutes. |

The site is still static. A visitor's browser never talks to Sanity: the photographs are copied
into the site at build time, and the security headers allow nothing new.

## What an editor can change, and what stays in the code

In Sanity: every sentence and photograph of the five pages, the search and sharing texts, the
questions, the example menu, the arrival time, the prices, the contact details, and the names and
photographs of the menu.

In the code (`src/content/*.ts`), because a change there needs someone who can test it:

- the hero film and the press logos;
- the words of the booking steps (`reserve.ts`), which hold placeholders the booking script fills;
- the no-show fee and `cardFrom`, which must match `backend/booking.gs`;
- the seats at the table, which the reservations sheet also knows;
- interface labels (menu, close, skip link) and the pages' addresses.

The files in `src/content/` also keep a value for every field Sanity holds. It is the value the
site had when the CMS was set up, and it only shows if Sanity has none. **To change content, use
the Studio.** Editing the file changes nothing on the site.

## Placeholders

A sentence may hold `{arrival}`, `{menu}`, `{pairingFour}`, `{pairingFive}`, `{noShowFee}` or
`{cake}`. The site fills them from Settings, so the hour and the prices are written once. The
Studio refuses any other word in braces, and so does the pull, which stops the build.

The hour spelled out ("half past eight") is not a placeholder. The description of the arrival
time in Settings lists the sentences to read again after changing it.

## How a change reaches the site

1. The editor publishes in the Studio. Sanity will not publish a document with an empty required
   field or an unknown placeholder.
2. Sanity's webhook calls the Cloudflare deploy hook.
3. Cloudflare runs `npm run build`: the pull, then Astro.
4. If the pull fails (Sanity unreachable, a document missing, a bad placeholder), the build stops
   and the site stays as it was. The reason is in the build's log.

Changes are kept for three days on the free plan (Studio, the clock icon on a document). Code
changes go through git as before.

## Photographs

An editor uploads a photograph and sets its hotspot: the circle marks what must stay in view, and
becomes the photograph's `object-position` on the site. A crop set there is cut out of the
photograph when it is downloaded. The pull downloads each photograph as a
JPEG (no wider than 2400px) with WebP copies at 800 and 1600px, the same widths
`scripts/photo-variants.mjs` makes for the local ones, and lists them in `src/lib/cms-photos.json`
for `ui/Picture.astro`. File names carry the start of the photograph's id and its crop, so a
replaced or re-cropped photograph gets a new address and no browser keeps the old one.

## Run it

```bash
npm run dev            # pulls the content, then starts the site
npm run cms            # pulls again, after a publish
cd studio && npm install && npm run dev      # the Studio on localhost:3333
cd studio && npm run deploy                  # puts the Studio online (needs a login with access to the project)
```

Without a connection, `npm run dev` keeps the copy from the last pull.

## Add a field

1. Add it to the document in `studio/schema/` with the builders in `studio/schema/fields.ts`
   (`line`, `para`, `photo`, `list`…). Name it as the content type names it, and give it the
   `group` of the tab it belongs to.
2. Add it to the page's interface and its file in `src/content/`, with a starting value.
3. Read it in the component, from the getter in `src/lib/content.ts`. Nothing else is needed: the
   pull and the join carry any field whose name matches.
4. Deploy the Studio, fill the field in and publish.

A field that should hold a photograph is a `photo(...)`. In a list, give the item a `photo` field
named as the content names it.

## Set up from nothing

Only needed for a new Sanity project. `scripts/cms-seed.ts` uploads the photographs in
`public/assets/photos/` and writes the six documents from `src/content/`. It replaces what the
editors wrote, so it refuses to run on a project that has content unless `--replace` is given.

## The webhook and the deploy hook

- Cloudflare: Workers & Pages › the Worker › Settings › Builds › Deploy Hooks. One hook on `main`.
  The Worker must be connected to the GitHub repository.
- Sanity: sanity.io/manage › the project › API › Webhooks. URL: the deploy hook's. Dataset:
  `production`. Trigger on create, update and delete. Filter:
  `_type in ["settings","home","story","evening","reserve","faq"]`. Method POST, drafts off.

The deploy hook's address works like a password: it is kept in the Sanity webhook only.
