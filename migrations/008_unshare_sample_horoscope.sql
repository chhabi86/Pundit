update appointments
set horoscope_shared = false,
    share_token = null,
    updated_at = now()
where id = 'sample-appointment-2'
  and is_sample = true;
