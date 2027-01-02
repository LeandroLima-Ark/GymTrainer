import { supabase, fetchLogs } from "./supabase";
import { downloadJson } from "./backup";

const sort = { weekly_plans: "starts_on", workout_intervals: "id", workout_backups: "id" };

async function allRows(owner: string, table: keyof typeof sort) {
  const rows: unknown[] = [];
  for (;;) {
    const { data, count, error } = await supabase!.from(table).select("*", { count: "exact" })
      .eq("user_id", owner).order(sort[table]).range(rows.length, rows.length + 499);
    if (error) throw error;
    rows.push(...data);
    if (!data.length || (count !== null && rows.length >= count)) return rows;
  }
}

export async function exportAccount(owner: string) {
  const [logs, plans, intervals, backups] = await Promise.all([
    fetchLogs(owner), allRows(owner, "weekly_plans"), allRows(owner, "workout_intervals"), allRows(owner, "workout_backups"),
  ]);
  const { data, error } = await supabase!.auth.getUser();
  if (error || data.user?.id !== owner) throw new Error("Sessão alterada");
  downloadJson("gymtrainer-dados.json", {
    format: "gymtrainer/account-v1", exportedAt: new Date().toISOString(),
    email: data.user.email, logs: Object.values(logs), plans, intervals, backups,
  });
}
