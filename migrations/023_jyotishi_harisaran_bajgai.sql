update site_profile
set
  astrologer_name = replace(replace(astrologer_name, 'Jyotishi Hari Sharma', 'Jyotishi Harisaran Bajgai'), 'Hari Sharma', 'Harisaran Bajgai'),
  about_en = replace(replace(about_en, 'Jyotishi Hari Sharma', 'Jyotishi Harisaran Bajgai'), 'Hari Sharma', 'Harisaran Bajgai'),
  about_ne = replace(replace(about_ne, 'ज्योतिषी हरि शर्मा', 'ज्योतिषी हरिशरण बजगाई'), 'हरि शर्मा', 'हरिशरण बजगाई'),
  updated_at = now()
where id = 1
  and (
    astrologer_name like '%Hari Sharma%'
    or about_en like '%Hari Sharma%'
    or about_ne like '%हरि शर्मा%'
  );
