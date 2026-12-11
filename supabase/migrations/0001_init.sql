-- ReelChair initial schema.
-- Privacy is enforced in the database with row-level security (RLS).
-- There is deliberately no complexion / skin-tone column anywhere.

create extension if not exists "pgcrypto";

-- ---------- enums ----------
create type user_role as enum ('artist', 'filmmaker', 'admin');
create type gender as enum ('female', 'male', 'non_binary', 'any');
create type proficiency as enum ('native', 'fluent', 'conversational', 'basic');
create type experience_level as enum ('fresher', 'experienced');
create type experience_pref as enum ('fresher', 'experienced', 'either');
create type body_type as enum ('slim', 'lean', 'athletic', 'average', 'heavy');
create type project_type as enum ('feature_film', 'tv_serial', 'web_series', 'short_film', 'advertisement', 'music_video', 'theatre');
create type project_status as enum ('announced', 'casting', 'pre_production', 'shooting', 'post_production', 'released');
create type application_status as enum ('applied', 'viewed', 'shortlisted', 'invited', 'audition', 'selected', 'not_selected', 'withdrawn');
create type media_kind as enum ('photo', 'intro_video', 'audition', 'performance', 'dance', 'singing', 'comedy');
create type visibility as enum ('public', 'verified_only', 'hidden');
create type moderation as enum ('pending', 'approved', 'rejected');
create type org_type as enum ('production_house', 'studio', 'agency', 'independent');

-- ---------- users ----------
create table profiles (
  id uuid primary key references auth.users (id) on delete cascade,
  role user_role not null default 'artist',
  display_name text not null,
  locale text not null default 'kn',
  suspended boolean not null default false,
  created_at timestamptz not null default now()
);

create or replace function is_admin() returns boolean language sql stable security definer set search_path = public as $$
  select exists (select 1 from profiles where id = auth.uid() and role = 'admin' and not suspended);
$$;

-- ---------- organisations ----------
create table organisations (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  name_kn text,
  type org_type not null default 'production_house',
  city text not null,
  about text not null default '',
  founded_year int,
  past_projects text[] not null default '{}',
  verification_status moderation not null default 'pending',
  verification_documents jsonb not null default '[]', -- storage paths, visible to admins only
  created_at timestamptz not null default now()
);

create table org_members (
  org_id uuid references organisations (id) on delete cascade,
  user_id uuid references profiles (id) on delete cascade,
  member_role text not null default 'casting_director', -- owner | casting_director | assistant
  primary key (org_id, user_id)
);

create or replace function is_org_member(o uuid) returns boolean language sql stable security definer set search_path = public as $$
  select exists (select 1 from org_members where org_id = o and user_id = auth.uid());
$$;

create or replace function is_verified_filmmaker() returns boolean language sql stable security definer set search_path = public as $$
  select exists (
    select 1 from org_members m join organisations o on o.id = m.org_id
    where m.user_id = auth.uid() and o.verification_status = 'approved'
  );
$$;

-- ---------- artists ----------
create table artist_profiles (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null unique references profiles (id) on delete cascade,
  display_name text not null,
  display_name_kn text,
  date_of_birth date not null,
  gender gender not null,
  city text not null,
  state text not null default 'Karnataka',
  willing_to_travel boolean not null default false,
  height_cm numeric(5,1) not null,
  body_type body_type not null,
  appearance_tags text[] not null default '{}', -- validated against an allow-list in the app
  languages jsonb not null default '[]',        -- [{language, proficiency}]
  skills text[] not null default '{}',
  experience_level experience_level not null default 'fresher',
  credits text[] not null default '{}',
  categories project_type[] not null default '{}',
  available_from date,
  remuneration_note text,
  bio text,
  visibility visibility not null default 'verified_only',
  contact_needs_approval boolean not null default true,
  is_minor boolean not null default false,
  created_at timestamptz not null default now()
);

-- Contact details live apart from the profile so they can be locked down separately.
create table artist_contacts (
  artist_id uuid primary key references artist_profiles (id) on delete cascade,
  phone text,
  email text
);

create table guardians (
  guardian_user_id uuid references profiles (id) on delete cascade,
  artist_id uuid references artist_profiles (id) on delete cascade,
  relation text not null,
  verified_at timestamptz,
  primary key (guardian_user_id, artist_id)
);

create table media (
  id uuid primary key default gen_random_uuid(),
  artist_id uuid not null references artist_profiles (id) on delete cascade,
  kind media_kind not null,
  title text not null default '',
  storage_path text,       -- photos: Supabase Storage (private bucket, signed URLs)
  playback_id text,        -- videos: streaming provider id
  duration_sec int,
  is_private boolean not null default false,
  moderation moderation not null default 'pending',
  created_at timestamptz not null default now()
);

-- ---------- projects & characters ----------
create table projects (
  id uuid primary key default gen_random_uuid(),
  org_id uuid not null references organisations (id) on delete cascade,
  title text not null,
  title_kn text,
  type project_type not null,
  director text not null default '',
  genre text not null default '',
  language text not null default 'Kannada',
  description text not null default '',
  shoot_start date,
  shoot_end date,
  locations text[] not null default '{}',
  status project_status not null default 'announced',
  poster_path text,
  moderation moderation not null default 'pending',
  created_at timestamptz not null default now()
);

create table characters (
  id uuid primary key default gen_random_uuid(),
  project_id uuid not null references projects (id) on delete cascade,
  name text not null,
  description text not null default '',
  gender gender,
  age_min int, age_max int,
  height_min_cm numeric(5,1), height_max_cm numeric(5,1),
  body_types body_type[] not null default '{}',
  appearance_tags text[] not null default '{}',
  languages text[] not null default '{}',
  skills text[] not null default '{}',
  experience_pref experience_pref not null default 'either',
  shoot_city text, shoot_state text,
  shoot_dates text,
  remuneration text,
  audition_instructions text not null default '',
  deadline date not null,
  weights jsonb,                          -- optional overrides of default requirement weights
  important text[] not null default '{}', -- requirement keys flagged as important
  minor_role boolean not null default false,
  created_at timestamptz not null default now(),
  constraint age_range check (age_min is null or age_max is null or age_min <= age_max)
);

-- ---------- applications & auditions ----------
create table applications (
  id uuid primary key default gen_random_uuid(),
  character_id uuid not null references characters (id) on delete cascade,
  artist_id uuid not null references artist_profiles (id) on delete cascade,
  media_ids uuid[] not null default '{}',
  note text,
  status application_status not null default 'applied',
  round int not null default 0,
  match_snapshot int not null default 0,
  guardian_approved_at timestamptz, -- required before a minor's application is visible to the house
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  unique (character_id, artist_id)
);

create table audition_rounds (
  id uuid primary key default gen_random_uuid(),
  character_id uuid not null references characters (id) on delete cascade,
  round_no int not null,
  mode text not null default 'in_person', -- in_person | self_tape | video_call
  venue text,
  starts_at timestamptz
);

create table invitations (
  id uuid primary key default gen_random_uuid(),
  character_id uuid not null references characters (id) on delete cascade,
  artist_id uuid not null references artist_profiles (id) on delete cascade,
  round_id uuid references audition_rounds (id) on delete set null,
  message text,
  response text, -- going | maybe | declined
  created_at timestamptz not null default now()
);

create table contact_requests (
  id uuid primary key default gen_random_uuid(),
  org_id uuid not null references organisations (id) on delete cascade,
  artist_id uuid not null references artist_profiles (id) on delete cascade,
  status text not null default 'pending', -- pending | approved | declined
  decided_at timestamptz,
  unique (org_id, artist_id)
);

-- ---------- social, notifications, safety ----------
create table follows (
  user_id uuid references profiles (id) on delete cascade,
  target_type text not null, -- organisation | project | artist
  target_id uuid not null,
  created_at timestamptz not null default now(),
  primary key (user_id, target_type, target_id)
);

create table saves (
  user_id uuid references profiles (id) on delete cascade,
  character_id uuid references characters (id) on delete cascade,
  primary key (user_id, character_id)
);

create table notifications (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references profiles (id) on delete cascade,
  kind text not null,
  text text not null,
  href text,
  read_at timestamptz,
  created_at timestamptz not null default now()
);

create table reports (
  id uuid primary key default gen_random_uuid(),
  reporter_id uuid not null references profiles (id) on delete cascade,
  target_type text not null, -- artist | organisation | project | character | media | message
  target_id uuid not null,
  reason text not null,      -- fake_audition | payment_demand | harassment | inappropriate_media | other
  details text,
  status text not null default 'open',
  admin_notes text,
  created_at timestamptz not null default now()
);

create table blocks (
  user_id uuid references profiles (id) on delete cascade,
  blocked_user_id uuid references profiles (id) on delete cascade,
  primary key (user_id, blocked_user_id)
);

create table audit_log (
  id bigint generated always as identity primary key,
  actor_id uuid,
  action text not null,
  target text,
  at timestamptz not null default now()
);

-- ---------- row-level security ----------
alter table profiles enable row level security;
alter table organisations enable row level security;
alter table org_members enable row level security;
alter table artist_profiles enable row level security;
alter table artist_contacts enable row level security;
alter table guardians enable row level security;
alter table media enable row level security;
alter table projects enable row level security;
alter table characters enable row level security;
alter table applications enable row level security;
alter table audition_rounds enable row level security;
alter table invitations enable row level security;
alter table contact_requests enable row level security;
alter table follows enable row level security;
alter table saves enable row level security;
alter table notifications enable row level security;
alter table reports enable row level security;
alter table blocks enable row level security;
alter table audit_log enable row level security;

create or replace function owns_artist(a uuid) returns boolean language sql stable security definer set search_path = public as $$
  select exists (select 1 from artist_profiles where id = a and user_id = auth.uid())
      or exists (select 1 from guardians where artist_id = a and guardian_user_id = auth.uid());
$$;

-- profiles
create policy "own profile" on profiles for all using (id = auth.uid() or is_admin()) with check (id = auth.uid() or is_admin());

-- organisations: everyone sees verified houses; members and admins see their own; documents column is filtered in the API
create policy "read orgs" on organisations for select using (verification_status = 'approved' or is_org_member(id) or is_admin());
create policy "members edit org" on organisations for update using (is_org_member(id) or is_admin());
create policy "create org" on organisations for insert with check (auth.uid() is not null);
create policy "read members" on org_members for select using (is_org_member(org_id) or is_admin());

-- artist profiles: owner/guardian always; verified filmmakers for public + verified_only; public profiles for everyone; minors never public
create policy "read artist" on artist_profiles for select using (
  owns_artist(id) or is_admin()
  or (visibility = 'public' and not is_minor)
  or (visibility in ('public', 'verified_only') and is_verified_filmmaker())
);
create policy "write own artist" on artist_profiles for all using (owns_artist(id) or is_admin()) with check (owns_artist(id) or is_admin());

-- contacts: owner, or an org whose contact request the artist approved
create policy "read contact" on artist_contacts for select using (
  owns_artist(artist_id) or is_admin()
  or exists (select 1 from contact_requests r where r.artist_id = artist_contacts.artist_id and r.status = 'approved' and is_org_member(r.org_id))
);
create policy "write contact" on artist_contacts for all using (owns_artist(artist_id)) with check (owns_artist(artist_id));

create policy "guardian rows" on guardians for select using (guardian_user_id = auth.uid() or is_admin());

-- media: owner always; others only approved, non-private media of a profile they can read
create policy "read media" on media for select using (
  owns_artist(artist_id) or is_admin()
  or (not is_private and moderation = 'approved' and exists (select 1 from artist_profiles a where a.id = media.artist_id))
);
create policy "write media" on media for all using (owns_artist(artist_id)) with check (owns_artist(artist_id));

-- projects & characters: public once approved; members of the house see and edit their own
create policy "read projects" on projects for select using (moderation = 'approved' or is_org_member(org_id) or is_admin());
create policy "write projects" on projects for all using (is_org_member(org_id) or is_admin()) with check (is_org_member(org_id) and is_verified_filmmaker() or is_admin());
create policy "read characters" on characters for select using (
  exists (select 1 from projects p where p.id = project_id and (p.moderation = 'approved' or is_org_member(p.org_id) or is_admin()))
);
create policy "write characters" on characters for all using (
  exists (select 1 from projects p where p.id = project_id and (is_org_member(p.org_id) or is_admin()))
) with check (
  exists (select 1 from projects p where p.id = project_id and (is_org_member(p.org_id) or is_admin()))
);

-- applications: the artist (or guardian) and the house that owns the role
create policy "artist applications" on applications for all using (owns_artist(artist_id)) with check (owns_artist(artist_id));
create policy "house reads applications" on applications for select using (
  exists (select 1 from characters c join projects p on p.id = c.project_id where c.id = character_id and is_org_member(p.org_id))
  and (guardian_approved_at is not null or not exists (select 1 from artist_profiles a where a.id = artist_id and a.is_minor))
);
create policy "house updates applications" on applications for update using (
  exists (select 1 from characters c join projects p on p.id = c.project_id where c.id = character_id and is_org_member(p.org_id))
);

create policy "rounds" on audition_rounds for all using (
  exists (select 1 from characters c join projects p on p.id = c.project_id where c.id = character_id and is_org_member(p.org_id))
);
create policy "read rounds" on audition_rounds for select using (true);

create policy "invitations artist" on invitations for select using (owns_artist(artist_id));
create policy "invitations artist respond" on invitations for update using (owns_artist(artist_id));
create policy "invitations house" on invitations for all using (
  exists (select 1 from characters c join projects p on p.id = c.project_id where c.id = character_id and is_org_member(p.org_id))
);

create policy "contact requests" on contact_requests for all using (owns_artist(artist_id) or is_org_member(org_id) or is_admin());

create policy "own follows" on follows for all using (user_id = auth.uid()) with check (user_id = auth.uid());
create policy "own saves" on saves for all using (user_id = auth.uid()) with check (user_id = auth.uid());
create policy "own notifications" on notifications for all using (user_id = auth.uid());
create policy "file reports" on reports for insert with check (reporter_id = auth.uid());
create policy "read reports" on reports for select using (reporter_id = auth.uid() or is_admin());
create policy "admin reports" on reports for update using (is_admin());
create policy "own blocks" on blocks for all using (user_id = auth.uid()) with check (user_id = auth.uid());
create policy "admin audit" on audit_log for select using (is_admin());

create index on characters (deadline);
create index on applications (character_id, status);
create index on artist_profiles (city);
create index on notifications (user_id, created_at desc);
