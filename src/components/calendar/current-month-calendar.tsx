"use client";

import { useState } from "react";
import { useLocalDay } from "@/hooks/use-local-day";
import { WorkoutForDate } from "@/components/workouts/workout-for-date";
import { MonthCalendar } from "./month-calendar";

export function CurrentMonthCalendar() {
  const day = useLocalDay();
  const [selection, setSelection] = useState<Date | null>(null);
  if (day === null) return null;
  const selected = selection ?? new Date(day);

  return (
    <div className="grid items-start gap-5 lg:grid-cols-[minmax(0,2fr)_minmax(0,3fr)] lg:gap-8">
      <MonthCalendar date={selected} today={new Date(day)} onSelect={setSelection} />
      <div id="selected-workout" className="min-w-0">
        <WorkoutForDate date={selected} layout="agenda" canLog={selected.getTime() === day} />
      </div>
    </div>
  );
}
