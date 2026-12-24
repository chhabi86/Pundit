create table if not exists jyotish_profiles (
  id text primary key,
  name text not null,
  photo_url text,
  bio_en text not null,
  bio_ne text not null,
  specialties text not null,
  languages text not null,
  experience_years integer not null default 0,
  place_id text not null,
  country text not null,
  city text not null,
  address text not null default '',
  offers_in_person boolean not null default false,
  offers_virtual boolean not null default true,
  work_days text not null default '0,1,2,3,4,5',
  work_start text not null default '10:00',
  work_end text not null default '17:00',
  fee_note text not null default '',
  status text not null default 'pending',
  email text,
  phone text,
  is_sample boolean not null default false,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

alter table appointments add column if not exists jyotish_id text;
alter table appointments add column if not exists visit_mode text;
alter table appointments add column if not exists client_place_id text;
alter table appointments add column if not exists meeting_link text;

create index if not exists jyotish_profiles_place_idx on jyotish_profiles (status, place_id);

insert into jyotish_profiles (
  id, name, bio_en, bio_ne, specialties, languages, experience_years,
  place_id, country, city, address, offers_in_person, offers_virtual,
  work_days, work_start, work_end, fee_note, status, is_sample
) values
  (
    'sample-jyotish-etna',
    'Sample Jyotish — Etna',
    'Sample profile for trying the booking flow. This is not a real practitioner. The listing is near Etna, Ohio, and offers in-person visits and online sittings.',
    'बुकिङ प्रवाह जाँच्न नमूना प्रोफाइल। यो वास्तविक ज्योतिषी होइन। सूची एटना, ओहायो नजिक छ र प्रत्यक्ष तथा अनलाइन परामर्श दिन्छ।',
    'Kundli reading, marriage matching',
    'English, Nepali',
    12,
    'etna-oh',
    'United States',
    'Etna, Ohio',
    'Sample address: 40 Columbus Road, Etna, Ohio',
    true,
    true,
    '0,1,2,3,4,5',
    '10:00',
    '17:00',
    'Sample fee: $60 virtual, $80 in person',
    'approved',
    true
  ),
  (
    'sample-jyotish-columbus',
    'Sample Jyotish — Columbus',
    'Sample profile for Columbus, Ohio, near Etna. Not a real practitioner. Virtual sittings only.',
    'एटना नजिक कोलम्बस, ओहायोको नमूना प्रोफाइल। वास्तविक ज्योतिषी होइन। अनलाइन परामर्श मात्र।',
    'Career timing, written kundli',
    'English',
    8,
    'columbus-oh',
    'United States',
    'Columbus, Ohio',
    '',
    false,
    true,
    '1,2,3,4,5',
    '11:00',
    '18:00',
    'Sample fee: $50',
    'approved',
    true
  ),
  (
    'sample-jyotish-newyork',
    'Sample Jyotish — New York',
    'Sample profile in New York. Not a real practitioner. In-person and virtual.',
    'न्यूयोर्कको नमूना प्रोफाइल। वास्तविक ज्योतिषी होइन। प्रत्यक्ष र अनलाइन।',
    'Prashna, compatibility',
    'English, Hindi',
    15,
    'new-york',
    'United States',
    'New York',
    'Sample address: 200 Sample Avenue, New York',
    true,
    true,
    '0,1,2,3,4,5,6',
    '09:00',
    '16:00',
    'Sample fee: $90',
    'approved',
    true
  ),
  (
    'sample-jyotish-kathmandu',
    'Sample Jyotish — Kathmandu',
    'Sample profile in Kathmandu. Not a real practitioner. In-person visits and online sittings.',
    'काठमाडौंको नमूना प्रोफाइल। वास्तविक ज्योतिषी होइन। प्रत्यक्ष भेट र अनलाइन परामर्श।',
    'Janma kundli, dasha, matching',
    'Nepali, English',
    20,
    'kathmandu',
    'Nepal',
    'Kathmandu',
    'Sample address: Sample Marg, Kathmandu',
    true,
    true,
    '0,1,2,3,4,5',
    '10:00',
    '17:00',
    'Sample fee: NPR 2500',
    'approved',
    true
  ),
  (
    'sample-jyotish-pokhara',
    'Sample Jyotish — Pokhara',
    'Sample profile in Pokhara. Not a real practitioner. In-person only.',
    'पोखराको नमूना प्रोफाइल। वास्तविक ज्योतिषी होइन। प्रत्यक्ष भेट मात्र।',
    'Muhurta, kundli reading',
    'Nepali',
    10,
    'pokhara',
    'Nepal',
    'Pokhara',
    'Sample address: Lakeside Sample Path, Pokhara',
    true,
    false,
    '0,2,4,6',
    '09:00',
    '15:00',
    'Sample fee: NPR 2000',
    'approved',
    true
  )
on conflict (id) do nothing;

insert into jyotish_profiles (
  id, name, bio_en, bio_ne, specialties, languages, experience_years,
  place_id, country, city, address, offers_in_person, offers_virtual,
  fee_note, status, email, is_sample
) values (
  'sample-jyotish-pending',
  'Sample applicant — pending',
  'Sample registration waiting for admin approval. Not a real practitioner and not shown to visitors until approved.',
  'प्रशासकको स्वीकृतिको प्रतीक्षामा रहेको नमूना दर्ता। वास्तविक ज्योतिषी होइन र स्वीकृति नभएसम्म आगन्तुकलाई देखाइँदैन।',
  'Kundli reading',
  'Nepali',
  4,
  'kathmandu',
  'Nepal',
  'Kathmandu',
  'Sample address pending review, Kathmandu',
  true,
  true,
  'Sample fee pending',
  'pending',
  'applicant@example.com',
  true
)
on conflict (id) do nothing;

update appointments
set jyotish_id = 'sample-jyotish-kathmandu',
    visit_mode = 'virtual',
    client_place_id = 'kathmandu'
where id in ('sample-appointment-1', 'sample-appointment-2')
  and jyotish_id is null;
