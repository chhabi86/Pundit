insert into site_profile (
  id, astrologer_name, tagline_en, tagline_ne, about_en, about_ne,
  phone, email, address_en, address_ne, hours_en, hours_ne, is_sample
) values (
  1,
  'Mandav Panchang',
  'Jyotish, pandits and purohits, temples, patro and daily rashifal',
  'ज्योतिष, पण्डित-पुरोहित, मन्दिर, पात्रो र दैनिक राशिफल',
  'Mandav Panchang is a Vedic astrology practice. Consultations are prepared from the birth chart, the running dasha, and the question brought to the sitting. The practice offers horoscope readings, written kundli, compatibility matching, and a daily rashifal for all twelve rashis. This biography is sample text and can be replaced from the admin area.',
  'माण्डव पञ्चाङ्ग वैदिक ज्योतिष अभ्यास हो। परामर्श जन्म कुण्डली, चलिरहेको दशा र बैठकमा ल्याइएको प्रश्नबाट तयार हुन्छ। अभ्यासमा कुण्डली हेराइ, लिखित कुण्डली, गुण मिलान र बाह्रै राशिको दैनिक राशिफल उपलब्ध छ। यो परिचय नमूना पाठ हो र प्रशासन क्षेत्रबाट फेर्न सकिन्छ।',
  '+1 214-828-7716',
  'ask@mandavpanchang.com',
  '112 Princess St, Etna, Ohio 43062',
  '११२ प्रिन्सेस स्ट्रिट, एटना, ओहायो ४३०६२',
  'Sunday to Friday, 10:00 to 17:00 Eastern time',
  'आइतबारदेखि शुक्रबार, बिहान १०:०० देखि साँझ ५:०० पूर्वी समय',
  true
) on conflict (id) do nothing;

insert into app_settings (id, rashifal_auto_publish, slot_minutes, work_start, work_end, work_days, timezone)
values (1, true, 45, '10:00', '17:00', '0,1,2,3,4,5', 'America/New_York')
on conflict (id) do nothing;

insert into questions (id, name, email, phone, birth_date, birth_time, birth_place, question, status, answer, is_sample)
values
  (
    'sample-question-1',
    'Sample visitor',
    'visitor@example.com',
    null,
    '1992-04-18',
    '06:40',
    'Pokhara',
    'Sample question: which period looks steadier for a career change?',
    'new',
    null,
    true
  ),
  (
    'sample-question-2',
    'Sample client',
    null,
    '+977-9811111111',
    '1988-11-02',
    null,
    'Biratnagar',
    'Sample question: is this a suitable year to begin a written kundli for my child?',
    'answered',
    'Sample reply: a written kundli can be prepared once the birth time is confirmed. This answer is sample content.',
    true
  )
on conflict (id) do nothing;

insert into appointments (
  id, name, email, phone, birth_date, birth_time, birth_place,
  preferred_date, preferred_time, consultation_type, notes, status,
  horoscope_text, horoscope_shared, share_token, is_sample
) values
  (
    'sample-appointment-1',
    'Sample booking',
    'booking@example.com',
    null,
    '1990-07-21',
    '14:15',
    'Lalitpur',
    '2026-12-28',
    '10:00',
    'reading',
    'Sample request for a horoscope reading.',
    'requested',
    null,
    false,
    null,
    true
  ),
  (
    'sample-appointment-2',
    'Sample kundli client',
    'kundli@example.com',
    '+977-9822222222',
    '1985-01-09',
    '22:05',
    'Bhaktapur',
    '2026-12-22',
    '11:30',
    'written',
    'Sample written horoscope request.',
    'completed',
    'Sample written horoscope. Lagna and the running dasha are noted here for illustration. Replace this text from the admin area before sharing a real reading.',
    true,
    'sample-horoscope-token',
    true
  )
on conflict (id) do nothing;
