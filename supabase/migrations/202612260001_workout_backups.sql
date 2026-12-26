begin;

create table public.workout_backups (
  id bigint generated always as identity primary key,
  user_id uuid not null references auth.users(id) on delete cascade,
  workout_date date not null,
  exercise_id text not null,
  saved_at timestamptz not null default clock_timestamp(),
  payload jsonb not null
);
create index workout_backup_versions
  on public.workout_backups (user_id, workout_date, exercise_id, id desc);

alter table public.workout_backups enable row level security;
revoke all on public.workout_backups from public, anon, authenticated;
grant select on public.workout_backups to authenticated;
create policy read_own_backups on public.workout_backups for select to authenticated
  using (user_id = (select auth.uid()));

-- Only the trigger can write versions. Row deletion keeps the last saved state.
create function public.backup_workout_log()
returns trigger language plpgsql security definer set search_path = '' as $$
begin
  insert into public.workout_backups (user_id, workout_date, exercise_id, payload)
    values (new.user_id, new.workout_date, new.exercise_id, new.payload);

  delete from public.workout_backups where id in (
    select id from public.workout_backups
    where user_id = new.user_id and workout_date = new.workout_date
      and exercise_id = new.exercise_id
    order by id desc offset 10
  );
  return new;
end;
$$;
revoke all on function public.backup_workout_log() from public, anon, authenticated;
create trigger save_workout_version after insert or update on public.workout_logs
  for each row execute function public.backup_workout_log();

insert into public.workout_backups (user_id, workout_date, exercise_id, payload)
  select user_id, workout_date, exercise_id, payload from public.workout_logs;

commit;
