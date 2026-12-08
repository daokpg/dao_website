# Dao site

Astro site for Dao, Koh Phangan. Routes: `/`, `/story`, `/evening`, `/reserve`.

```bash
npm install
npm run dev
```

The content comes from Sanity: `npm run dev` and `npm run build` pull it first (`docs/cms.md`).
The Studio is in `studio/`; the editors' guide is `docs/editing.md`.

Pushes to `main` deploy to Cloudflare. See `CLAUDE.md` for how the project is put together and
`docs/DESIGN.md` for the design rules.
