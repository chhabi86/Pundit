create table if not exists chat_customers (
  id text primary key,
  email text not null unique,
  birth_date text,
  birth_time text,
  place_id text,
  created_at timestamptz not null default now()
);

create table if not exists chat_codes (
  id text primary key,
  email text not null,
  code_hash text not null,
  salt text not null,
  delivery_code text,
  expires_at timestamptz not null,
  attempts integer not null default 0,
  used_at timestamptz,
  delivered_at timestamptz,
  created_at timestamptz not null default now()
);

create index if not exists chat_codes_email_idx on chat_codes (email, created_at desc);

create table if not exists chat_sessions (
  token_hash text primary key,
  customer_id text not null references chat_customers(id) on delete cascade,
  expires_at timestamptz not null
);

create table if not exists chat_messages (
  id text primary key,
  customer_id text not null references chat_customers(id) on delete cascade,
  role text not null check (role in ('user', 'assistant')),
  content text not null,
  sources text not null default '[]',
  created_at timestamptz not null default now()
);

create index if not exists chat_messages_customer_idx on chat_messages (customer_id, created_at, id);
