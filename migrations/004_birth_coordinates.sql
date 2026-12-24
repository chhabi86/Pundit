alter table appointments add column if not exists birth_latitude double precision;
alter table appointments add column if not exists birth_longitude double precision;
alter table appointments add column if not exists birth_utc_offset integer;
