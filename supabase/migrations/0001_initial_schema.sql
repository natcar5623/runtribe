-- RunTribe initial schema
-- Tables, indexes, RLS policies, and triggers for the MVP feature set.
--
-- Ordering:
--   1. Extensions
--   2. Helper functions (updated_at, handle_new_user)
--   3. Tables (in dependency order)
--   4. Indexes
--   5. Counter triggers (member_count, attendee_count, like_count, etc.)
--   6. RLS policies

------------------------------------------------------------
-- 1. Extensions
------------------------------------------------------------
create extension if not exists pgcrypto;

------------------------------------------------------------
-- 2. Helper functions
------------------------------------------------------------

-- Generic updated_at trigger
create or replace function public.set_updated_at()
returns trigger
language plpgsql
as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

-- Auth hook: when a new auth.users row appears, create a matching public.users
-- profile row and an empty credibility_scores row. Handle is derived from the
-- email local-part + a short random suffix and can be changed later.
create or replace function public.handle_new_user()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
declare
  base_handle text;
  final_handle text;
  suffix text;
begin
  base_handle := lower(regexp_replace(split_part(new.email, '@', 1), '[^a-z0-9_]', '', 'g'));
  if base_handle is null or length(base_handle) < 3 then
    base_handle := 'runner';
  end if;
  suffix := substr(encode(gen_random_bytes(3), 'hex'), 1, 5);
  final_handle := base_handle || '_' || suffix;

  insert into public.users (id, handle, display_name)
  values (new.id, final_handle, coalesce(new.raw_user_meta_data->>'display_name', base_handle));

  insert into public.credibility_scores (user_id) values (new.id);

  return new;
end;
$$;

------------------------------------------------------------
-- 3. Tables
------------------------------------------------------------

-- Users (profile extension of auth.users)
create table public.users (
  id uuid primary key references auth.users(id) on delete cascade,
  handle text unique not null check (char_length(handle) between 3 and 30),
  display_name text not null,
  bio text,
  avatar_url text,
  cover_image_url text,
  city text,
  pace_level text check (pace_level in ('casual','moderate','fast','elite')),
  pace_seconds_per_mile int,
  onboarded_at timestamptz,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create trigger users_updated_at
  before update on public.users
  for each row execute function public.set_updated_at();

-- Wire the auth hook
drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created
  after insert on auth.users
  for each row execute function public.handle_new_user();

-- Follows (user → user)
create table public.follows (
  follower_id uuid not null references public.users(id) on delete cascade,
  following_id uuid not null references public.users(id) on delete cascade,
  created_at timestamptz not null default now(),
  primary key (follower_id, following_id),
  check (follower_id <> following_id)
);

-- Tribes (run clubs)
create table public.tribes (
  id uuid primary key default gen_random_uuid(),
  slug text unique not null check (char_length(slug) between 3 and 40),
  name text not null,
  description text,
  city text,
  avatar_url text,
  cover_image_url text,
  created_by uuid not null references public.users(id),
  member_count int not null default 0,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create trigger tribes_updated_at
  before update on public.tribes
  for each row execute function public.set_updated_at();

-- Tribe membership. Being in this table means you follow the tribe's feed.
create table public.tribe_members (
  tribe_id uuid not null references public.tribes(id) on delete cascade,
  user_id uuid not null references public.users(id) on delete cascade,
  role text not null default 'member' check (role in ('member','admin','founder')),
  joined_at timestamptz not null default now(),
  primary key (tribe_id, user_id)
);

-- Recurring runs (defined before events because events can reference them)
create table public.recurring_runs (
  id uuid primary key default gen_random_uuid(),
  tribe_id uuid not null references public.tribes(id) on delete cascade,
  title text not null,
  description text,
  day_of_week smallint not null check (day_of_week between 0 and 6), -- 0=Sunday
  start_time time not null,
  location_name text,
  location_address text,
  location_lat numeric(9,6),
  location_lng numeric(9,6),
  distance_miles numeric(6,2),
  pace_level text,
  created_by uuid not null references public.users(id),
  created_at timestamptz not null default now()
);

-- Events (one-off or materialised recurring)
create table public.events (
  id uuid primary key default gen_random_uuid(),
  tribe_id uuid references public.tribes(id) on delete cascade,
  recurring_run_id uuid references public.recurring_runs(id) on delete set null,
  title text not null,
  description text,
  starts_at timestamptz not null,
  ends_at timestamptz,
  location_name text,
  location_address text,
  location_lat numeric(9,6),
  location_lng numeric(9,6),
  distance_miles numeric(6,2),
  pace_level text check (pace_level in ('any','casual','moderate','fast','elite')),
  cover_image_url text,
  created_by uuid not null references public.users(id),
  attendee_count int not null default 0,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create trigger events_updated_at
  before update on public.events
  for each row execute function public.set_updated_at();

-- Event RSVPs
create table public.event_attendees (
  event_id uuid not null references public.events(id) on delete cascade,
  user_id uuid not null references public.users(id) on delete cascade,
  rsvp_status text not null default 'going' check (rsvp_status in ('going','maybe','cant_go')),
  rsvped_at timestamptz not null default now(),
  primary key (event_id, user_id)
);

-- Run logs (an individual run; may or may not be attached to an event/post)
create table public.run_logs (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.users(id) on delete cascade,
  event_id uuid references public.events(id) on delete set null,
  distance_miles numeric(6,2) not null check (distance_miles > 0),
  duration_seconds int not null check (duration_seconds > 0),
  pace_seconds_per_mile int generated always as
    (case when distance_miles > 0 then (duration_seconds / distance_miles)::int else null end) stored,
  route_polyline text,           -- encoded polyline for later map rendering
  notes text,
  ran_at timestamptz not null default now(),
  created_at timestamptz not null default now()
);

-- Posts (all content on the feed)
create table public.posts (
  id uuid primary key default gen_random_uuid(),
  author_id uuid not null references public.users(id) on delete cascade,
  tribe_id uuid references public.tribes(id) on delete cascade, -- null = personal post
  post_type text not null check (post_type in (
    'run_recap','photo','milestone','event_announcement','welcome','text'
  )),
  body text,
  media_urls text[] not null default '{}',
  run_log_id uuid references public.run_logs(id) on delete set null,
  event_id uuid references public.events(id) on delete set null,
  like_count int not null default 0,
  comment_count int not null default 0,
  created_at timestamptz not null default now()
);

-- Likes
create table public.post_likes (
  post_id uuid not null references public.posts(id) on delete cascade,
  user_id uuid not null references public.users(id) on delete cascade,
  created_at timestamptz not null default now(),
  primary key (post_id, user_id)
);

-- Comments
create table public.post_comments (
  id uuid primary key default gen_random_uuid(),
  post_id uuid not null references public.posts(id) on delete cascade,
  author_id uuid not null references public.users(id) on delete cascade,
  body text not null check (char_length(body) between 1 and 2000),
  created_at timestamptz not null default now()
);

-- Credibility stats (one row per user, auto-created by handle_new_user)
create table public.credibility_scores (
  user_id uuid primary key references public.users(id) on delete cascade,
  consistency_streak_days int not null default 0,
  longest_streak_days int not null default 0,
  total_miles numeric(10,2) not null default 0,
  total_runs int not null default 0,
  tribes_count int not null default 0,
  events_attended_count int not null default 0,
  last_run_at timestamptz,
  updated_at timestamptz not null default now()
);
create trigger credibility_scores_updated_at
  before update on public.credibility_scores
  for each row execute function public.set_updated_at();

-- Badges
create table public.badges (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.users(id) on delete cascade,
  badge_type text not null,
  metadata jsonb,
  earned_at timestamptz not null default now()
);
create unique index badges_user_type_unique
  on public.badges (user_id, badge_type)
  where metadata is null;

-- Notifications
create table public.notifications (
  id uuid primary key default gen_random_uuid(),
  recipient_id uuid not null references public.users(id) on delete cascade,
  actor_id uuid references public.users(id) on delete set null,
  type text not null check (type in (
    'follow','like','comment','tribe_invite','tribe_accepted',
    'event_invite','event_rsvp','event_reminder','badge_earned','mention'
  )),
  payload jsonb,
  read_at timestamptz,
  created_at timestamptz not null default now()
);

-- Tribe group chat messages
create table public.messages (
  id uuid primary key default gen_random_uuid(),
  tribe_id uuid not null references public.tribes(id) on delete cascade,
  author_id uuid not null references public.users(id) on delete cascade,
  body text not null check (char_length(body) between 1 and 4000),
  created_at timestamptz not null default now()
);

------------------------------------------------------------
-- 4. Indexes (read paths)
------------------------------------------------------------
create index follows_following_idx on public.follows (following_id);
create index tribes_city_idx on public.tribes (city);
create index tribe_members_user_idx on public.tribe_members (user_id);
create index events_starts_at_idx on public.events (starts_at);
create index events_tribe_starts_idx on public.events (tribe_id, starts_at);
create index events_city_idx on public.events (location_name); -- coarse; replace w/ geo index later
create index event_attendees_user_idx on public.event_attendees (user_id);
create index run_logs_user_ran_at_idx on public.run_logs (user_id, ran_at desc);
create index posts_author_created_idx on public.posts (author_id, created_at desc);
create index posts_tribe_created_idx on public.posts (tribe_id, created_at desc);
create index post_comments_post_idx on public.post_comments (post_id, created_at);
create index notifications_recipient_idx on public.notifications (recipient_id, created_at desc);
create index messages_tribe_created_idx on public.messages (tribe_id, created_at desc);

------------------------------------------------------------
-- 5. Counter triggers
------------------------------------------------------------

-- tribes.member_count
create or replace function public.tribe_member_count_trigger()
returns trigger language plpgsql as $$
begin
  if tg_op = 'INSERT' then
    update public.tribes set member_count = member_count + 1 where id = new.tribe_id;
    update public.credibility_scores set tribes_count = tribes_count + 1 where user_id = new.user_id;
  elsif tg_op = 'DELETE' then
    update public.tribes set member_count = greatest(member_count - 1, 0) where id = old.tribe_id;
    update public.credibility_scores set tribes_count = greatest(tribes_count - 1, 0) where user_id = old.user_id;
  end if;
  return null;
end;
$$;
create trigger tribe_members_count
  after insert or delete on public.tribe_members
  for each row execute function public.tribe_member_count_trigger();

-- events.attendee_count + credibility events_attended_count
create or replace function public.event_attendee_count_trigger()
returns trigger language plpgsql as $$
begin
  if tg_op = 'INSERT' and new.rsvp_status = 'going' then
    update public.events set attendee_count = attendee_count + 1 where id = new.event_id;
    update public.credibility_scores set events_attended_count = events_attended_count + 1 where user_id = new.user_id;
  elsif tg_op = 'DELETE' and old.rsvp_status = 'going' then
    update public.events set attendee_count = greatest(attendee_count - 1, 0) where id = old.event_id;
    update public.credibility_scores set events_attended_count = greatest(events_attended_count - 1, 0) where user_id = old.user_id;
  elsif tg_op = 'UPDATE' then
    if old.rsvp_status = 'going' and new.rsvp_status <> 'going' then
      update public.events set attendee_count = greatest(attendee_count - 1, 0) where id = new.event_id;
      update public.credibility_scores set events_attended_count = greatest(events_attended_count - 1, 0) where user_id = new.user_id;
    elsif old.rsvp_status <> 'going' and new.rsvp_status = 'going' then
      update public.events set attendee_count = attendee_count + 1 where id = new.event_id;
      update public.credibility_scores set events_attended_count = events_attended_count + 1 where user_id = new.user_id;
    end if;
  end if;
  return null;
end;
$$;
create trigger event_attendees_count
  after insert or update or delete on public.event_attendees
  for each row execute function public.event_attendee_count_trigger();

-- posts.like_count
create or replace function public.post_like_count_trigger()
returns trigger language plpgsql as $$
begin
  if tg_op = 'INSERT' then
    update public.posts set like_count = like_count + 1 where id = new.post_id;
  elsif tg_op = 'DELETE' then
    update public.posts set like_count = greatest(like_count - 1, 0) where id = old.post_id;
  end if;
  return null;
end;
$$;
create trigger post_likes_count
  after insert or delete on public.post_likes
  for each row execute function public.post_like_count_trigger();

-- posts.comment_count
create or replace function public.post_comment_count_trigger()
returns trigger language plpgsql as $$
begin
  if tg_op = 'INSERT' then
    update public.posts set comment_count = comment_count + 1 where id = new.post_id;
  elsif tg_op = 'DELETE' then
    update public.posts set comment_count = greatest(comment_count - 1, 0) where id = old.post_id;
  end if;
  return null;
end;
$$;
create trigger post_comments_count
  after insert or delete on public.post_comments
  for each row execute function public.post_comment_count_trigger();

-- credibility stats on run_logs (total miles, total runs, last_run_at)
-- NOTE: streak logic (consecutive-day computation) is non-trivial and is
-- intentionally not done here — see CLAUDE.md "Things to revisit".
create or replace function public.run_log_stats_trigger()
returns trigger language plpgsql as $$
begin
  if tg_op = 'INSERT' then
    update public.credibility_scores
      set total_miles = total_miles + new.distance_miles,
          total_runs = total_runs + 1,
          last_run_at = greatest(coalesce(last_run_at, '-infinity'::timestamptz), new.ran_at)
      where user_id = new.user_id;
  elsif tg_op = 'DELETE' then
    update public.credibility_scores
      set total_miles = greatest(total_miles - old.distance_miles, 0),
          total_runs = greatest(total_runs - 1, 0)
      where user_id = old.user_id;
  end if;
  return null;
end;
$$;
create trigger run_logs_stats
  after insert or delete on public.run_logs
  for each row execute function public.run_log_stats_trigger();

-- Auto-add tribe creator as founder
create or replace function public.tribe_creator_as_founder()
returns trigger language plpgsql as $$
begin
  insert into public.tribe_members (tribe_id, user_id, role)
  values (new.id, new.created_by, 'founder')
  on conflict do nothing;
  return null;
end;
$$;
create trigger tribes_add_founder
  after insert on public.tribes
  for each row execute function public.tribe_creator_as_founder();

------------------------------------------------------------
-- 6. Row Level Security
--    All public tables have RLS on. Policies follow:
--      * Profiles / social graph / content:  public read, self-write
--      * Stats & badges:                     public read, service-role write
--      * Notifications:                      recipient read, service-role write
--      * Messages:                           tribe-member read, tribe-member write
------------------------------------------------------------

alter table public.users                enable row level security;
alter table public.follows              enable row level security;
alter table public.tribes               enable row level security;
alter table public.tribe_members        enable row level security;
alter table public.recurring_runs       enable row level security;
alter table public.events               enable row level security;
alter table public.event_attendees      enable row level security;
alter table public.run_logs             enable row level security;
alter table public.posts                enable row level security;
alter table public.post_likes           enable row level security;
alter table public.post_comments        enable row level security;
alter table public.credibility_scores   enable row level security;
alter table public.badges               enable row level security;
alter table public.notifications        enable row level security;
alter table public.messages             enable row level security;

-- users
create policy "users public read"           on public.users       for select using (true);
create policy "users self update"           on public.users       for update using (auth.uid() = id) with check (auth.uid() = id);
-- (insert happens via handle_new_user trigger running as security definer)

-- follows
create policy "follows public read"         on public.follows     for select using (true);
create policy "follows self insert"         on public.follows     for insert with check (auth.uid() = follower_id);
create policy "follows self delete"         on public.follows     for delete using (auth.uid() = follower_id);

-- tribes
create policy "tribes public read"          on public.tribes      for select using (true);
create policy "tribes authenticated create" on public.tribes      for insert with check (auth.uid() = created_by);
create policy "tribes admin update"         on public.tribes      for update using (
  exists (select 1 from public.tribe_members m
          where m.tribe_id = tribes.id and m.user_id = auth.uid() and m.role in ('admin','founder'))
);
create policy "tribes founder delete"       on public.tribes      for delete using (
  exists (select 1 from public.tribe_members m
          where m.tribe_id = tribes.id and m.user_id = auth.uid() and m.role = 'founder')
);

-- tribe_members
create policy "tribe_members public read"   on public.tribe_members for select using (true);
create policy "tribe_members self join"     on public.tribe_members for insert with check (auth.uid() = user_id);
create policy "tribe_members self leave"    on public.tribe_members for delete using (
  auth.uid() = user_id
  or exists (select 1 from public.tribe_members m
             where m.tribe_id = tribe_members.tribe_id and m.user_id = auth.uid() and m.role in ('admin','founder'))
);
create policy "tribe_members admin update"  on public.tribe_members for update using (
  exists (select 1 from public.tribe_members m
          where m.tribe_id = tribe_members.tribe_id and m.user_id = auth.uid() and m.role in ('admin','founder'))
);

-- recurring_runs
create policy "recurring_runs public read"  on public.recurring_runs for select using (true);
create policy "recurring_runs admin write"  on public.recurring_runs for all using (
  exists (select 1 from public.tribe_members m
          where m.tribe_id = recurring_runs.tribe_id and m.user_id = auth.uid() and m.role in ('admin','founder'))
) with check (
  exists (select 1 from public.tribe_members m
          where m.tribe_id = recurring_runs.tribe_id and m.user_id = auth.uid() and m.role in ('admin','founder'))
);

-- events
create policy "events public read"          on public.events      for select using (true);
create policy "events member create"        on public.events      for insert with check (
  auth.uid() = created_by
  and (tribe_id is null
       or exists (select 1 from public.tribe_members m
                  where m.tribe_id = events.tribe_id and m.user_id = auth.uid()))
);
create policy "events creator or admin update" on public.events   for update using (
  auth.uid() = created_by
  or (tribe_id is not null and exists (
        select 1 from public.tribe_members m
        where m.tribe_id = events.tribe_id and m.user_id = auth.uid() and m.role in ('admin','founder')))
);
create policy "events creator or admin delete" on public.events   for delete using (
  auth.uid() = created_by
  or (tribe_id is not null and exists (
        select 1 from public.tribe_members m
        where m.tribe_id = events.tribe_id and m.user_id = auth.uid() and m.role in ('admin','founder')))
);

-- event_attendees
create policy "event_attendees public read" on public.event_attendees for select using (true);
create policy "event_attendees self rsvp"   on public.event_attendees for insert with check (auth.uid() = user_id);
create policy "event_attendees self update" on public.event_attendees for update using (auth.uid() = user_id);
create policy "event_attendees self delete" on public.event_attendees for delete using (auth.uid() = user_id);

-- run_logs
create policy "run_logs public read"        on public.run_logs    for select using (true);
create policy "run_logs self insert"        on public.run_logs    for insert with check (auth.uid() = user_id);
create policy "run_logs self update"        on public.run_logs    for update using (auth.uid() = user_id);
create policy "run_logs self delete"        on public.run_logs    for delete using (auth.uid() = user_id);

-- posts
create policy "posts public read"           on public.posts       for select using (true);
create policy "posts author insert"         on public.posts       for insert with check (
  auth.uid() = author_id
  and (tribe_id is null
       or exists (select 1 from public.tribe_members m
                  where m.tribe_id = posts.tribe_id and m.user_id = auth.uid()))
);
create policy "posts author update"         on public.posts       for update using (auth.uid() = author_id);
create policy "posts author delete"         on public.posts       for delete using (auth.uid() = author_id);

-- post_likes
create policy "post_likes public read"      on public.post_likes  for select using (true);
create policy "post_likes self insert"      on public.post_likes  for insert with check (auth.uid() = user_id);
create policy "post_likes self delete"      on public.post_likes  for delete using (auth.uid() = user_id);

-- post_comments
create policy "post_comments public read"   on public.post_comments for select using (true);
create policy "post_comments author insert" on public.post_comments for insert with check (auth.uid() = author_id);
create policy "post_comments author update" on public.post_comments for update using (auth.uid() = author_id);
create policy "post_comments author delete" on public.post_comments for delete using (auth.uid() = author_id);

-- credibility_scores (read-only to clients; writes via triggers/service role)
create policy "credibility public read"     on public.credibility_scores for select using (true);

-- badges (read-only to clients; writes via service role)
create policy "badges public read"          on public.badges      for select using (true);

-- notifications (recipient-only)
create policy "notifications recipient read"   on public.notifications for select using (auth.uid() = recipient_id);
create policy "notifications recipient update" on public.notifications for update using (auth.uid() = recipient_id);

-- messages (tribe members only)
create policy "messages member read" on public.messages for select using (
  exists (select 1 from public.tribe_members m
          where m.tribe_id = messages.tribe_id and m.user_id = auth.uid())
);
create policy "messages member send" on public.messages for insert with check (
  auth.uid() = author_id
  and exists (select 1 from public.tribe_members m
              where m.tribe_id = messages.tribe_id and m.user_id = auth.uid())
);
create policy "messages author update" on public.messages for update using (auth.uid() = author_id);
create policy "messages author delete" on public.messages for delete using (auth.uid() = author_id);
