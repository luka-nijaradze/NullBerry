-- Google (and other OAuth) sign-ups don't send our form's `display_name`.
-- Google puts the person's name in `full_name` / `name` instead, so use that next,
-- and only fall back to the part of the email before the @ if there's no name at all.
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
    case when lang in ('en', 'ka') then lang else 'en' end,
    case when tz in (select pg_timezone_names.name from pg_catalog.pg_timezone_names) then tz else 'UTC' end
  );
  return new;
end;
$$;
