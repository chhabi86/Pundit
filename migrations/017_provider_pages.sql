alter table directory_listings add column if not exists brings_samagri boolean not null default false;
alter table directory_listings add column if not exists samagri_price text not null default '';
alter table directory_listings add column if not exists samagri_currency text not null default 'USD';

create table if not exists provider_offerings (
  id text primary key,
  listing_id text not null,
  title text not null,
  description text not null default '',
  kind text not null,
  price_amount text not null default '',
  currency text not null default 'USD',
  delivery_time text not null default '',
  status text not null default 'pending',
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists provider_images (
  id text primary key,
  listing_id text not null,
  offering_id text,
  mime text not null,
  bytes_base64 text not null,
  status text not null default 'pending',
  created_at timestamptz not null default now()
);

create table if not exists temple_pujas (
  id text primary key,
  listing_id text not null,
  name text not null,
  cost text not null default '',
  currency text not null default 'USD',
  duration text not null default '',
  notes text not null default '',
  status text not null default 'pending',
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists provider_orders (
  id text primary key,
  listing_id text not null,
  offering_id text,
  puja_id text,
  name text not null,
  email text,
  phone text,
  quantity text not null default '',
  needed_on text not null default '',
  note text not null default '',
  status text not null default 'new',
  created_at timestamptz not null default now()
);

create table if not exists document_templates (
  id text primary key,
  slug text not null unique,
  name_en text not null,
  name_ne text not null,
  name_hi text not null,
  languages text not null default 'en,ne,hi',
  fields_json text not null,
  layout_json text not null,
  engine text not null default 'custom',
  active boolean not null default true,
  updated_at timestamptz not null default now()
);

create index if not exists provider_offerings_listing_idx on provider_offerings (listing_id, status);
create index if not exists provider_images_listing_idx on provider_images (listing_id, status);
create index if not exists temple_pujas_listing_idx on temple_pujas (listing_id, status);
create index if not exists provider_orders_listing_idx on provider_orders (listing_id, created_at desc);

insert into document_templates (id, slug, name_en, name_ne, name_hi, languages, fields_json, layout_json, engine, active)
values
(
  'tpl-cheena',
  'cheena',
  'Cheena',
  'चिना',
  'चीना',
  'en,ne,hi',
  '[{"key":"name","label_en":"Name","label_ne":"नाम","label_hi":"नाम","type":"text"},{"key":"date","label_en":"Birth date","label_ne":"जन्म मिति","label_hi":"जन्म तिथि","type":"date"},{"key":"time","label_en":"Birth time","label_ne":"जन्म समय","label_hi":"जन्म समय","type":"time"},{"key":"placeId","label_en":"Birth place","label_ne":"जन्म स्थान","label_hi":"जन्म स्थान","type":"place"}]',
  '{"title_en":"Cheena","title_ne":"चिना","title_hi":"चीना","intro_en":"Traditional Cheena from the birth date, time, and place.","intro_ne":"जन्म मिति, समय र स्थानबाट परम्परागत चिना।","intro_hi":"जन्म तिथि, समय और स्थान से पारंपरिक चीना।"}',
  'cheena',
  true
),
(
  'tpl-graha-jap',
  'graha-jap',
  'Graha Jap patra',
  'ग्रह जप पत्र',
  'ग्रह जप पत्र',
  'en,ne,hi',
  '[{"key":"name","label_en":"Name","label_ne":"नाम","label_hi":"नाम","type":"text"},{"key":"date","label_en":"Birth date","label_ne":"जन्म मिति","label_hi":"जन्म तिथि","type":"date"},{"key":"time","label_en":"Birth time","label_ne":"जन्म समय","label_hi":"जन्म समय","type":"time"},{"key":"placeId","label_en":"Place","label_ne":"स्थान","label_hi":"स्थान","type":"place"}]',
  '{"title_en":"Graha Jap Patra","title_ne":"ग्रह जप पत्र","title_hi":"ग्रह जप पत्र","intro_en":"Jap counts for the nine grahas, with the birth details and the local sunrise of the chosen place.","intro_ne":"नौ ग्रहका जप संख्या, जन्म विवरण र छानिएको स्थानको स्थानीय सूर्योदयसहित।","intro_hi":"नौ ग्रहों की जप संख्या, जन्म विवरण और चुने स्थान के स्थानीय सूर्योदय के साथ।"}',
  'graha_jap',
  true
),
(
  'tpl-lagan-patra',
  'lagan-patra',
  'Lagan Patra',
  'लगन पत्र',
  'लग्न पत्र',
  'en,ne,hi',
  '[{"key":"name","label_en":"Name","label_ne":"नाम","label_hi":"नाम","type":"text"},{"key":"ceremony","label_en":"Ceremony","label_ne":"कार्य","label_hi":"कार्य","type":"text"},{"key":"date","label_en":"Date","label_ne":"मिति","label_hi":"तिथि","type":"date"},{"key":"placeId","label_en":"Place","label_ne":"स्थान","label_hi":"स्थान","type":"place"}]',
  '{"title_en":"Lagan Patra","title_ne":"लगन पत्र","title_hi":"लग्न पत्र","intro_en":"Lagan windows for the chosen day and place, from the existing lagan calculation.","intro_ne":"छानिएको दिन र स्थानका लगन समय, अहिलेकै लगन गणनाबाट।","intro_hi":"चुने दिन और स्थान के लग्न समय, मौजूदा लग्न गणना से।"}',
  'lagan_patra',
  true
),
(
  'tpl-bibaha-patra',
  'bibaha-patra',
  'Bibaha Patra',
  'विवाह पत्र',
  'विवाह पत्र',
  'en,ne,hi',
  '[{"key":"groom","label_en":"Groom","label_ne":"वर","label_hi":"वर","type":"text"},{"key":"bride","label_en":"Bride","label_ne":"वधु","label_hi":"वधू","type":"text"},{"key":"date","label_en":"Date","label_ne":"मिति","label_hi":"तिथि","type":"date"},{"key":"placeId","label_en":"Place","label_ne":"स्थान","label_hi":"स्थान","type":"place"}]',
  '{"title_en":"Bibaha Patra","title_ne":"विवाह पत्र","title_hi":"विवाह पत्र","intro_en":"Bibaha lagan windows for the chosen day and place.","intro_ne":"छानिएको दिन र स्थानका विवाह लगन।","intro_hi":"चुने दिन और स्थान के विवाह लग्न।"}',
  'bibaha_patra',
  true
)
on conflict (id) do nothing;
