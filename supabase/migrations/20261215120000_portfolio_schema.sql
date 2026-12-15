-- =====================================================================
-- Portfolio schema: projects, updates (build log), media storage, and
-- Row Level Security.
--
-- How to run: Supabase dashboard > SQL Editor > New query > paste this
-- whole file > Run. Safe to run once on a fresh project.
--
-- Security model
--   * Anyone (logged in or not) can READ projects/updates where
--     published = true. Updates are only visible if their project is
--     published too.
--   * Only user IDs listed in public.admins can INSERT/UPDATE/DELETE,
--     and only they can read drafts.
--   * Storage bucket "media" is public-read by URL (so <img src> works
--     without signed URLs) but only admins can upload, change, delete
--     or LIST files. File paths contain random UUIDs, so draft media
--     can't be discovered without its URL.
-- =====================================================================


-- ---------------------------------------------------------------------
-- Admin allow-list. Add your user ID after creating your account:
--   insert into public.admins (user_id) values ('YOUR-USER-UUID');
-- ---------------------------------------------------------------------
create table public.admins (
  user_id    uuid primary key references auth.users (id) on delete cascade,
  created_at timestamptz not null default now()
);

alter table public.admins enable row level security;
-- No policies on purpose: the table is invisible through the API.
revoke all on table public.admins from anon, authenticated;

-- True when the current request comes from a listed admin.
-- SECURITY DEFINER so it can read public.admins, which callers cannot.
create or replace function public.is_admin()
returns boolean
language sql
stable
security definer
set search_path = ''
as $$
  select exists (
    select 1 from public.admins where user_id = (select auth.uid())
  );
$$;

revoke all on function public.is_admin() from public;
grant execute on function public.is_admin() to anon, authenticated;


-- ---------------------------------------------------------------------
-- updated_at bookkeeping
-- ---------------------------------------------------------------------
create or replace function public.set_updated_at()
returns trigger
language plpgsql
set search_path = ''
as $$
begin
  new.updated_at = now();
  return new;
end;
$$;


-- ---------------------------------------------------------------------
-- projects
-- ---------------------------------------------------------------------
create table public.projects (
  id               uuid primary key default gen_random_uuid(),
  slug             text not null unique
                     check (slug ~ '^[a-z0-9]+(-[a-z0-9]+)*$'),
  title            text not null check (char_length(title) between 1 and 200),
  type             text not null check (type in ('physical', 'digital')),
  status           text not null default 'in progress'
                     check (status in ('in progress', 'complete', 'paused')),
  tagline          text not null default '',
  summary          text not null default '',
  cover_image      text not null default '',
  cover_alt        text not null default '',
  start_date       date not null default current_date,
  tags             text[] not null default '{}',
  my_role          text not null default '',
  my_contributions text[] not null default '{}',
  -- [{ "label": "Team site", "url": "https://..." }]
  external_links   jsonb not null default '[]'
                     check (jsonb_typeof(external_links) = 'array'),
  -- [{ "label": "Engine", "value": "212cc" }]  (physical projects)
  specs            jsonb check (specs is null or jsonb_typeof(specs) = 'array'),
  tech_stack       text[],                     -- digital projects
  sort_order       integer not null default 0,
  published        boolean not null default false,
  sample           boolean not null default false,
  created_at       timestamptz not null default now(),
  updated_at       timestamptz not null default now()
);

create index projects_sort_order_idx on public.projects (sort_order);

create trigger projects_set_updated_at
  before update on public.projects
  for each row execute function public.set_updated_at();


-- ---------------------------------------------------------------------
-- updates (build-log entries)
-- ---------------------------------------------------------------------
create table public.updates (
  id         uuid primary key default gen_random_uuid(),
  project_id uuid not null references public.projects (id) on delete cascade,
  date       date not null default current_date,
  title      text not null check (char_length(title) between 1 and 200),
  body       text not null default '',              -- markdown
  -- [{ "type": "image"|"video"|"model"|"embed", "url": "...", "caption"?, "alt"?, "poster_url"?, "part_name"? }]
  media      jsonb not null default '[]' check (jsonb_typeof(media) = 'array'),
  published  boolean not null default false,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index updates_project_date_idx
  on public.updates (project_id, date desc, created_at desc);

create trigger updates_set_updated_at
  before update on public.updates
  for each row execute function public.set_updated_at();


-- ---------------------------------------------------------------------
-- Table privileges (RLS below decides which ROWS each role sees)
-- ---------------------------------------------------------------------
grant select on table public.projects, public.updates to anon, authenticated;
grant insert, update, delete on table public.projects, public.updates to authenticated;


-- ---------------------------------------------------------------------
-- Row Level Security: projects
-- ---------------------------------------------------------------------
alter table public.projects enable row level security;

create policy "Published projects are public; admin sees all"
  on public.projects for select
  to anon, authenticated
  using (published or (select public.is_admin()));

create policy "Admin can insert projects"
  on public.projects for insert
  to authenticated
  with check ((select public.is_admin()));

create policy "Admin can update projects"
  on public.projects for update
  to authenticated
  using ((select public.is_admin()))
  with check ((select public.is_admin()));

create policy "Admin can delete projects"
  on public.projects for delete
  to authenticated
  using ((select public.is_admin()));


-- ---------------------------------------------------------------------
-- Row Level Security: updates
-- ---------------------------------------------------------------------
alter table public.updates enable row level security;

create policy "Published updates of published projects are public; admin sees all"
  on public.updates for select
  to anon, authenticated
  using (
    (
      published
      and exists (
        select 1 from public.projects p
        where p.id = project_id and p.published
      )
    )
    or (select public.is_admin())
  );

create policy "Admin can insert updates"
  on public.updates for insert
  to authenticated
  with check ((select public.is_admin()));

create policy "Admin can update updates"
  on public.updates for update
  to authenticated
  using ((select public.is_admin()))
  with check ((select public.is_admin()));

create policy "Admin can delete updates"
  on public.updates for delete
  to authenticated
  using ((select public.is_admin()));


-- ---------------------------------------------------------------------
-- Storage: "media" bucket
-- 50 MB per file (the Supabase Free plan's upload ceiling).
-- ---------------------------------------------------------------------
insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values (
  'media',
  'media',
  true,
  52428800,
  array[
    'image/webp', 'image/jpeg', 'image/png', 'image/gif', 'image/svg+xml',
    'video/mp4', 'video/webm', 'video/quicktime',
    'model/gltf-binary', 'application/octet-stream'
  ]
)
on conflict (id) do update
  set public             = excluded.public,
      file_size_limit    = excluded.file_size_limit,
      allowed_mime_types = excluded.allowed_mime_types;

-- Public files are served by URL without these policies. The policies
-- govern the storage API: listing, uploading, replacing and deleting.
create policy "Admin can list media"
  on storage.objects for select
  to authenticated
  using (bucket_id = 'media' and (select public.is_admin()));

create policy "Admin can upload media"
  on storage.objects for insert
  to authenticated
  with check (bucket_id = 'media' and (select public.is_admin()));

create policy "Admin can replace media"
  on storage.objects for update
  to authenticated
  using (bucket_id = 'media' and (select public.is_admin()))
  with check (bucket_id = 'media' and (select public.is_admin()));

create policy "Admin can delete media"
  on storage.objects for delete
  to authenticated
  using (bucket_id = 'media' and (select public.is_admin()));
