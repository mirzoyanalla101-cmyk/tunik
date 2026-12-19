// Runs the Supabase migration in an embedded Postgres (PGlite + PostGIS) and checks key rules.
// Usage: npm run test:db
import { PGlite } from '@electric-sql/pglite'
import { postgis } from '@electric-sql/pglite-postgis'
import { readFileSync } from 'fs'
const db = new PGlite({ extensions: { postgis } })
// Minimal stubs for Supabase-managed schemas
await db.exec(`
create schema auth; create table auth.users (id uuid primary key);
create or replace function auth.uid() returns uuid language sql stable as $$ select nullif(current_setting('request.jwt.claim.sub', true), '')::uuid $$;
create role authenticated; create role anon;
create schema storage; create table storage.buckets (id text primary key, name text, public boolean, file_size_limit bigint, allowed_mime_types text[]);
create table storage.objects (id uuid default gen_random_uuid(), bucket_id text, name text);
create or replace function storage.foldername(name text) returns text[] language sql as $$ select string_to_array(name, '/') $$;
`)
const sql = readFileSync(process.argv[2] ?? "supabase/migrations/20261219000000_initial_schema.sql", 'utf8')
try { await db.exec(sql); console.log('MIGRATION OK') } catch (e) { console.error('MIGRATION FAILED:', e.message); process.exit(1) }
// Smoke test: insert a user, location, listing and search it
const uid = '00000000-0000-0000-0000-000000000001'
await db.exec(`insert into auth.users values ('${uid}'); insert into public.profiles (id, full_name) values ('${uid}', 'Test');
insert into public.exchange_rates values (current_date, 400);
insert into public.locations (kind, slug, name, center) values ('city','yerevan','{"en":"Yerevan"}', 'SRID=4326;POINT(44.51 40.18)');`)
await db.exec(`set request.jwt.claim.sub = '${uid}';`)
await db.exec(`insert into public.listings (owner_id, deal, type, city_id, location, approx_location, price, currency, area_m2, rooms)
  values ('${uid}', 'sale', 'apartment', 1, 'SRID=4326;POINT(44.51 40.18)', 'SRID=4326;POINT(44.512 40.181)', 40000000, 'AMD', 80, 3);`)
let r = await db.query(`select id, status, price_usd from public.listings`)
console.log('after insert (owner cannot self-publish):', r.rows)
await db.exec(`reset request.jwt.claim.sub; update public.listings set status='active';`)
r = await db.query(`select count(*) from public.price_history`); console.log('price history rows:', r.rows[0])
r = await db.query(`select id, price_usd, lat, lng from public.search_listings('sale', p_rooms => array[3], p_bbox => array[40.1, 44.4, 40.3, 44.6])`)
console.log('search bbox:', r.rows)
r = await db.query(`select count(*) from public.search_listings('sale', p_polygon => 'POLYGON((44.0 40.0, 44.1 40.0, 44.1 40.1, 44.0 40.0))')`)
console.log('search outside polygon:', r.rows[0])
// Owner edits price of an active listing → back to moderation
await db.exec(`set request.jwt.claim.sub = '00000000-0000-0000-0000-000000000001'; update public.listings set price = 38000000;`)
r = await db.query(`select status, price_usd from public.listings`); console.log('owner edit active listing →', r.rows[0])
await db.exec(`update public.listings set status='active'`)
r = await db.query(`select status from public.listings`); console.log('owner tries to self-approve →', r.rows[0])
r = await db.query(`select count(*) from public.price_history`); console.log('price history rows:', r.rows[0])
