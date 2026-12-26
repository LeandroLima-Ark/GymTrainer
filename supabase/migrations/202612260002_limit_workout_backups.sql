begin;

-- Serialize pruning with the trigger on workout_logs.
lock table public.workout_logs in share row exclusive mode;

create or replace function public.backup_workout_log()
returns trigger language plpgsql security definer set search_path = '' as $$
begin
  insert into public.workout_backups (user_id, workout_date, exercise_id, payload)
    values (new.user_id, new.workout_date, new.exercise_id, new.payload);

  delete from public.workout_backups where id in (
    select id from public.workout_backups
    where user_id = new.user_id and workout_date = new.workout_date
      and exercise_id = new.exercise_id
    order by id desc offset 3
  );
  return new;
end;
$$;
revoke all on function public.backup_workout_log() from public, anon, authenticated;

with ranked as (
  select id, row_number() over (
    partition by user_id, workout_date, exercise_id order by id desc
  ) as position
  from public.workout_backups
)
delete from public.workout_backups b using ranked r
where b.id = r.id and r.position > 3;

create index if not exists workout_previous_session
  on public.workout_logs (user_id, exercise_id, workout_date desc);

commit;
