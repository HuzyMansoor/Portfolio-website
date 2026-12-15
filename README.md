# Portfolio

Personal project portfolio: physical and digital builds, documented with dated progress updates.

**Stack:** Vite · React 19 · TypeScript · Tailwind CSS 4 · React Router 7. Supabase arrives in Phase 2. Deploys to Vercel.

## Run it

Needs Node 20+.

```bash
npm install
npm run dev          # http://localhost:5173, hot reload
```

| Command | What it does |
| --- | --- |
| `npm run dev` | Dev server with hot reload |
| `npm run build` | Type-check + production build into `dist/` |
| `npm run preview` | Serve the production build locally |
| `npm run typecheck` | Type-check only |
| `npm run check:contrast` | Check text/accent contrast in both themes (WCAG) |

## Where things live

```
src/
  content/site.ts       your name, intro, bio, skills, contact links
  content/projects.ts   projects (Phase 1 local data)
  content/updates.ts    build-log entries (Phase 1 local data)
  types.ts              the data shape (Project, Update, MediaItem)
  lib/data.ts           the ONLY data access point; Phase 2 swaps it to Supabase
  index.css             design tokens: colors, fonts, markdown styles
  components/           UI pieces (cards, timeline, gallery, lightbox, ...)
  pages/                Home, ProjectPage, About, NotFound
public/media/           images and videos referenced by the content files
```

**Placeholders:** anything in `[square brackets]` is a placeholder. Search the repo for `[` in `src/content/` before you share the site.

### Adding an update (Phase 1)

Add an entry to `src/content/updates.ts`, put the files in `public/media/<project>/`, and reference them as `/media/<project>/file.jpg`. Media types:

- `image`: opens in a lightbox. Always set `alt`.
- `video`: plays inline, muted, with controls. Set `poster_url` for a still frame. Keep clips short; for anything over ~50 MB use an embed.
- `embed`: a YouTube (`watch`, `youtu.be`, `shorts`) or Instagram (`p`, `reel`) URL.
- `model`: shows a placeholder card until the Phase 3 3D viewer.

### Changing the accent color

Edit `--accent` in `src/index.css` (one value, shared by both themes), then run `npm run check:contrast`.
No single color can reach 4.5:1 text contrast on both a near-black and an off-white background, so the accent
is only used where 3:1 is enough: focus rings, underlines, dots, borders. The script checks that it reaches 3:1 on both themes.

## Deploying to Vercel (not done yet)

1. Import the repo in Vercel. The framework preset is detected as Vite (build `npm run build`, output `dist`).
2. `vercel.json` rewrites all routes to `index.html`, so direct links like `/projects/go-kart` work.
3. Phase 1 needs no environment variables. Phase 2 adds `VITE_SUPABASE_URL` and `VITE_SUPABASE_ANON_KEY`
   (see `.env.example`); set them under Project → Settings → Environment Variables.
