alter table rashifal_days add column if not exists panchang_json text;
alter table rashifal_days add column if not exists sunrise_npt text;
alter table rashifal_days add column if not exists engine text;

alter table rashifal_entries add column if not exists basis_en text;
alter table rashifal_entries add column if not exists basis_ne text;
alter table rashifal_entries add column if not exists namakshar text;
