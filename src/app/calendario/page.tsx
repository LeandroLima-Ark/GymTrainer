import type { Metadata } from "next";
import { CurrentMonthCalendar } from "@/components/calendar/current-month-calendar";

export const metadata: Metadata = { title: "Calendário" };

export default function CalendarPage() {
  return (
    <main className="flex-1 bg-slate-950 px-3 py-5 text-white sm:px-6 sm:py-10">
      <div className="mx-auto max-w-5xl">
        <h1 className="mb-4 px-1 text-3xl font-semibold tracking-tight sm:mb-7 sm:text-4xl">Calendário de treinos</h1>
        <CurrentMonthCalendar />
      </div>
    </main>
  );
}
