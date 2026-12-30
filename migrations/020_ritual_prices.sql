create table if not exists provider_ritual_prices (
  listing_id text not null,
  item_kind text not null,
  item_key text not null,
  price text not null default '',
  currency text not null default 'USD',
  note text not null default '',
  samagri_price text not null default '',
  samagri_currency text not null default 'USD',
  updated_at timestamptz not null default now(),
  primary key (listing_id, item_kind, item_key)
);

alter table directory_listings add column if not exists samagri_note text not null default '';
