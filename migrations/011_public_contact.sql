update site_profile
set email = 'ask@mandavpanchang.com', updated_at = now()
where id = 1
  and email in ('consult@mandavpanchang.example', 'consult@bajgainjotish.example');

update site_profile
set phone = '+1 214-828-7716', updated_at = now()
where id = 1
  and phone = '+977-9800000000';

update site_profile
set address_en = '112 Princess St, Etna, Ohio 43062', updated_at = now()
where id = 1
  and address_en = '112 Princess Street, Etna, Ohio';

update site_profile
set address_ne = '११२ प्रिन्सेस स्ट्रिट, एटना, ओहायो ४३०६२', updated_at = now()
where id = 1
  and address_ne = '११२ प्रिन्सेस स्ट्रिट, एटना, ओहायो';
