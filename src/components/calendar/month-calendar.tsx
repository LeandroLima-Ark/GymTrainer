import { scheduledWorkout } from "@/lib/plans";
import { usePlans } from "@/components/workouts/plan-provider";
import { sessionFor } from "@/lib/training-week";
import { dateKey } from "@/lib/logs";
import { useJournal } from "@/components/workouts/log-provider";

const weekdays = ["Seg", "Ter", "Qua", "Qui", "Sex", "Sáb", "Dom"];
const monthFormat = new Intl.DateTimeFormat("pt-BR", { month: "long", year: "numeric" });

type CalendarProps = { date: Date; today: Date; onSelect: (date: Date) => void };

export function MonthCalendar({ date, today, onSelect }: CalendarProps) {
  const { plans } = usePlans();
  const { logs } = useJournal();
  const recordedDays = new Set(Object.values(logs).map(log => log.date));
  const year = date.getFullYear();
  const month = date.getMonth();
  const firstWeekday = (new Date(year, month, 1).getDay() + 6) % 7;
  const lastDay = new Date(year, month + 1, 0).getDate();
  const monthPrefix = dateKey(date).slice(0, 7);
  const sessions = [...recordedDays].filter(day => day.startsWith(monthPrefix))
    .map(day => sessionFor(new Date(day + "T00:00:00"), logs, plans));
  const series = sessions.reduce((sum, entry) => sum + entry.done, 0);
  const weekCount = Math.ceil((firstWeekday + lastDay) / 7);

  return (
    <div className="calendar-panel rounded-3xl border border-slate-800 bg-slate-900 px-2 pb-3 pt-2 text-white shadow-lg sm:px-4">
      <table className="w-full table-fixed text-center text-sm tabular-nums">
        <caption className="px-0 sm:px-2 pb-3 pt-1">
          <div className="flex items-center justify-between gap-1 flex-wrap border-b border-slate-800 pb-3">
            <span className="text-left text-base sm:text-lg font-semibold tracking-tight capitalize">{date.toLocaleDateString("pt-BR", { month: "long" })} <span className="font-normal text-slate-400">{year}</span></span>
            <div className="flex items-center rounded-full border border-slate-700 bg-slate-900">
              <button type="button" aria-label="Mês anterior" className="size-11 rounded-full text-xl hover:bg-slate-800" onClick={() => onSelect(new Date(year, month - 1, 1))}>‹</button>
              <button type="button" className="min-h-11 px-1 text-sm font-medium text-slate-200 hover:text-white" onClick={() => onSelect(today)}>Hoje</button>
              <button type="button" aria-label="Próximo mês" className="size-11 rounded-full text-xl hover:bg-slate-800" onClick={() => onSelect(new Date(year, month + 1, 1))}>›</button>
            </div>
          </div>
        </caption>
        <thead>
          <tr>
            {weekdays.map((weekday) => (
              <th key={weekday} scope="col" className="pb-1 text-xs font-medium text-slate-400">
                {weekday}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {Array.from({ length: weekCount }, (_, week) => (
            <tr key={week}>
              {weekdays.map((weekday, column) => {
                const day = week * 7 + column - firstWeekday + 1;
                const selectedDate = new Date(year, month, day);
                const session = sessions.find(entry => entry.day === dateKey(selectedDate));
                const rest = scheduledWorkout(selectedDate, plans).rest;
                const state = session ? session.complete ? "done" : "partial" : rest ? "rest" : "empty";
                const status = session ? session.routine.title + ", " + session.done + " de " + session.total + " séries"
                  : rest ? "Descanso" : selectedDate < today ? "Sem registro" : "Previsto";
                return (
                  <td key={weekday} className="py-0.5">
                    {day >= 1 && day <= lastDay && (
                      <button
                        type="button"
                        aria-label={day + " de " + monthFormat.format(date) + ", " + status}
                        aria-current={year === today.getFullYear() && month === today.getMonth() && day === today.getDate() ? "date" : undefined}
                        aria-pressed={day === date.getDate()}
                        aria-controls="selected-workout"
                        onClick={() => onSelect(selectedDate)}
                        data-state={state}
                        className="calendar-day"
                      >
                        {day}
                      </button>
                    )}
                  </td>
                );
              })}
            </tr>
          ))}
        </tbody>
      </table>
      <div className="day-key">
        <span data-state="done">Completo</span><span data-state="partial">Parcial</span><span data-state="rest">Descanso</span>
      </div>
      <p className="month-summary">{sessions.length} {sessions.length === 1 ? "dia" : "dias"} com treino · {series} {series === 1 ? "série" : "séries"}</p>
      <a href="#selected-workout" className="mt-2 flex min-h-11 items-center justify-center rounded-xl bg-slate-800 font-semibold text-sm text-indigo-200 lg:hidden">
        Ver treino de {date.toLocaleDateString("pt-BR", { day: "2-digit", month: "2-digit" })} ↓
      </a>
    </div>
  );
}
