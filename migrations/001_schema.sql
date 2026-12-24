create table if not exists site_profile (
  id integer primary key default 1 check (id = 1),
  astrologer_name text not null,
  tagline_en text not null,
  tagline_ne text not null,
  about_en text not null,
  about_ne text not null,
  phone text not null default '',
  email text not null default '',
  address_en text not null default '',
  address_ne text not null default '',
  hours_en text not null default '',
  hours_ne text not null default '',
  is_sample boolean not null default true,
  updated_at timestamptz not null default now()
);

create table if not exists app_settings (
  id integer primary key default 1 check (id = 1),
  rashifal_auto_publish boolean not null default true,
  slot_minutes integer not null default 45,
  work_start text not null default '10:00',
  work_end text not null default '17:00',
  work_days text not null default '1,2,3,4,5,6',
  timezone text not null default 'Asia/Kathmandu',
  updated_at timestamptz not null default now()
);

create table if not exists questions (
  id text primary key,
  name text not null,
  email text,
  phone text,
  birth_date text,
  birth_time text,
  birth_place text,
  question text not null,
  status text not null default 'new',
  answer text,
  is_sample boolean not null default false,
  created_at timestamptz not null default now(),
  answered_at timestamptz
);

create table if not exists appointments (
  id text primary key,
  name text not null,
  email text,
  phone text,
  birth_date text not null,
  birth_time text,
  birth_place text not null,
  preferred_date text not null,
  preferred_time text not null,
  consultation_type text not null,
  notes text,
  status text not null default 'requested',
  horoscope_text text,
  horoscope_shared boolean not null default false,
  share_token text unique,
  is_sample boolean not null default false,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists rashifal_days (
  id text primary key,
  day text not null unique,
  status text not null default 'draft',
  source text not null default 'generated',
  published_at timestamptz,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists rashifal_entries (
  id text primary key,
  day_id text not null references rashifal_days(id),
  rashi text not null,
  body_en text not null,
  body_ne text not null,
  unique (day_id, rashi)
);

create table if not exists submission_log (
  id bigserial primary key,
  ip_hash text not null,
  kind text not null,
  created_at timestamptz not null default now()
);

create table if not exists app_secrets (
  name text primary key,
  value text not null,
  created_at timestamptz not null default now()
);

create index if not exists questions_status_idx on questions (status, created_at desc);
create index if not exists appointments_status_idx on appointments (status, preferred_date, preferred_time);
create index if not exists rashifal_days_day_idx on rashifal_days (day desc);
create index if not exists submission_log_lookup_idx on submission_log (ip_hash, kind, created_at desc);
