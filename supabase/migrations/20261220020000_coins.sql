-- Coins: earned by learning, spent on avatar decorations in the wardrobe shop.
--
-- Which items exist, their prices and the level that puts them in the shop live in the app
-- (src/lib/cosmetics/catalog.ts). The database stores the coin balance and what each learner
-- has bought, and makes the two money moves ATOMIC, so double clicks or two tabs can't
-- spend the same coins twice or earn coins that a purchase just spent.
--
-- Same security model as XP: users can READ their own balance and purchases, but only the
-- server (service role) can change them, through the two functions below.

-- ---------------------------------------------------------------------------
-- Balance
-- ---------------------------------------------------------------------------
alter table public.profiles
  add column coins int not null default 0 check (coins >= 0);

comment on column public.profiles.coins is
  'Coin balance. Changed only by award_coins() and purchase_cosmetic() (service role).';
-- No grant: the column-level `grant update (...)` from the init migration doesn't list it.

-- ---------------------------------------------------------------------------
-- What each learner owns (free level-1 items are owned implicitly and never stored)
-- ---------------------------------------------------------------------------
create table public.cosmetic_purchases (
  user_id      uuid not null references public.profiles (id) on delete cascade,
  item_id      text not null check (char_length(item_id) between 1 and 64),
  price        int  not null check (price >= 0),
  purchased_at timestamptz not null default now(),
  -- An item can only be bought once.
  primary key (user_id, item_id)
);

alter table public.cosmetic_purchases enable row level security;

create policy "Users can read their own purchases"
  on public.cosmetic_purchases for select to authenticated
  using ((select auth.uid()) = user_id);

revoke all on public.cosmetic_purchases from anon, authenticated;
grant select on public.cosmetic_purchases to authenticated;
grant select, insert, update, delete on public.cosmetic_purchases to service_role;

-- ---------------------------------------------------------------------------
-- award_coins: add coins in one statement (never read-then-write from the app)
-- ---------------------------------------------------------------------------
create function public.award_coins(p_user uuid, p_amount int)
returns int
language plpgsql
security definer
set search_path = ''
as $$
declare
  balance int;
begin
  if p_amount < 0 then
    raise exception 'award_coins: amount must not be negative';
  end if;
  update public.profiles set coins = coins + p_amount where id = p_user
    returning coins into balance;
  if balance is null then
    raise exception 'award_coins: no profile %', p_user;
  end if;
  return balance;
end;
$$;

-- ---------------------------------------------------------------------------
-- purchase_cosmetic: pay and record the item together, or do neither.
-- The app checks level and price first; this guards the money and duplicates.
-- ---------------------------------------------------------------------------
create function public.purchase_cosmetic(p_user uuid, p_item text, p_price int)
returns int
language plpgsql
security definer
set search_path = ''
as $$
declare
  balance int;
begin
  if p_price < 0 then
    raise exception 'purchase_cosmetic: price must not be negative';
  end if;
  update public.profiles set coins = coins - p_price
    where id = p_user and coins >= p_price
    returning coins into balance;
  if balance is null then
    raise exception 'not_enough_coins' using errcode = 'P0001';
  end if;
  begin
    insert into public.cosmetic_purchases (user_id, item_id, price)
      values (p_user, p_item, p_price);
  exception when unique_violation then
    -- Raising undoes the payment above (the whole call is one transaction).
    raise exception 'already_owned' using errcode = 'P0001';
  end;
  return balance;
end;
$$;

revoke execute on function public.award_coins(uuid, int) from public, anon, authenticated;
revoke execute on function public.purchase_cosmetic(uuid, text, int) from public, anon, authenticated;
grant execute on function public.award_coins(uuid, int) to service_role;
grant execute on function public.purchase_cosmetic(uuid, text, int) to service_role;

-- ---------------------------------------------------------------------------
-- Backfill for people who learned before coins existed
-- ---------------------------------------------------------------------------
-- 5 coins for every lesson already finished (the per-lesson reward).
update public.profiles p
  set coins = 5 * (select count(*) from public.lesson_completions c where c.user_id = p.id);

-- Anything they're wearing now stays theirs, for free. (Default level-1 items are
-- harmless to record too: the app treats them as owned anyway.)
insert into public.cosmetic_purchases (user_id, item_id, price)
  select p.id, e.value, 0
  from public.profiles p, jsonb_each_text(p.cosmetics) e
  where char_length(e.value) between 1 and 64
on conflict do nothing;
