update site_profile
set
  about_en = trim(replace(replace(about_en, ' This biography is sample text and can be replaced from the admin area.', ''), 'This biography is sample text and can be replaced from the admin area.', '')),
  about_ne = trim(replace(replace(about_ne, ' यो परिचय नमूना पाठ हो र प्रशासन क्षेत्रबाट फेर्न सकिन्छ।', ''), 'यो परिचय नमूना पाठ हो र प्रशासन क्षेत्रबाट फेर्न सकिन्छ।', '')),
  updated_at = now()
where id = 1;
