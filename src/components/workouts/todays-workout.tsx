"use client";

import { useLocalDay } from "@/hooks/use-local-day";
import { WorkoutForDate } from "./workout-for-date";
import { FirstSteps } from "./first-steps";

export function TodaysWorkout() {
  const day = useLocalDay();
  if (day === null) return <p role="status" className="text-center">Carregando treino…</p>;
  return <><FirstSteps /><WorkoutForDate date={new Date(day)} /></>;
}
