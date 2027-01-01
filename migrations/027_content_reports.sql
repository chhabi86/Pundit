create table if not exists content_reports (
  id text primary key,
  target_type text not null,
  target_id text not null,
  listing_id text,
  reason text not null,
  note text not null default '',
  excerpt text not null default '',
  status text not null default 'pending',
  hold_note text not null default '',
  held_at timestamptz,
  decided_by text not null default '',
  decided_at timestamptz,
  created_at timestamptz not null default now()
);

create index if not exists content_reports_status_idx on content_reports (status, created_at);
