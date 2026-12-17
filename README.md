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
  content/site.ts            your name, intro, home-page 3D model, portrait, bio, skills, contact links
  content/projects.ts        Phase 1 local projects (seed source)
  content/updates.ts         Phase 1 local updates (seed source)
  types.ts                   the data shape (Project, Update, MediaItem)
  lib/data.ts                the ONLY public data access point (Supabase, or local files as fallback)
  lib/config.ts              reads the Supabase env vars
  admin/                     the /admin portal (lazy-loaded, never linked from the site)
  index.css                  design tokens: colors, fonts, markdown styles
  components/ModelViewer.tsx the interactive 3D viewer (home hero + build-log models)
  components/, pages/        public UI
public/media/                local images, video and models (copied to Supabase by the seed script)
public/draco/                Draco decoder for compressed GLB files (served from your own site)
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

Then do the same with `supabase/migrations/20261215130000_messages.sql` (the letters sent from the Reach out page). Run the files in that order.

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
| Admin email | the email from step 4 | `VITE_ADMIN_EMAIL` in `.env.local` **and** Vercel (optional) | Yes. It's only a username; the password is what protects the account |
| Secret key | `sb_secret_…` (older projects: "service_role" key) | `SUPABASE_SECRET_KEY` in `.env.seed`, **your machine only** | **NO. Never.** |

The secret key bypasses every security rule. Never prefix it with `VITE_` (that would ship it to every visitor), never put it in Vercel, never commit it. The site and admin portal don't use it; only `npm run seed` does, once.

```bash
cp .env.example .env.local     # then fill in the two VITE_ values
```

Create `.env.seed` with just the secret key line (both files are git-ignored).

### 7. Copy your content into Supabase

```bash
npm run seed
```

It uploads every file referenced from `public/media/`, rewrites the URLs, and inserts the rows. Projects whose slug already exists are skipped (`--replace` overwrites them). **Delete `.env.seed` afterwards.**

### 8. Check it
`npm run dev`, open http://localhost:5173 (now reading from Supabase), then http://localhost:5173/admin and sign in.

## Vercel (when you deploy)

1. Import the repo in Vercel. Framework preset: Vite (build `npm run build`, output `dist`).
2. **Settings** → **Environment Variables**: add `VITE_SUPABASE_URL`, `VITE_SUPABASE_PUBLISHABLE_KEY` and (optional) `VITE_ADMIN_EMAIL` for Production and Preview. Nothing else. Never the password, never the secret key.
3. `vercel.json` rewrites every route to `index.html`, so `/projects/go-kart` and `/admin` work on refresh.
4. Optional: Supabase **Authentication** → **URL Configuration** → set **Site URL** to your Vercel URL.

---

## Posting an update (admin portal)

Two ways in:
- **Hidden shortcut:** tap your name in the top bar **6 times quickly**. A sign-in box with a key appears; enter your admin password and it opens the portal. If you're already signed in on that device, it skips straight to the portal. With `VITE_ADMIN_EMAIL` set it asks for the password only; without it, email and password.
- **Direct:** go to `/admin` (bookmark it on your phone).

**Shortcuts while you browse your own site.** Once you're signed in on a device, a small bar appears at the bottom-left of every public page (only for you; visitors never download it):
- **Add update**: on a project page it opens the update form with that project already picked.
- **Edit**: opens that project's edit form.
- **Inbox** (with the unread count) and the admin home.
- **×** hides the bar until you close the tab. Signing out removes it.

The admin home opens with a **Quick post** card ("What did you work on today?"), your last update and how many drafts are waiting.

The password is your Supabase admin account's password (step 4). It is checked by Supabase and is **not stored in the site's code**: anything in the code is downloadable by every visitor. To change it later, change it in Supabase, not in the code. The shortcut only hides the door; the password and the database rules are what actually lock it.

- **New update** → pick the project, date (defaults to today), title, body in Markdown (Write/Preview tabs on phones, side by side on desktop).
- **Media**: tap "Add photos, videos or 3D models" or drag files in.
  - Photos are resized to max 2000px and converted to WebP in the browser before upload (JPEG on browsers that can't make WebP).
  - Videos up to 50 MB (the Supabase Free plan limit). Bigger ones are refused with a prompt to use YouTube/Instagram instead. A poster frame is grabbed automatically where the browser can decode the video.
  - iPhone tip: Settings › Camera › Formats › **Most Compatible**. HEVC `.mov` files don't play in every browser.
  - 3D models: `.glb` (best) or `.stl` (converted to GLB on your phone/laptop before upload). A poster image is rendered automatically from the model's first frame; use **Re-render poster from 3D view** after changing things, or upload your own. Give each model a part name. See "Exporting from SolidWorks" below.
  - Paste a YouTube or Instagram link to embed it.
  - Each item gets a caption; images also get alt text (describe what's in the photo).
- **Save draft** keeps it private; **Publish** puts it live. Drafts are only visible to you in the admin portal.
- Removing media or deleting an update also deletes the files from storage.

Projects: edit every field, upload a cover, publish/unpublish, reorder with the arrows (that's the home page order), delete.

## Letters (Reach out page)

Visitors write you a letter at `/reach-out`: what they think you should build next, something they need, feedback, or just hello. Letters land in **Admin → Inbox** (the tab shows how many are unread). Open one to read it, reply by email if they left an address, mark it unread, or delete it.

- Visitors can only *send*. They can't read, list or change any letter; that's enforced in the database, not just hidden in the site.
- Spam guards: a hidden trap field bots fill in, a minimum time on the page before sending, length checks, and rate limits (30 letters an hour in total, 3 an hour per email address).
- You don't get an email when a letter arrives; check the Inbox. (Email alerts need a separate email service. Ask if you want them.)

## Design

- **Colors:** clean white / soft charcoal, deep ink text, one accent ("racing green" `#17855A`, plus a lighter `--accent-text` for small green text in dark mode). All colors are tokens at the top of `src/index.css`.
- **Progress line:** every project card and project page shows a line from the start date to today with a dot per build-log entry (on project pages, each dot jumps to its entry). It's drawn from your real dates, so it fills in as you post.
- **Your photo:** set `portrait` in `src/content/site.ts` (e.g. `/media/me.webp`). Until then the About page shows your initials.
- **About page numbers** (projects, entries, "building since", latest update) are counted from your data automatically.
- **Type:** Playfair Display for your name and page titles, EB Garamond for lead paragraphs, Inter for everything you read, JetBrains Mono only for data (dates, specs, numbers).
- **Home page 3D model:** set in `src/content/site.ts` → `heroModel`. Drop your GLB in `public/media/`, point `src` at it, and set `placeholder: false`. For the poster, use a transparent PNG/WebP screenshot of the same view; until you have one, remove the `poster` line and a neutral placeholder shows while the model loads.

## Exporting from SolidWorks

The viewer takes **GLB** files. Aim for under 10 MB: phones download every byte.

1. **File › Save As** → *Save as type:* **Extended Reality (\*.glb)**.
2. Click **Options** before saving:
   - Turn on **Draco compression**. It typically makes files 5–10× smaller and the site decodes it automatically.
   - Turn on **exploded views / animations** if the assembly has an exploded view. The viewer then shows a **Play exploded view** button with pause and a scrubber.
   - Leave appearances/textures on so colors carry over.
3. Over 25 MB? Hide fasteners and hardware (or use a simplified configuration) and export again. The admin portal warns above 25 MB and refuses above 50 MB.
4. **Units:** SolidWorks exports in its document units (often mm). It doesn't matter: the viewer frames the model automatically whatever its size.
5. **Fallback, STL:** STL has no colors and no animation. Use it only when GLB export isn't available. The admin portal converts STL to GLB in the browser (neutral grey material), so the site only ever serves GLB.

## Changing the accent color

Edit `--accent` in `src/index.css`, then run `npm run check:contrast`. The accent is shared by both themes; it needs at least 3:1 against both backgrounds (focus rings, underlines, dots) and 4.5:1 against `--accent-ink` (button text). The placeholder kart model and the favicon have the current green baked in; your real CAD replaces the model, and `public/favicon.svg` is a two-line edit.
