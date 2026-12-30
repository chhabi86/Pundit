create table if not exists premium_access_requests (
  id text primary key,
  name text not null default '',
  contact text not null,
  contact_kind text not null,
  note text not null default '',
  status text not null default 'pending',
  hold_note text not null default '',
  held_at timestamptz,
  decided_by text not null default '',
  decided_at timestamptz,
  code_id text,
  created_at timestamptz not null default now()
);

create index if not exists premium_access_requests_status_idx
  on premium_access_requests (status, created_at desc);
