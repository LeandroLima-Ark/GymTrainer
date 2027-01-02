import catalog from "../data/catalog.json";
import type { Exercise } from "../data/weekly-workouts";

export const labels = { training: "Treino", cardio: "Cardio" };
export type Activity = keyof typeof labels;
export const activities: Activity[] = ["training", "cardio"];

const cardioIds = new Set([
  "aquecimento-na-esteira", "caminhada-inclinada-4-8", "desaceleracao",
  ...catalog.filter(item => item.category === "cardio").map(item => item.id),
]);

export function activityOf(exercise: Exercise): Activity {
  return cardioIds.has(exercise.id) ? "cardio" : "training";
}

export function splitActivities(items: Exercise[]) {
  return activities.map(activity => ({
    title: labels[activity], items: items.filter(item => activityOf(item) === activity),
  })).filter(group => group.items.length);
}

export type Running = { id: string; workout_date: string; activity: Activity; started_at: string };
export type Interval = Running & { ended_at: string };

export function duration(ms: number) {
  const seconds = Math.max(0, Math.floor(ms / 1000));
  return [Math.floor(seconds / 3600), Math.floor(seconds / 60) % 60, seconds % 60]
    .map(part => String(part).padStart(2, "0")).join(":");
}

// Match the whole seconds shown by the start and finish clocks.
export function span(start: string, end: number) {
  return Math.max(0, Math.floor(end / 1000) - Math.floor(Date.parse(start) / 1000)) * 1000;
}

export function elapsed(rows: Interval[], running: Running | undefined, now: number) {
  const totals = { training: 0, cardio: 0 };
  for (const row of rows) totals[row.activity] += span(row.started_at, Date.parse(row.ended_at));
  if (running) totals[running.activity] += span(running.started_at, now);
  return totals;
}
