alter table directory_listings add column if not exists latitude double precision;
alter table directory_listings add column if not exists longitude double precision;

create table if not exists geocode_cache (
  query text primary key,
  latitude double precision not null,
  longitude double precision not null,
  created_at timestamptz not null default now()
);
