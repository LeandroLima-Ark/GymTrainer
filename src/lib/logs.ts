import { z } from "zod";
import { phases, type Exercise } from "../data/weekly-workouts";

export function dateKey(date: Date) {
  const month = String(date.getMonth() + 1).padStart(2, "0");
  return [date.getFullYear(), month, String(date.getDate()).padStart(2, "0")].join("-");
}

export function displayDate(day: string) {
  return day.split("-").reverse().join("/");
}

const rowSchema = z.object({
  kg: z.number().nonnegative().nullable(),
  amount: z.number().int().nonnegative().nullable(),
}).strict();

export const logSchema = z.object({
  date: z.iso.date(),
  title: z.string().max(200),
  exercise: z.object({
    id: z.string().regex(/^[a-z0-9-]{1,100}$/),
    name: z.string().min(1).max(200),
    sets: z.number().int().min(1).max(50),
    prescription: z.string().max(200),
    unit: z.enum(["reps", "minutes", "seconds"]),
    combined: z.boolean(),
  }).strict(),
  rows: z.array(rowSchema).max(150),
}).strict().refine(log => log.rows.length === log.exercise.sets * phaseCount(log.exercise) && hasData(log));

export type Log = z.infer<typeof logSchema>;
export type Row = z.infer<typeof rowSchema>;
export type Logs = Record<string, Log>;

export function hasData(log: { rows: Row[] }) {
  return log.rows.some(row => row.kg !== null || row.amount !== null);
}

export function phaseCount(exercise: Exercise) {
  return exercise.combined ? phases.length : 1;
}

export function blankLog(date: string, title: string, exercise: Exercise): Log {
  return { date, title, exercise, rows: Array.from({ length: exercise.sets * phaseCount(exercise) },
    () => ({ kg: null, amount: null })) };
}

export function logKey(log: Log) {
  return log.date + ":" + log.exercise.id;
}

export function previousLog(logs: Logs, current: Log) {
  let previous: Log | undefined;
  for (const log of Object.values(logs)) {
    if (log.date >= current.date || (previous && previous.date >= log.date)) continue;
    if (log.exercise.id === current.exercise.id && log.exercise.unit === current.exercise.unit
      && log.exercise.combined === current.exercise.combined) previous = log;
  }
  return previous;
}

export function completed(log: Log) {
  const count = phaseCount(log.exercise);
  let total = 0;
  for (let i = 0; i < log.rows.length; i += count) {
    if (log.rows.slice(i, i + count).every(row => row.amount !== null && row.amount > 0)) total++;
  }
  return total;
}

export function describeRow(row: Row, exercise: Exercise) {
  const unit = { reps: "rep.", seconds: "s", minutes: "min" }[exercise.unit];
  return [
    row.kg === null ? "" : String(row.kg).replace(".", ",") + " kg",
    row.amount === null ? "" : row.amount + " " + unit,
  ].filter(Boolean).join(" × ") || "—";
}

export function rowLabel(exercise: Exercise, index: number) {
  const set = Math.floor(index / phaseCount(exercise)) + 1;
  return "Série " + set + (exercise.combined ? " · " + phases[index % phases.length] : "");
}
