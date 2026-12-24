alter table jyotish_profiles add column if not exists featured boolean not null default false;
alter table jyotish_profiles add column if not exists fee_amount numeric;
alter table jyotish_profiles add column if not exists commission_percent numeric;

alter table appointments add column if not exists quoted_fee numeric;
alter table appointments add column if not exists commission_percent numeric;
alter table appointments add column if not exists commission_amount numeric;

create table if not exists pandit_profiles (
  id text primary key,
  name text not null,
  photo_url text,
  bio_en text not null,
  bio_ne text not null,
  rituals text not null,
  languages text not null,
  experience_years integer not null default 0,
  place_id text not null,
  country text not null,
  city text not null,
  address text not null default '',
  offers_in_person boolean not null default false,
  offers_virtual boolean not null default true,
  work_days text not null default '0,1,2,3,4,5,6',
  work_start text not null default '08:00',
  work_end text not null default '18:00',
  fee_note text not null default '',
  fee_amount numeric,
  commission_percent numeric,
  featured boolean not null default false,
  status text not null default 'pending',
  email text,
  phone text,
  is_sample boolean not null default false,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists pandit_bookings (
  id text primary key,
  name text not null,
  email text,
  phone text,
  ritual text not null,
  visit_mode text not null,
  client_place_id text not null,
  pandit_id text,
  preferred_date text not null,
  preferred_time text not null,
  notes text,
  status text not null default 'requested',
  meeting_link text,
  quoted_fee numeric,
  commission_percent numeric,
  commission_amount numeric,
  is_sample boolean not null default false,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists temples (
  id text primary key,
  name text not null,
  address text not null,
  place_id text not null,
  country text not null,
  city text not null,
  latitude double precision,
  longitude double precision,
  phone text,
  website text,
  notes text not null default '',
  featured boolean not null default false,
  source text not null default 'manual',
  external_id text,
  is_sample boolean not null default false,
  status text not null default 'published',
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists premium_offers (
  id text primary key,
  name_en text not null,
  name_ne text not null,
  description_en text not null,
  description_ne text not null,
  price_note text not null default '',
  status text not null default 'placeholder',
  updated_at timestamptz not null default now()
);

create index if not exists pandit_profiles_place_idx on pandit_profiles (status, place_id);
create index if not exists temples_place_idx on temples (status, place_id);

update jyotish_profiles
set featured = true, fee_amount = 80, commission_percent = 10
where id = 'sample-jyotish-etna';

update jyotish_profiles
set fee_amount = 50, commission_percent = 10
where id = 'sample-jyotish-columbus';

insert into pandit_profiles (
  id, name, bio_en, bio_ne, rituals, languages, experience_years,
  place_id, country, city, address, offers_in_person, offers_virtual,
  work_days, work_start, work_end, fee_note, fee_amount, commission_percent,
  featured, status, is_sample
) values
  (
    'sample-pandit-etna',
    'Sample Pandit — Etna',
    'Sample profile for trying pandit booking. This is not a real priest. The listing is near Etna, Ohio, and offers in-person ceremonies and online puja.',
    'पण्डित बुकिङ जाँच्न नमूना प्रोफाइल। यो वास्तविक पुरोहित होइन। सूची एटना, ओहायो नजिक छ र प्रत्यक्ष कर्मकाण्ड तथा अनलाइन पूजा दिन्छ।',
    'puja, satyanarayan, griha-pravesh, wedding, bratabandha, shraddha',
    'English, Nepali, Hindi',
    18,
    'etna-oh',
    'United States',
    'Etna, Ohio',
    'Sample address: 18 Sample Temple Road, Etna, Ohio',
    true,
    true,
    '0,1,2,3,4,5,6',
    '08:00',
    '18:00',
    'Sample fee: $101 and up, depending on the ritual',
    101,
    10,
    true,
    'approved',
    true
  ),
  (
    'sample-pandit-columbus',
    'Sample Pandit — Columbus',
    'Sample profile in Columbus, Ohio, near Etna. Not a real priest. Virtual ceremonies only.',
    'एटना नजिक कोलम्बस, ओहायोको नमूना प्रोफाइल। वास्तविक पुरोहित होइन। अनलाइन कर्मकाण्ड मात्र।',
    'puja, satyanarayan, shraddha',
    'English, Hindi',
    9,
    'columbus-oh',
    'United States',
    'Columbus, Ohio',
    '',
    false,
    true,
    '1,2,3,4,5,6',
    '09:00',
    '17:00',
    'Sample fee: $75',
    75,
    10,
    false,
    'approved',
    true
  ),
  (
    'sample-pandit-newyork',
    'Sample Pandit — New York',
    'Sample profile in New York. Not a real priest. In-person and virtual.',
    'न्यूयोर्कको नमूना प्रोफाइल। वास्तविक पुरोहित होइन। प्रत्यक्ष र अनलाइन।',
    'puja, wedding, griha-pravesh, satyanarayan',
    'English, Hindi, Nepali',
    14,
    'new-york',
    'United States',
    'New York',
    'Sample address: 88 Sample Street, New York',
    true,
    true,
    '0,1,2,3,4,5,6',
    '08:00',
    '19:00',
    'Sample fee: $151',
    151,
    12,
    false,
    'approved',
    true
  ),
  (
    'sample-pandit-kathmandu',
    'Sample Pandit — Kathmandu',
    'Sample profile in Kathmandu. Not a real priest. In-person ceremonies and online puja.',
    'काठमाडौंको नमूना प्रोफाइल। वास्तविक पुरोहित होइन। प्रत्यक्ष कर्मकाण्ड र अनलाइन पूजा।',
    'puja, bratabandha, wedding, griha-pravesh, shraddha, satyanarayan',
    'Nepali, Hindi, English',
    22,
    'kathmandu',
    'Nepal',
    'Kathmandu',
    'Sample address: Sample Tole, Kathmandu',
    true,
    true,
    '0,1,2,3,4,5,6',
    '07:00',
    '18:00',
    'Sample fee: NPR 5000',
    5000,
    10,
    true,
    'approved',
    true
  ),
  (
    'sample-pandit-pokhara',
    'Sample Pandit — Pokhara',
    'Sample profile in Pokhara. Not a real priest. In-person only.',
    'पोखराको नमूना प्रोफाइल। वास्तविक पुरोहित होइन। प्रत्यक्ष मात्र।',
    'puja, shraddha, satyanarayan, griha-pravesh',
    'Nepali',
    11,
    'pokhara',
    'Nepal',
    'Pokhara',
    'Sample address: Lakeside Sample Path, Pokhara',
    true,
    false,
    '0,2,4,6',
    '08:00',
    '16:00',
    'Sample fee: NPR 4000',
    4000,
    10,
    false,
    'approved',
    true
  ),
  (
    'sample-pandit-pending',
    'Sample pandit applicant — pending',
    'Sample registration waiting for admin approval. Not a real priest and not shown to visitors until approved.',
    'प्रशासकको स्वीकृतिको प्रतीक्षामा रहेको नमूना दर्ता। वास्तविक पुरोहित होइन र स्वीकृति नभएसम्म आगन्तुकलाई देखाइँदैन।',
    'puja',
    'Nepali',
    3,
    'kathmandu',
    'Nepal',
    'Kathmandu',
    'Sample address pending review, Kathmandu',
    true,
    true,
    '0,1,2,3,4,5',
    '09:00',
    '16:00',
    'Sample fee pending',
    null,
    null,
    false,
    'pending',
    true
  )
on conflict (id) do nothing;

insert into temples (
  id, name, address, place_id, country, city, latitude, longitude, phone, website, notes, featured, source, is_sample, status
) values
  (
    'sample-temple-etna',
    'Sample Hindu Temple — Etna',
    'Sample address: 25 Temple Lane, Etna, Ohio',
    'etna-oh',
    'United States',
    'Etna, Ohio',
    39.958,
    -82.721,
    '+1-740-555-0100',
    'https://example.com/sample-temple-etna',
    'Sample temple listing for trying nearby search. Not a real temple. Replace or add real temple records later.',
    true,
    'sample',
    true,
    'published'
  ),
  (
    'sample-temple-columbus',
    'Sample Hindu Temple — Columbus',
    'Sample address: 400 Sample Avenue, Columbus, Ohio',
    'columbus-oh',
    'United States',
    'Columbus, Ohio',
    39.981,
    -82.991,
    '+1-614-555-0140',
    'https://example.com/sample-temple-columbus',
    'Sample temple near Etna, in Columbus. Not a real temple.',
    false,
    'sample',
    true,
    'published'
  ),
  (
    'sample-temple-newyork',
    'Sample Hindu Temple — New York',
    'Sample address: 120 Sample Road, New York',
    'new-york',
    'United States',
    'New York',
    40.748,
    -73.986,
    null,
    'https://example.com/sample-temple-newyork',
    'Sample temple listing. Not a real temple.',
    false,
    'sample',
    true,
    'published'
  ),
  (
    'sample-temple-kathmandu',
    'Sample Hindu Temple — Kathmandu',
    'Sample address: Sample Marg, Kathmandu',
    'kathmandu',
    'Nepal',
    'Kathmandu',
    27.710,
    85.320,
    '+977-1-5550100',
    null,
    'Sample temple listing. Not a real temple.',
    true,
    'sample',
    true,
    'published'
  ),
  (
    'sample-temple-pokhara',
    'Sample Hindu Temple — Pokhara',
    'Sample address: Lakeside Sample Path, Pokhara',
    'pokhara',
    'Nepal',
    'Pokhara',
    28.209,
    83.986,
    null,
    null,
    'Sample temple listing. Not a real temple.',
    false,
    'sample',
    true,
    'published'
  )
on conflict (id) do nothing;

insert into premium_offers (id, name_en, name_ne, description_en, description_ne, price_note, status) values
  (
    'paid-kundli',
    'Paid written kundli',
    'शुल्क लाग्ने लिखित कुण्डली',
    'Placeholder for a paid written horoscope. No payment is collected yet.',
    'शुल्क लाग्ने लिखित कुण्डलीको स्थान। अहिले कुनै भुक्तानी लिइँदैन।',
    'Price to be set',
    'placeholder'
  ),
  (
    'premium-rashifal',
    'Premium rashifal',
    'प्रिमियम राशिफल',
    'Placeholder for a longer personal rashifal. No payment is collected yet.',
    'लामो व्यक्तिगत राशिफलको स्थान। अहिले कुनै भुक्तानी लिइँदैन।',
    'Price to be set',
    'placeholder'
  ),
  (
    'premium-report',
    'Premium report',
    'प्रिमियम रिपोर्ट',
    'Placeholder for a paid chart or ceremony report. No payment is collected yet.',
    'शुल्क लाग्ने कुण्डली वा कर्मकाण्ड रिपोर्टको स्थान। अहिले कुनै भुक्तानी लिइँदैन।',
    'Price to be set',
    'placeholder'
  )
on conflict (id) do nothing;
