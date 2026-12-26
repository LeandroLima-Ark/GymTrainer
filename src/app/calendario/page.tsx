import { Suspense } from "react";
import type { Metadata } from "next";
import { CurrentMonthCalendar } from "@/components/calendar/current-month-calendar";

export const metadata: Metadata = { title: "Calendário" };

export default function CalendarPage() {
  return (
    <main className="page">
      <div className="mx-auto max-w-5xl">
        <h1 className="page-title">Calendário de treinos</h1>
        <Suspense fallback={<p>Carregando calendário…</p>}><CurrentMonthCalendar /></Suspense>
      </div>
    </main>
  );
}
