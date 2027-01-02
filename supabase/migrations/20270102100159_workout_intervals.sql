create table public.workout_intervals (
  user_id uuid not null references auth.users(id) on delete cascade,
  id uuid not null,
  workout_date date not null,
  activity text not null check (activity in ('training','cardio')),
  started_at timestamptz not null,
  ended_at timestamptz not null check (ended_at >= started_at),
  primary key (user_id, id)
);

create index workout_intervals_day on public.workout_intervals (user_id, workout_date);
alter table public.workout_intervals enable row level security;
revoke all on public.workout_intervals from public, anon, authenticated;
grant select, insert on public.workout_intervals to authenticated;
create policy read_own_intervals on public.workout_intervals for select to authenticated
  using ((select auth.uid()) = user_id);
create policy add_own_intervals on public.workout_intervals for insert to authenticated
  with check ((select auth.uid()) = user_id);
