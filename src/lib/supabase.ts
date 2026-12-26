import { createClient } from "@supabase/supabase-js";
import { logKey, logSchema, type Log, type Logs } from "./logs";

const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
const key = process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY;
export const configured = Boolean(url && key && /^https?:\/\//.test(url));
export const supabase = configured && url && key && typeof window !== "undefined" ? createClient(url, key, {
  auth: { persistSession: true, autoRefreshToken: true, detectSessionInUrl: true },
}) : null;

export async function fetchLogs(owner: string, from?: string, to = from) {
  const logs: Logs = {};
  const client = supabase!;
  for (let start = 0; ; ) {
    const query = client.from("workout_logs")
      .select("payload", { count: "exact" }).eq("user_id", owner);
    if (from && to) query.gte("workout_date", from).lte("workout_date", to);
    const { data, error, count } = await query.order("workout_date").order("exercise_id").range(start, start + 499);
    if (error) throw error;
    for (const row of data) {
      const log = logSchema.parse(row.payload);
      logs[logKey(log)] = log;
    }
    start += data.length;
    if (!data.length || (count == null ? data.length < 500 : start >= count)) return logs;
  }
}

export async function fetchPrevious(owner: string, date: string, id: string, unit: string, combined: boolean) {
  const { data, error } = await supabase!.from("workout_logs").select("payload")
    .eq("user_id", owner).eq("exercise_id", id).lt("workout_date", date)
    .eq("payload->exercise->>unit", unit).eq("payload->exercise->>combined", String(combined))
    .order("workout_date", { ascending: false }).limit(1);
  if (error) throw error;
  return data.length ? logSchema.parse(data[0].payload) : null;
}

export type Change = { id: string; date: string; before: Log | null; after: Log | null };

export async function sendChanges(owner: string, changes: Change[]) {
  const { error } = await supabase!.rpc("save_workout_logs", { owner_id: owner, changes });
  if (error) throw error;
}

export async function saveLogs(owner: string, before: Logs, after: Logs, keys: string[]) {
  const changes = keys.map(key => {
    const log = after[key] ?? before[key];
    return { id: log.exercise.id, date: log.date, before: before[key] ?? null, after: after[key] ?? null };
  });
  await sendChanges(owner, changes);
}
