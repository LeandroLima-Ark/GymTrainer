begin;

create table public.workout_logs (
  user_id uuid not null references auth.users(id) on delete cascade,
  workout_date date not null,
  exercise_id text not null check (exercise_id ~ '^[a-z0-9-]{1,100}$'),
  payload jsonb not null,
  primary key (user_id, workout_date, exercise_id),
  constraint valid_workout check ((
    payload->>'date' = to_char(workout_date, 'YYYY-MM-DD')
    and payload->'exercise'->>'id' = exercise_id
    and payload->'exercise'->>'unit' in ('reps', 'minutes', 'seconds')
    and jsonb_typeof(payload->'rows') = 'array'
    and jsonb_array_length(payload->'rows') between 1 and 150
    and octet_length(payload::text) < 65536
  ) is true)
);

alter table public.workout_logs enable row level security;
revoke all on public.workout_logs from public, anon, authenticated;
grant select, insert, update, delete on public.workout_logs to authenticated;
create policy own_logs on public.workout_logs for all to authenticated
  using (user_id = (select auth.uid()))
  with check (user_id = (select auth.uid()));

-- Compare the previewed data inside the same transaction as the write.
create function public.save_workout_logs(owner_id uuid, changes jsonb)
returns void language plpgsql security invoker set search_path = '' as $$
declare
  item jsonb;
  stored jsonb;
  replacement jsonb;
  target_day date;
  exercise text;
begin
  if auth.uid() is null or owner_id is distinct from auth.uid() then
    raise exception 'invalid owner' using errcode = '42501';
  end if;
  perform pg_advisory_xact_lock(hashtextextended(owner_id::text, 0));
  for item in select jsonb_array_elements(changes) loop
    target_day := (item->>'date')::date;
    exercise := item->>'id';
    replacement := nullif(item->'after', 'null'::jsonb);
    select payload into stored from public.workout_logs
      where user_id = owner_id and workout_date = target_day and exercise_id = exercise
      for update;
    if stored is not distinct from replacement then continue; end if;
    if stored is distinct from nullif(item->'before', 'null'::jsonb) then
      raise exception 'workout_conflict' using errcode = 'P0001';
    end if;
    if replacement is null then
      delete from public.workout_logs
        where user_id = owner_id and workout_date = target_day and exercise_id = exercise;
    elsif stored is null then
      insert into public.workout_logs values (owner_id, target_day, exercise, replacement);
    else
      update public.workout_logs set payload = replacement
        where user_id = owner_id and workout_date = target_day and exercise_id = exercise;
    end if;
  end loop;
end;
$$;
revoke all on function public.save_workout_logs(uuid, jsonb) from public, anon;
grant execute on function public.save_workout_logs(uuid, jsonb) to authenticated;
commit;
