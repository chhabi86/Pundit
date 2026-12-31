create table if not exists chat_jobs (
  id text primary key,
  customer_id text not null references chat_customers(id) on delete cascade,
  question text not null,
  lang text not null,
  host text not null default '',
  birth_date text not null,
  birth_time text not null,
  place_id text not null,
  status text not null check (status in ('pending', 'running', 'done', 'failed')),
  answer text,
  sources text not null default '[]',
  provider text,
  model text,
  error_type text,
  error_message text,
  created_at timestamptz not null default now(),
  started_at timestamptz,
  finished_at timestamptz
);

create index if not exists chat_jobs_customer_idx on chat_jobs (customer_id, created_at desc);
