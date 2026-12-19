-- =====================================================================
-- Tunik — initial schema (Release 1 deliverable, connected in Release 2)
-- PostgreSQL 15 + PostGIS on Supabase.
-- Run with:  supabase db push   (or paste into the SQL editor)
-- =====================================================================

create extension if not exists postgis;

-- ---------- Enums ----------------------------------------------------
create type public.app_role       as enum ('user', 'moderator', 'admin', 'super_admin');
create type public.agency_role    as enum ('owner', 'agent');
create type public.deal_type      as enum ('sale', 'rent', 'daily');
create type public.property_type  as enum ('apartment', 'house', 'land', 'commercial', 'garage');
create type public.building_type  as enum ('stone', 'monolith', 'panel', 'brick');
create type public.condition_type as enum ('designer', 'renovated', 'good', 'needs_renovation', 'white_frame');
create type public.listing_status as enum ('draft', 'pending_review', 'active', 'paused', 'rejected', 'expired', 'sold', 'rented', 'removed');
create type public.currency_code  as enum ('AMD', 'USD');
create type public.lang_code      as enum ('hy', 'en', 'ru');
create type public.lead_status    as enum ('new', 'contacted', 'viewing_booked', 'closed', 'lost');
create type public.payment_status as enum ('pending', 'succeeded', 'failed', 'refunded');
create type public.report_status  as enum ('open', 'resolved_kept', 'resolved_removed');

-- ---------- Users & profiles -----------------------------------------
-- auth.users is managed by Supabase Auth. profiles holds public data + role.
create table public.profiles (
  id            uuid primary key references auth.users(id) on delete cascade,
  full_name     text not null default '',
  phone         text,
  phone_verified boolean not null default false,
  preferred_lang public.lang_code not null default 'hy',
  role          public.app_role not null default 'user',
  avatar_path   text,
  created_at    timestamptz not null default now()
);

-- ---------- Agencies --------------------------------------------------
create table public.agencies (
  id          uuid primary key default gen_random_uuid(),
  slug        text unique not null,
  name        text not null,
  about       jsonb not null default '{}'::jsonb,      -- {"hy": "...", "en": "...", "ru": "..."}
  phone       text,
  email       text,
  address     jsonb not null default '{}'::jsonb,
  logo_path   text,
  verified_at timestamptz,                               -- set by admins only
  founded     int,
  created_at  timestamptz not null default now()
);

create table public.agency_members (
  agency_id uuid references public.agencies(id) on delete cascade,
  user_id   uuid references public.profiles(id) on delete cascade,
  role      public.agency_role not null default 'agent',
  joined_at timestamptz not null default now(),
  left_at   timestamptz,
  primary key (agency_id, user_id)
);

-- ---------- Locations: region → city → district → street -------------
create table public.locations (
  id        bigserial primary key,
  parent_id bigint references public.locations(id) on delete restrict,
  kind      text not null check (kind in ('region', 'city', 'district', 'street')),
  slug      text not null,
  name      jsonb not null,                              -- localized
  intro     jsonb not null default '{}'::jsonb,
  center    geography(point, 4326),
  boundary  geography(multipolygon, 4326),
  unique (parent_id, slug)
);
create index on public.locations using gist (center);

-- ---------- New-build projects (Release 7) ----------------------------
create table public.new_build_projects (
  id          uuid primary key default gen_random_uuid(),
  slug        text unique not null,
  agency_id   uuid references public.agencies(id) on delete set null,
  district_id bigint references public.locations(id),
  name        jsonb not null,
  description jsonb not null default '{}'::jsonb,
  completion  date,
  location    geography(point, 4326),
  created_at  timestamptz not null default now()
);

-- ---------- Listings --------------------------------------------------
create table public.listings (
  id              bigint generated always as identity (start with 100000) primary key,
  owner_id        uuid not null references public.profiles(id) on delete cascade,  -- who created it
  agency_id       uuid references public.agencies(id) on delete set null,          -- if published by an agency
  agent_id        uuid references public.profiles(id) on delete set null,          -- responsible agent
  project_id      uuid references public.new_build_projects(id) on delete set null,
  deal            public.deal_type not null,
  type            public.property_type not null,
  status          public.listing_status not null default 'draft',
  city_id         bigint not null references public.locations(id),
  district_id     bigint references public.locations(id),
  street_id       bigint references public.locations(id),
  address_detail  text,                                  -- building/apartment; never public unless show_exact_address
  location        geography(point, 4326) not null,       -- exact point (private)
  approx_location geography(point, 4326) not null,       -- offset point shown publicly
  show_exact_address boolean not null default false,
  -- Price is stored in the currency the owner entered, plus a normalized USD value for filtering/sorting
  price           numeric(14, 2) not null check (price > 0),
  currency        public.currency_code not null,
  price_usd       numeric(14, 2) not null,               -- recomputed by trigger + nightly job
  area_m2         numeric(8, 2) check (area_m2 > 0),
  land_m2         numeric(10, 2),
  rooms           smallint check (rooms between 0 and 50),
  bedrooms        smallint,
  bathrooms       smallint,
  floor           smallint,
  floors_total    smallint,
  building_type   public.building_type,
  condition       public.condition_type,
  ceiling_height  numeric(3, 2),
  year_built      smallint,
  amenities       text[] not null default '{}',
  video_url       text,
  tour_url        text,
  promoted_until  timestamptz,
  verified_at     timestamptz,
  views           int not null default 0,
  expires_at      timestamptz,                           -- active listings expire after 30 days unless renewed
  rejection_reason text,
  search_text     tsvector,
  created_at      timestamptz not null default now(),
  updated_at      timestamptz not null default now(),
  published_at    timestamptz
);
create index listings_geo_idx     on public.listings using gist (approx_location);
create index listings_filter_idx  on public.listings (status, deal, type, city_id, price_usd);
create index listings_district_idx on public.listings (district_id) where status = 'active';
create index listings_search_idx  on public.listings using gin (search_text);
create index listings_amenities_idx on public.listings using gin (amenities);

-- Localized text lives in its own table so each language can be edited/translated separately
create table public.listing_translations (
  listing_id  bigint references public.listings(id) on delete cascade,
  lang        public.lang_code not null,
  title       text not null check (char_length(title) <= 140),
  description text not null default '' check (char_length(description) <= 5000),
  primary key (listing_id, lang)
);

create table public.listing_photos (
  id          bigserial primary key,
  listing_id  bigint not null references public.listings(id) on delete cascade,
  storage_path text not null,           -- path in the "listing-photos" bucket (EXIF stripped on upload)
  position    smallint not null default 0,
  is_floor_plan boolean not null default false,
  width int, height int,
  phash       text,                     -- perceptual hash for duplicate-photo detection
  created_at  timestamptz not null default now()
);
create index on public.listing_photos (listing_id, position);

create table public.price_history (
  id         bigserial primary key,
  listing_id bigint not null references public.listings(id) on delete cascade,
  price      numeric(14, 2) not null,
  currency   public.currency_code not null,
  price_usd  numeric(14, 2) not null,
  changed_at timestamptz not null default now()
);

-- ---------- Seeker features ------------------------------------------
create table public.saved_listings (
  user_id    uuid references public.profiles(id) on delete cascade,
  listing_id bigint references public.listings(id) on delete cascade,
  created_at timestamptz not null default now(),
  primary key (user_id, listing_id)
);

create table public.saved_searches (
  id          uuid primary key default gen_random_uuid(),
  user_id     uuid not null references public.profiles(id) on delete cascade,
  name        text not null default '',
  query       text not null,              -- the same URL query string the search page uses
  alert_freq  text not null default 'daily' check (alert_freq in ('instant', 'daily', 'weekly', 'off')),
  last_sent_at timestamptz,
  created_at  timestamptz not null default now()
);

create table public.inquiries (
  id          uuid primary key default gen_random_uuid(),
  listing_id  bigint not null references public.listings(id) on delete cascade,
  sender_id   uuid references public.profiles(id) on delete set null,
  name        text not null,
  email       text,
  phone       text,
  message     text not null check (char_length(message) <= 2000),
  status      public.lead_status not null default 'new',
  notes       text,
  created_at  timestamptz not null default now()
);

create table public.viewing_requests (
  id          uuid primary key default gen_random_uuid(),
  inquiry_id  uuid not null references public.inquiries(id) on delete cascade,
  proposed_at timestamptz not null,
  confirmed   boolean,
  created_at  timestamptz not null default now()
);

create table public.conversations (
  id          uuid primary key default gen_random_uuid(),
  listing_id  bigint references public.listings(id) on delete set null,
  seeker_id   uuid not null references public.profiles(id) on delete cascade,
  owner_id    uuid not null references public.profiles(id) on delete cascade,
  created_at  timestamptz not null default now(),
  unique (listing_id, seeker_id)
);

create table public.messages (
  id              bigserial primary key,
  conversation_id uuid not null references public.conversations(id) on delete cascade,
  sender_id       uuid not null references public.profiles(id) on delete cascade,
  body            text not null check (char_length(body) <= 4000),
  read_at         timestamptz,
  created_at      timestamptz not null default now()
);

-- ---------- Monetisation ---------------------------------------------
create table public.plans (
  id              text primary key,        -- 'start' | 'pro' | 'business'
  name            jsonb not null,
  price_amd       int not null,            -- server-side source of truth for prices
  listing_limit   int,                     -- null = unlimited
  monthly_credits int not null default 0,
  agent_limit     int not null,
  active          boolean not null default true
);

create table public.subscriptions (
  id          uuid primary key default gen_random_uuid(),
  agency_id   uuid not null references public.agencies(id) on delete cascade,
  plan_id     text not null references public.plans(id),
  status      text not null check (status in ('active', 'past_due', 'cancelled')),
  current_period_end timestamptz not null,
  provider_ref text,
  created_at  timestamptz not null default now()
);

create table public.promotions (
  id          uuid primary key default gen_random_uuid(),
  listing_id  bigint not null references public.listings(id) on delete cascade,
  kind        text not null check (kind in ('top', 'highlight', 'homepage')),
  starts_at   timestamptz not null,
  ends_at     timestamptz not null,
  payment_id  uuid,
  created_at  timestamptz not null default now()
);

create table public.payments (
  id           uuid primary key default gen_random_uuid(),
  payer_id     uuid not null references public.profiles(id),
  agency_id    uuid references public.agencies(id),
  amount_amd   int not null,               -- computed on the server, never sent by the browser
  status       public.payment_status not null default 'pending',
  purpose      text not null,              -- 'promotion' | 'subscription'
  provider     text not null,
  provider_ref text unique,                -- idempotency for webhooks
  created_at   timestamptz not null default now()
);

-- ---------- Trust & safety -------------------------------------------
create table public.reports (
  id          uuid primary key default gen_random_uuid(),
  listing_id  bigint not null references public.listings(id) on delete cascade,
  reporter_id uuid references public.profiles(id) on delete set null,
  reason      text not null check (reason in ('fake', 'sold', 'wrong_info', 'duplicate', 'scam', 'other')),
  details     text,
  status      public.report_status not null default 'open',
  handled_by  uuid references public.profiles(id),
  created_at  timestamptz not null default now()
);

create table public.reviews (
  id          uuid primary key default gen_random_uuid(),
  agency_id   uuid references public.agencies(id) on delete cascade,
  agent_id    uuid references public.profiles(id) on delete cascade,
  author_id   uuid not null references public.profiles(id) on delete cascade,
  rating      smallint not null check (rating between 1 and 5),
  body        text,
  published   boolean not null default false,
  created_at  timestamptz not null default now()
);

create table public.audit_logs (
  id         bigserial primary key,
  actor_id   uuid references public.profiles(id),
  action     text not null,               -- e.g. 'listing.reject', 'agency.verify'
  entity     text not null,
  entity_id  text not null,
  details    jsonb not null default '{}'::jsonb,
  created_at timestamptz not null default now()
);

-- ---------- Platform --------------------------------------------------
create table public.exchange_rates (
  day      date primary key,
  usd_amd  numeric(10, 4) not null,       -- Central Bank of Armenia rate, stored daily by a cron job
  source   text not null default 'cba.am'
);

create table public.notifications (
  id         bigserial primary key,
  user_id    uuid not null references public.profiles(id) on delete cascade,
  kind       text not null,
  payload    jsonb not null default '{}'::jsonb,
  read_at    timestamptz,
  created_at timestamptz not null default now()
);

create table public.blog_posts (
  id           uuid primary key default gen_random_uuid(),
  slug         text unique not null,
  translations jsonb not null,            -- {"hy": {"title","body"}, ...}
  cover_path   text,
  published_at timestamptz,
  created_at   timestamptz not null default now()
);

-- =====================================================================
-- Helper functions (used by RLS policies)
-- =====================================================================
create or replace function public.current_role() returns public.app_role
language sql stable security definer set search_path = public as $$
  select coalesce((select role from public.profiles where id = auth.uid()), 'user'::public.app_role)
$$;

create or replace function public.is_staff() returns boolean
language sql stable as $$ select public.current_role() in ('moderator', 'admin', 'super_admin') $$;

create or replace function public.is_agency_member(a uuid, owner_only boolean default false) returns boolean
language sql stable security definer set search_path = public as $$
  select exists (
    select 1 from public.agency_members m
    where m.agency_id = a and m.user_id = auth.uid() and m.left_at is null
      and (not owner_only or m.role = 'owner')
  )
$$;

create or replace function public.can_manage_listing(l public.listings) returns boolean
language sql stable as $$
  select l.owner_id = auth.uid()
      or l.agent_id = auth.uid()
      or (l.agency_id is not null and public.is_agency_member(l.agency_id, true))
      or public.is_staff()
$$;

-- Keep price_usd, search_text and price_history consistent on every write
create or replace function public.listings_before_write() returns trigger
language plpgsql as $$
declare rate numeric;
begin
  select usd_amd into rate from public.exchange_rates order by day desc limit 1;
  new.price_usd := case when new.currency = 'USD' then new.price else round(new.price / coalesce(rate, 386), 2) end;
  new.updated_at := now();
  -- Signed-in non-staff users can never set these themselves. Server functions run with the
  -- service role (auth.uid() is null) and moderators/admins are allowed.
  if auth.uid() is not null and not public.is_staff() then
    if tg_op = 'INSERT' then
      new.verified_at := null; new.promoted_until := null; new.status := 'pending_review';
    else
      new.verified_at := old.verified_at; new.promoted_until := old.promoted_until;
      -- any content edit sends an active listing back to moderation
      if old.status = 'active' and new.status = 'active' and (new.price, new.area_m2, new.location) is distinct from (old.price, old.area_m2, old.location) then
        new.status := 'pending_review';
      end if;
      if new.status not in ('draft', 'pending_review', 'paused', 'sold', 'rented', 'active') or (new.status = 'active' and old.status <> 'paused' and old.status <> 'active') then
        new.status := old.status;  -- owners may only pause/resume/close
      end if;
    end if;
  end if;
  return new;
end $$;
create trigger listings_before_write before insert or update on public.listings
  for each row execute function public.listings_before_write();

create or replace function public.listings_price_history() returns trigger
language plpgsql security definer set search_path = public as $$
begin
  if tg_op = 'INSERT' or new.price is distinct from old.price or new.currency is distinct from old.currency then
    insert into public.price_history (listing_id, price, currency, price_usd) values (new.id, new.price, new.currency, new.price_usd);
  end if;
  return new;
end $$;
create trigger listings_price_history after insert or update on public.listings
  for each row execute function public.listings_price_history();

-- =====================================================================
-- Row Level Security — permissions are enforced HERE, not in the UI
-- =====================================================================
alter table public.profiles            enable row level security;
alter table public.agencies            enable row level security;
alter table public.agency_members      enable row level security;
alter table public.locations           enable row level security;
alter table public.new_build_projects  enable row level security;
alter table public.listings            enable row level security;
alter table public.listing_translations enable row level security;
alter table public.listing_photos      enable row level security;
alter table public.price_history       enable row level security;
alter table public.saved_listings      enable row level security;
alter table public.saved_searches      enable row level security;
alter table public.inquiries           enable row level security;
alter table public.viewing_requests    enable row level security;
alter table public.conversations       enable row level security;
alter table public.messages            enable row level security;
alter table public.plans               enable row level security;
alter table public.subscriptions       enable row level security;
alter table public.promotions          enable row level security;
alter table public.payments            enable row level security;
alter table public.reports             enable row level security;
alter table public.reviews             enable row level security;
alter table public.audit_logs          enable row level security;
alter table public.exchange_rates      enable row level security;
alter table public.notifications       enable row level security;
alter table public.blog_posts          enable row level security;

-- Profiles: everyone sees names (for agent cards); only you edit yours; role changes only by admins (server)
create policy profiles_read on public.profiles for select using (true);
create policy profiles_update_self on public.profiles for update using (id = auth.uid())
  with check (id = auth.uid() and role = (select role from public.profiles where id = auth.uid()));

-- Public reference data
create policy locations_read on public.locations for select using (true);
create policy plans_read on public.plans for select using (active);
create policy rates_read on public.exchange_rates for select using (true);
create policy projects_read on public.new_build_projects for select using (true);
create policy blog_read on public.blog_posts for select using (published_at is not null and published_at <= now());
create policy agencies_read on public.agencies for select using (true);
create policy agencies_update on public.agencies for update using (public.is_agency_member(id, true) or public.is_staff())
  with check (verified_at is not distinct from (select verified_at from public.agencies a where a.id = agencies.id) or public.is_staff());
create policy members_read on public.agency_members for select using (public.is_agency_member(agency_id) or public.is_staff());
create policy members_manage on public.agency_members for all using (public.is_agency_member(agency_id, true) or public.is_staff());

-- Listings: public sees only active ones; owners/agency owners/staff manage theirs
create policy listings_public_read on public.listings for select using (status = 'active' or public.can_manage_listing(listings));
create policy listings_insert on public.listings for insert with check (
  owner_id = auth.uid() and (agency_id is null or public.is_agency_member(agency_id)));
create policy listings_update on public.listings for update using (public.can_manage_listing(listings));
create policy listings_delete on public.listings for delete using (public.can_manage_listing(listings));

create policy tr_read on public.listing_translations for select using (
  exists (select 1 from public.listings l where l.id = listing_id and (l.status = 'active' or public.can_manage_listing(l))));
create policy tr_write on public.listing_translations for all using (
  exists (select 1 from public.listings l where l.id = listing_id and public.can_manage_listing(l)));
create policy photos_read on public.listing_photos for select using (
  exists (select 1 from public.listings l where l.id = listing_id and (l.status = 'active' or public.can_manage_listing(l))));
create policy photos_write on public.listing_photos for all using (
  exists (select 1 from public.listings l where l.id = listing_id and public.can_manage_listing(l)));
create policy history_read on public.price_history for select using (
  exists (select 1 from public.listings l where l.id = listing_id and (l.status = 'active' or public.can_manage_listing(l))));

-- Private per-user data
create policy saved_own on public.saved_listings for all using (user_id = auth.uid()) with check (user_id = auth.uid());
create policy searches_own on public.saved_searches for all using (user_id = auth.uid()) with check (user_id = auth.uid());
create policy notif_own on public.notifications for select using (user_id = auth.uid());

-- Leads: sender sees theirs; listing managers see leads for their listings
create policy inquiries_insert on public.inquiries for insert with check (sender_id is null or sender_id = auth.uid());
create policy inquiries_read on public.inquiries for select using (
  sender_id = auth.uid() or exists (select 1 from public.listings l where l.id = listing_id and public.can_manage_listing(l)));
create policy inquiries_update on public.inquiries for update using (
  exists (select 1 from public.listings l where l.id = listing_id and public.can_manage_listing(l)));
create policy viewings_access on public.viewing_requests for all using (
  exists (select 1 from public.inquiries i join public.listings l on l.id = i.listing_id
          where i.id = inquiry_id and (i.sender_id = auth.uid() or public.can_manage_listing(l))));

create policy conv_access on public.conversations for all using (auth.uid() in (seeker_id, owner_id));
create policy msg_read on public.messages for select using (
  exists (select 1 from public.conversations c where c.id = conversation_id and auth.uid() in (c.seeker_id, c.owner_id)));
create policy msg_insert on public.messages for insert with check (sender_id = auth.uid() and
  exists (select 1 from public.conversations c where c.id = conversation_id and auth.uid() in (c.seeker_id, c.owner_id)));

-- Money: read-only for the payer/agency; all writes happen in server functions with the service role
create policy payments_read on public.payments for select using (payer_id = auth.uid() or (agency_id is not null and public.is_agency_member(agency_id, true)) or public.is_staff());
create policy subs_read on public.subscriptions for select using (public.is_agency_member(agency_id) or public.is_staff());
create policy promos_read on public.promotions for select using (true);

-- Trust & safety
create policy reports_insert on public.reports for insert with check (reporter_id is null or reporter_id = auth.uid());
create policy reports_staff on public.reports for select using (public.is_staff() or reporter_id = auth.uid());
create policy reports_handle on public.reports for update using (public.is_staff());
create policy reviews_read on public.reviews for select using (published or author_id = auth.uid() or public.is_staff());
create policy reviews_insert on public.reviews for insert with check (author_id = auth.uid() and published = false);
create policy audit_staff on public.audit_logs for select using (public.current_role() in ('admin', 'super_admin'));

-- =====================================================================
-- Public view + search function (what the frontend calls)
-- =====================================================================
create or replace view public.listings_public with (security_invoker = true) as
  select l.id, l.deal, l.type, l.status, l.city_id, l.district_id,
         case when l.show_exact_address then l.street_id end as street_id,
         st_y(l.approx_location::geometry) as lat, st_x(l.approx_location::geometry) as lng,
         case when l.show_exact_address then st_y(l.location::geometry) end as exact_lat,
         case when l.show_exact_address then st_x(l.location::geometry) end as exact_lng,
         l.price, l.currency, l.price_usd, l.area_m2, l.land_m2, l.rooms, l.bedrooms, l.bathrooms,
         l.floor, l.floors_total, l.building_type, l.condition, l.ceiling_height, l.year_built,
         l.amenities, l.tour_url, l.video_url, (l.promoted_until > now()) as promoted,
         l.verified_at is not null as verified, l.views, l.agency_id, l.agent_id,
         l.created_at, l.updated_at
  from public.listings l
  where l.status = 'active';

create or replace function public.search_listings(
  p_deal public.deal_type,
  p_types public.property_type[] default null,
  p_city bigint default null,
  p_districts bigint[] default null,
  p_price_min_usd numeric default null,
  p_price_max_usd numeric default null,
  p_rooms int[] default null,              -- 4 means 4+
  p_area_min numeric default null,
  p_area_max numeric default null,
  p_amenities text[] default null,
  p_bbox float8[] default null,            -- [south, west, north, east]
  p_polygon text default null,             -- WKT polygon from the draw tool
  p_q text default null,
  p_sort text default 'newest',
  p_limit int default 18,
  p_offset int default 0
) returns setof public.listings_public
language sql stable as $$
  select v.* from public.listings_public v
  join public.listings l on l.id = v.id
  where v.deal = p_deal
    and (p_types is null or v.type = any(p_types))
    and (p_city is null or v.city_id = p_city)
    and (p_districts is null or v.district_id = any(p_districts))
    and (p_price_min_usd is null or v.price_usd >= p_price_min_usd)
    and (p_price_max_usd is null or v.price_usd <= p_price_max_usd)
    and (p_rooms is null or v.rooms = any(p_rooms) or (4 = any(p_rooms) and v.rooms >= 4))
    and (p_area_min is null or v.area_m2 >= p_area_min)
    and (p_area_max is null or v.area_m2 <= p_area_max)
    and (p_amenities is null or v.amenities @> p_amenities)
    and (p_bbox is null or l.approx_location && st_makeenvelope(p_bbox[2], p_bbox[1], p_bbox[4], p_bbox[3], 4326)::geography)
    and (p_polygon is null or st_covers(st_geogfromtext(p_polygon), l.approx_location))
    and (p_q is null or l.search_text @@ websearch_to_tsquery('simple', p_q))
  order by
    case when p_sort = 'newest' then v.promoted end desc nulls last,
    case when p_sort = 'price_asc' then v.price_usd end asc,
    case when p_sort = 'price_desc' then v.price_usd end desc,
    case when p_sort = 'ppm_asc' then v.price_usd / nullif(v.area_m2, 0) end asc,
    case when p_sort = 'area_desc' then v.area_m2 end desc,
    v.created_at desc
  limit least(p_limit, 100) offset p_offset
$$;

-- =====================================================================
-- Storage: listing photos (public read, owner write into their own folder)
-- =====================================================================
insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values ('listing-photos', 'listing-photos', true, 10485760, array['image/jpeg', 'image/png', 'image/webp'])
on conflict (id) do nothing;

create policy "photos upload own folder" on storage.objects for insert to authenticated
  with check (bucket_id = 'listing-photos' and (storage.foldername(name))[1] = auth.uid()::text);
create policy "photos delete own folder" on storage.objects for delete to authenticated
  using (bucket_id = 'listing-photos' and (storage.foldername(name))[1] = auth.uid()::text);

-- Default plans (prices are proposals; confirm before launch)
insert into public.plans (id, name, price_amd, listing_limit, monthly_credits, agent_limit) values
  ('start',    '{"en":"Start","hy":"Սկիզբ","ru":"Старт"}', 11000, 25, 5, 2),
  ('pro',      '{"en":"Pro","hy":"Պրո","ru":"Про"}', 30000, 100, 25, 8),
  ('business', '{"en":"Business","hy":"Բիզնես","ru":"Бизнес"}', 72000, null, 80, 25)
on conflict (id) do nothing;
