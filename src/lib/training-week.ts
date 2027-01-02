import { scheduledWorkout, planAt, type Plan } from "./plans";
import { activityOf } from "./activities";
import { completed, dateKey, type Logs } from "./logs";

export function offsetDate(date: Date, offset: number) {
  return new Date(date.getFullYear(), date.getMonth(), date.getDate() + offset);
}

export function monday(date: Date) {
  return offsetDate(date, -((date.getDay() + 6) % 7));
}

export function trainingWeek(date: Date, plans: Plan[] = []) {
  const start = monday(date);
  return Array.from({ length: 7 }, (_, index) => {
    const source = offsetDate(start, index);
    return { ...scheduledWorkout(source, plans), source: dateKey(source), index };
  });
}

export type Routine = ReturnType<typeof trainingWeek>[number];

export function sessionFor(date: Date, logs: Logs, plans: Plan[] = []) {
  const day = dateKey(date);
  const week = trainingWeek(date, plans);
  const planned = week[(date.getDay() + 6) % 7];
  const records = Object.values(logs).filter(log => log.date === day);
  // Logs from before flexible scheduling did not carry a source date.
  const source = records.find(log => log.plannedDate)?.plannedDate;
  const routine = week.find(item => item.source === source)
    ?? week.find(item => records.some(log => log.title === item.title))
    ?? planned;
  const exercises = routine.groups.flatMap(group => group.items);
  const training = exercises.filter(item => activityOf(item) === "training");
  const total = exercises.reduce((sum, item) => sum + (logs[day + ":" + item.id]?.exercise.sets ?? item.sets), 0);
  const done = exercises.reduce((sum, item) => {
    const log = logs[day + ":" + item.id];
    return sum + (log ? completed(log) : 0);
  }, 0);
  const hasTraining = records.some(log => activityOf(log.exercise) === "training");
  const trainingComplete = training.length > 0 && training.every(item => {
    const log = logs[day + ":" + item.id];
    return log && completed(log) === log.exercise.sets;
  });
  return { day, routine, planned, records, total, done, hasTraining, trainingComplete,
    complete: total > 0 && done === total };
}

// A recorded session stays on its actual date. Catch-up never crosses Sunday.
export function suggestedRoutine(today: Date, logs: Logs, plans: Plan[] = []) {
  const { routine, planned, records } = sessionFor(today, logs, plans);
  if (records.length || planned.index === 0 || planned.index === 6) return routine;
  const week = trainingWeek(today, plans);
  // Fixed schedules take precedence over catch-up, including partial weeks.
  if (week.some(item => item.index <= planned.index && planAt(plans, item.source)?.days.some(Boolean))) return planned;
  const used = new Set<number>();
  let next = planned.index - 1;
  for (let i = 0; i < planned.index; i++) {
    const session = sessionFor(offsetDate(today, i - planned.index), logs, plans);
    if (!session.hasTraining || session.routine.rest) continue;
    used.add(session.routine.index);
    // Doing a future session early must not discard the rest of the week.
    next = Math.min(i, session.routine.index) + 1;
  }
  // Thursday can absorb a missed workout, but its optional cardio never rolls forward.
  return week.find(item => item.index >= next && !used.has(item.index)
    && (!item.rest || item.index === planned.index)) ?? week[6];
}
