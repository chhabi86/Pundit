alter table directory_listings add column if not exists hold_note text not null default '';
alter table directory_listings add column if not exists held_at timestamptz;
alter table directory_listings add column if not exists decided_by text not null default '';
alter table directory_listings add column if not exists decided_at timestamptz;

alter table provider_offerings add column if not exists hold_note text not null default '';
alter table provider_offerings add column if not exists held_at timestamptz;
alter table provider_offerings add column if not exists decided_by text not null default '';
alter table provider_offerings add column if not exists decided_at timestamptz;

alter table provider_images add column if not exists hold_note text not null default '';
alter table provider_images add column if not exists held_at timestamptz;
alter table provider_images add column if not exists decided_by text not null default '';
alter table provider_images add column if not exists decided_at timestamptz;

alter table temple_pujas add column if not exists hold_note text not null default '';
alter table temple_pujas add column if not exists held_at timestamptz;
alter table temple_pujas add column if not exists decided_by text not null default '';
alter table temple_pujas add column if not exists decided_at timestamptz;
