alter table app_settings add column if not exists premium_gating boolean not null default false;
alter table app_settings add column if not exists premium_features text not null default 'kundli_print,cheena_print,kundli_detail,guna_detail,page_print';

create table if not exists premier_users (
  id text primary key,
  contact text not null unique,
  contact_kind text not null,
  note text not null default '',
  created_at timestamptz not null default now()
);

create table if not exists premium_codes (
  id text primary key,
  contact text not null,
  contact_kind text not null,
  purpose text not null,
  code_hash text not null,
  delivery_code text,
  issued_at timestamptz not null default now(),
  expires_at timestamptz not null,
  used_at timestamptz,
  attempts integer not null default 0,
  delivered_at timestamptz
);

create table if not exists premium_sessions (
  id text primary key,
  token_hash text not null unique,
  contact text not null,
  kind text not null,
  issued_at timestamptz not null,
  expires_at timestamptz not null
);

create table if not exists premium_phone_requests (
  id text primary key,
  code_id text not null,
  phone text not null,
  purpose text not null,
  status text not null default 'new',
  created_at timestamptz not null default now()
);

create index if not exists premium_codes_contact_idx on premium_codes (contact, issued_at desc);
create index if not exists premium_codes_outbox_idx on premium_codes (contact_kind, delivered_at, expires_at);
create index if not exists premium_sessions_expiry_idx on premium_sessions (expires_at);
create index if not exists premium_phone_requests_status_idx on premium_phone_requests (status, created_at desc);
