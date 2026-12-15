# Portfolio

Huzayfah Mansoor's project portfolio: physical and digital builds, documented with dated progress updates.

**Stack:** Vite · React 19 · TypeScript · Tailwind CSS 4 · React Router 7 · Supabase (database, auth, file storage). Deploys to Vercel.

## Run it

Needs Node 20+.

```bash
npm install
npm run dev          # http://localhost:5173, hot reload
```

Without Supabase keys the site shows the local files in `src/content/` (and logs a warning in the console). With keys in `.env.local` it reads from Supabase.

| Command | What it does |
| --- | --- |
| `npm run dev` | Dev server with hot reload |
| `npm run dev -- --host` | Same, reachable from your phone on the same Wi-Fi |
| `npm run build` | Type-check + production build into `dist/` |
| `npm run preview` | Serve the production build locally |
| `npm run seed` | Copy `src/content/` + `public/media/` into Supabase (see below) |
| `npm run check:contrast` | Check text/accent contrast in both themes (WCAG) |
| `npm run build:artifact` | Self-contained preview build for the Claude artifact viewer |

## Where things live

```
src/
  content/site.ts            your name, intro, bio, skills, contact links
  content/projects.ts        Phase 1 local projects (seed source)
  content/updates.ts         Phase 1 local updates (seed source)
  types.ts                   the data shape (Project, Update, MediaItem)
  lib/data.ts                the ONLY public data access point (Supabase, or local files as fallback)
  lib/config.ts              reads the Supabase env vars
  admin/                     the /admin portal (lazy-loaded, never linked from the site)
  index.css                  design tokens: colors, fonts, markdown styles
  components/, pages/        public UI
supabase/migrations/         database schema + security rules (run once)
scripts/seed.ts              one-time copy of local content into Supabase
```

---

## Supabase setup (one time, about 15 minutes)

Dashboard labels below are current as of December 2026; if a label has moved slightly, look for the nearest match.

### 1. Create the project
supabase.com → **New project**. Pick the region closest to you and save the database password somewhere safe (you won't need it for this site).

### 2. Create the tables, security rules and storage bucket
**SQL Editor** → **New query** → paste the whole of `supabase/migrations/20261215120000_portfolio_schema.sql` → **Run**. You should see "Success. No rows returned".

This creates `projects`, `updates`, an `admins` allow-list, the `media` storage bucket (50 MB per file), and Row Level Security:
- anyone can read rows where `published = true` (updates only if their project is published too)
- only user IDs in `admins` can create, edit, delete, see drafts, or upload/delete files

### 3. Turn off public sign-ups
**Authentication** → **Sign In / Providers** → turn **off** "Allow new users to sign up" → **Save**.
Keep the **Email** provider itself enabled (that's how you log in). The database would block a stranger's account from changing anything anyway, but there's no reason to let anyone create one.

### 4. Create your admin account
**Authentication** → **Users** → **Add user** → **Create new user** → your email + a strong password → tick **Auto Confirm User** → **Create user**.
Click the new user and copy its **User UID**.

### 5. Make yourself the admin
**SQL Editor** → **New query**:

```sql
insert into public.admins (user_id) values ('PASTE-YOUR-USER-UID-HERE');
```

### 6. Keys: exactly what goes where

Find them in **Project Settings** → **API Keys** (the URL is under **Project Settings** → **Data API**, or the **Connect** button).

| Value | Looks like | Goes in | Safe in the browser? |
| --- | --- | --- | --- |
| Project URL | `https://abcd1234.supabase.co` | `VITE_SUPABASE_URL` in `.env.local` **and** Vercel | Yes |
| Publishable key | `sb_publishable_…` (older projects: "anon public" key) | `VITE_SUPABASE_PUBLISHABLE_KEY` in `.env.local` **and** Vercel | Yes. RLS protects the data |
| Secret key | `sb_secret_…` (older projects: "service_role" key) | `SUPABASE_SECRET_KEY` in `.env.seed`, **your machine only** | **NO. Never.** |

The secret key bypasses every security rule. Never prefix it with `VITE_` (that would ship it to every visitor), never put it in Vercel, never commit it. The site and admin portal don't use it; only `npm run seed` does, once.

```bash
cp .env.example .env.local     # then fill in the two VITE_ values
```

Create `.env.seed` with just the secret key line (both files are git-ignored).

### 7. Copy your content into Supabase

```bash
npm run seed -- --no-samples   # or without the flag to include the sample project
```

It uploads every file referenced from `public/media/`, rewrites the URLs, and inserts the rows. Projects whose slug already exists are skipped (`--replace` overwrites them). **Delete `.env.seed` afterwards.**

### 8. Check it
`npm run dev`, open http://localhost:5173 (now reading from Supabase), then http://localhost:5173/admin and sign in.

## Vercel (when you deploy)

1. Import the repo in Vercel. Framework preset: Vite (build `npm run build`, output `dist`).
2. **Settings** → **Environment Variables**: add `VITE_SUPABASE_URL` and `VITE_SUPABASE_PUBLISHABLE_KEY` for Production and Preview. Nothing else.
3. `vercel.json` rewrites every route to `index.html`, so `/projects/go-kart` and `/admin` work on refresh.
4. Optional: Supabase **Authentication** → **URL Configuration** → set **Site URL** to your Vercel URL.

---

## Posting an update (admin portal)

Go to `/admin` (bookmark it on your phone; it's not linked anywhere on the site).

- **New update** → pick the project, date (defaults to today), title, body in Markdown (Write/Preview tabs on phones, side by side on desktop).
- **Media**: tap "Add photos, videos or 3D models" or drag files in.
  - Photos are resized to max 2000px and converted to WebP in the browser before upload (JPEG on browsers that can't make WebP).
  - Videos up to 50 MB (the Supabase Free plan limit). Bigger ones are refused with a prompt to use YouTube/Instagram instead. A poster frame is grabbed automatically where the browser can decode the video.
  - iPhone tip: Settings › Camera › Formats › **Most Compatible**. HEVC `.mov` files don't play in every browser.
  - `.glb` 3D models upload now; the interactive viewer arrives in Phase 3.
  - Paste a YouTube or Instagram link to embed it.
  - Each item gets a caption; images also get alt text (describe what's in the photo).
- **Save draft** keeps it private; **Publish** puts it live. Drafts are only visible to you in the admin portal.
- Removing media or deleting an update also deletes the files from storage.

Projects: edit every field, upload a cover, publish/unpublish, reorder with the arrows (that's the home page order), delete.

## Changing the accent color

Edit `--accent` in `src/index.css`, then run `npm run check:contrast`. No single color can reach 4.5:1 text contrast on both a near-black and an off-white background, so the accent is only used where 3:1 is enough (focus rings, underlines, dots, borders).
