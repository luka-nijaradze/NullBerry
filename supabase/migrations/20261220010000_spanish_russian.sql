-- Adds Spanish ('es') and Russian ('ru') as profile languages, next to English and Georgian.
-- Keep this list in step with LOCALES in src/i18n/locales.ts.

alter table public.profiles drop constraint profiles_locale_check;
alter table public.profiles
  add constraint profiles_locale_check check (locale in ('en', 'es', 'ru', 'ka'));

-- Same sign-up trigger as before, only the accepted languages changed.
create or replace function public.handle_new_user()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
declare
  meta jsonb := coalesce(new.raw_user_meta_data, '{}'::jsonb);
  name text := left(trim(coalesce(
    nullif(trim(meta ->> 'display_name'), ''),
    nullif(trim(meta ->> 'full_name'), ''),
    nullif(trim(meta ->> 'name'), ''),
    ''
  )), 40);
  lang text := meta ->> 'locale';
  tz   text := meta ->> 'timezone';
begin
  insert into public.profiles (id, display_name, locale, timezone)
  values (
    new.id,
    case when name = '' then split_part(new.email, '@', 1) else name end,
    case when lang in ('en', 'es', 'ru', 'ka') then lang else 'en' end,
    case when tz in (select pg_timezone_names.name from pg_catalog.pg_timezone_names) then tz else 'UTC' end
  );
  return new;
end;
$$;
