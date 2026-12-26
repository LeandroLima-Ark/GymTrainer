import { createClient } from "@supabase/supabase-js";
import { logKey, logSchema, type Logs } from "./logs";

const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
const key = process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY;
export const configured = Boolean(url && key && /^https?:\/\//.test(url));
export const supabase = configured && url && key && typeof window !== "undefined" ? createClient(url, key, {
  auth: { persistSession: true, autoRefreshToken: true, detectSessionInUrl: true },
}) : null;

export async function fetchLogs(owner: string) {
  const logs: Logs = {};
  const client = supabase!;
  for (let start = 0; ; ) {
    const { data, error, count } = await client.from("workout_logs")
      .select("payload", { count: "exact" }).eq("user_id", owner)
      .order("workout_date").order("exercise_id").range(start, start + 499);
    if (error) throw error;
    for (const row of data) {
      const log = logSchema.parse(row.payload);
      logs[logKey(log)] = log;
    }
    start += data.length;
    if (!data.length || start >= (count ?? Infinity)) return logs;
  }
}

export async function saveLogs(owner: string, before: Logs, after: Logs, keys: string[]) {
  const changes = keys.map(key => {
    const log = after[key] ?? before[key];
    return { id: log.exercise.id, date: log.date, before: before[key] ?? null, after: after[key] ?? null };
  });
  const { error } = await supabase!.rpc("save_workout_logs", { owner_id: owner, changes });
  if (error) throw error;
}
