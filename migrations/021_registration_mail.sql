alter table directory_listings add column if not exists preferred_lang text not null default 'en';
alter table premium_access_requests add column if not exists preferred_lang text not null default 'en';

create table if not exists mail_outbox (
  id text primary key,
  kind text not null,
  contact text not null,
  subject text not null,
  body text not null,
  created_at timestamptz not null default now(),
  delivered_at timestamptz
);

create index if not exists mail_outbox_pending_idx on mail_outbox (delivered_at, created_at);
