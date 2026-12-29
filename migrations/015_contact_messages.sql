create table if not exists contact_messages (
  id text primary key,
  name text not null,
  email text,
  phone text,
  message text not null,
  status text not null default 'new',
  created_at timestamptz not null default now()
);
