update site_profile
set astrologer_name = 'Mandav Panchang', updated_at = now()
where id = 1 and astrologer_name = 'Chhabi Sharma';

update site_profile
set about_en = replace(about_en, 'Chhabi Sharma', 'Mandav Panchang'), updated_at = now()
where id = 1 and about_en like '%Chhabi Sharma%';

update site_profile
set about_ne = replace(about_ne, 'छवि शर्मा', 'माण्डव पञ्चाङ्ग'), updated_at = now()
where id = 1 and about_ne like '%छवि शर्मा%';

update site_profile
set
  tagline_en = 'Jyotish, pandits and purohits, temples, patro and daily rashifal',
  tagline_ne = 'ज्योतिष, पण्डित-पुरोहित, मन्दिर, पात्रो र दैनिक राशिफल',
  updated_at = now()
where id = 1
  and tagline_en = 'Vedic astrology consultations, written kundli, and daily rashifal'
  and tagline_ne = 'वैदिक ज्योतिष परामर्श, लिखित कुण्डली र दैनिक राशिफल';
