update site_profile
set
  address_en = '112 Princess Street, Etna, Ohio',
  address_ne = '११२ प्रिन्सेस स्ट्रिट, एटना, ओहायो',
  hours_en = 'Sunday to Friday, 10:00 to 17:00 Eastern time',
  hours_ne = 'आइतबारदेखि शुक्रबार, बिहान १०:०० देखि साँझ ५:०० पूर्वी समय',
  updated_at = now()
where id = 1;

update app_settings
set timezone = 'America/New_York', updated_at = now()
where id = 1;
