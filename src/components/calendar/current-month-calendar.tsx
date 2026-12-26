"use client";

import { HistoryScope, useJournal } from "@/components/workouts/log-provider";
import { dateKey, type Logs } from "@/lib/logs";
import { fetchLogs } from "@/lib/supabase";
import { useEffect, useState } from "react";
import { useLocalDay } from "@/hooks/use-local-day";
import { WorkoutForDate } from "@/components/workouts/workout-for-date";
import { MonthCalendar } from "./month-calendar";

export function CurrentMonthCalendar() {
  const day = useLocalDay();
  const [selection, setSelection] = useState<Date | null>(null);
  if (day === null) return null;
  const selected = selection ?? new Date(day);

  return <CalendarView key={dateKey(selected).slice(0, 7)} selected={selected} day={day} setSelection={setSelection} />;
}

function CalendarView({ selected, day, setSelection }: {
  selected: Date; day: number; setSelection: (date: Date) => void;
}) {
  const { owner, revision, online } = useJournal();
  const [records, setRecords] = useState<Logs>();
  const [error, setError] = useState(false);
  const [reload, setReload] = useState(0);
  const year = selected.getFullYear();
  const month = selected.getMonth();

  useEffect(() => {
    if (!owner || !online) return;
    let active = true;
    const start = dateKey(new Date(year, month, 1));
    const end = dateKey(new Date(year, month + 1, 0));
    fetchLogs(owner, start, end).then(result => {
      if (!active) return;
      // Today's values come from the editor, including pending deletions.
      const today = dateKey(new Date(day));
      setRecords(Object.fromEntries(Object.entries(result).filter(([, log]) => log.date !== today)));
      setError(false);
    }).catch(() => { if (active) setError(true); });
    return () => { active = false; };
  }, [year, month, owner, online, revision, day, reload]);

  return (
    <HistoryScope records={records ?? {}}>
    {owner && <p role="status" className="mb-2 text-center text-sm text-slate-300">
      {!online ? "Histórico parcial sem conexão." : error ?
        <button className="min-h-11 underline" onClick={() => setReload(n => n + 1)}>Falha ao consultar o mês. Tentar novamente</button>
        : !records ? "Consultando histórico…" : null}
    </p>}
    <div className="grid items-start gap-5 lg:grid-cols-[minmax(0,2fr)_minmax(0,3fr)] lg:gap-8">
      <MonthCalendar date={selected} today={new Date(day)} onSelect={setSelection} />
      <div id="selected-workout" className="min-w-0">
        <WorkoutForDate date={selected} layout="agenda" canLog={selected.getTime() === day} />
      </div>
    </div>
    </HistoryScope>
  );
}
