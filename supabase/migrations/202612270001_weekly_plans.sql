begin;

create table public.weekly_plans (
  user_id uuid not null references auth.users(id) on delete cascade,
  starts_on date not null,
  payload jsonb not null,
  primary key (user_id, starts_on),
  check ((
    payload->>'start' = to_char(starts_on, 'YYYY-MM-DD')
    and jsonb_typeof(payload->'days') = 'array'
    and jsonb_array_length(payload->'days') = 7
    and octet_length(payload::text) < 524288
  ) is true)
);

alter table public.weekly_plans enable row level security;
revoke all on public.weekly_plans from public, anon, authenticated;
grant select, insert, update on public.weekly_plans to authenticated;
create policy own_weekly_plans on public.weekly_plans for all to authenticated
  using (user_id = (select auth.uid()))
  with check (user_id = (select auth.uid()));

commit;
