import { z } from "zod";
import { splitActivities, activityOf } from "./activities";
import { workoutForDate } from "../data/weekly-workouts";
import { dateKey, exerciseSchema } from "./logs";

const customDay = z.object({
  title: z.string().trim().min(1).max(80),
  rest: z.boolean(),
  items: z.array(exerciseSchema).max(40),
}).refine(day => (day.rest || day.items.length > 0)
  && new Set(day.items.map(item => item.id)).size === day.items.length);

export const planSchema = z.object({
  start: z.iso.date(),
  until: z.iso.date().nullable(),
  // A null weekday follows the original schedule, including alternating Tuesdays.
  days: z.array(customDay.nullable()).length(7),
}).refine(plan => !plan.until || plan.until > plan.start);

export type Plan = z.infer<typeof planSchema>;
export type CustomDay = z.infer<typeof customDay>;

export function addMonths(start: string, months: number) {
  const [year, month, day] = start.split("-").map(Number);
  const last = new Date(year, month + months, 0);
  return dateKey(new Date(last.getFullYear(), last.getMonth(), Math.min(day, last.getDate())));
}

// The latest version supersedes earlier ones, even after it expires.
export function planAt(plans: Plan[], key: string) {
  const plan = plans.findLast(entry => entry.start <= key);
  return plan && (!plan.until || key < plan.until) ? plan : undefined;
}

export function scheduledWorkout(date: Date, plans: Plan[]) {
  const original = workoutForDate(date);
  const day = planAt(plans, dateKey(date))?.days[(date.getDay() + 6) % 7];
  return day ? {
    day: original.day, title: day.title, duration: undefined,
    rest: day.rest || day.items.every(item => activityOf(item) === "cardio"),
    groups: splitActivities(day.items),
  } : original;
}
