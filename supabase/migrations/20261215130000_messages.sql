-- =====================================================================
-- "Reach out" letters: visitors can SEND a letter; only you can READ them.
--
-- How to run: Supabase dashboard > SQL Editor > New query > paste this
-- whole file > Run. Run it after the portfolio schema file.
--
-- Security model
--   * Visitors never touch the table directly. They can only call
--     public.send_message(), which validates the letter, drops obvious
--     bots, rate-limits, and inserts it.
--   * Only admins (public.admins) can list, mark read, or delete letters.
-- =====================================================================

create table public.messages (
  id          uuid primary key default gen_random_uuid(),
  created_at  timestamptz not null default now(),
  name        text not null check (char_length(name) between 1 and 100),
  email       text check (email is null or (char_length(email) <= 200 and email ~* '^[^@\s]+@[^@\s]+\.[^@\s]+$')),
  kind        text not null check (kind in ('idea', 'request', 'feedback', 'hello', 'other')),
  body        text not null check (char_length(body) between 10 and 5000),
  read        boolean not null default false
);

create index messages_created_at_idx on public.messages (created_at desc);

alter table public.messages enable row level security;

-- No direct access for visitors at all; admins read/update/delete through RLS.
revoke all on table public.messages from anon, authenticated;
grant select, update, delete on table public.messages to authenticated;

create policy "Admin can read letters"
  on public.messages for select
  to authenticated
  using ((select public.is_admin()));

create policy "Admin can mark letters read"
  on public.messages for update
  to authenticated
  using ((select public.is_admin()))
  with check ((select public.is_admin()));

create policy "Admin can delete letters"
  on public.messages for delete
  to authenticated
  using ((select public.is_admin()));


-- ---------------------------------------------------------------------
-- The only way in for visitors.
--   p_website : hidden "honeypot" field. People never see it; bots fill it.
--   p_elapsed_ms : time spent on the form. Under 3 seconds is a bot.
-- Bots get a normal-looking success so they don't learn what tripped them.
-- ---------------------------------------------------------------------
create or replace function public.send_message(
  p_name       text,
  p_email      text,
  p_kind       text,
  p_body       text,
  p_website    text default '',
  p_elapsed_ms integer default 0
)
returns void
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_name  text := btrim(coalesce(p_name, ''));
  v_email text := nullif(lower(btrim(coalesce(p_email, ''))), '');
  v_body  text := btrim(coalesce(p_body, ''));
begin
  -- Silently drop obvious bots.
  if coalesce(p_website, '') <> '' or coalesce(p_elapsed_ms, 0) < 3000 then
    return;
  end if;

  if char_length(v_name) < 1 or char_length(v_name) > 100 then
    raise exception 'Please add your name (up to 100 characters).' using errcode = 'P0001';
  end if;
  if v_email is not null and (char_length(v_email) > 200 or v_email !~* '^[^@\s]+@[^@\s]+\.[^@\s]+$') then
    raise exception 'That email address doesn''t look right.' using errcode = 'P0001';
  end if;
  if p_kind not in ('idea', 'request', 'feedback', 'hello', 'other') then
    raise exception 'Please pick what your letter is about.' using errcode = 'P0001';
  end if;
  if char_length(v_body) < 10 or char_length(v_body) > 5000 then
    raise exception 'Letters need between 10 and 5,000 characters.' using errcode = 'P0001';
  end if;

  -- Rate limits: protect the inbox from floods.
  if (select count(*) from public.messages where created_at > now() - interval '1 hour') >= 30 then
    raise exception 'Lots of letters right now. Please try again in an hour.' using errcode = 'P0001';
  end if;
  if v_email is not null and
     (select count(*) from public.messages where email = v_email and created_at > now() - interval '1 hour') >= 3 then
    raise exception 'You''ve sent a few letters already. Please try again later.' using errcode = 'P0001';
  end if;

  insert into public.messages (name, email, kind, body)
  values (v_name, v_email, p_kind, v_body);
end;
$$;

revoke all on function public.send_message(text, text, text, text, text, integer) from public;
grant execute on function public.send_message(text, text, text, text, text, integer) to anon, authenticated;
