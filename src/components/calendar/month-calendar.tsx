import { dateKey } from "@/lib/logs";
import { useJournal } from "@/components/workouts/log-provider";

const weekdays = ["Dom", "Seg", "Ter", "Qua", "Qui", "Sex", "Sáb"];
const monthFormat = new Intl.DateTimeFormat("pt-BR", { month: "long", year: "numeric" });

type CalendarProps = { date: Date; today: Date; onSelect: (date: Date) => void };

export function MonthCalendar({ date, today, onSelect }: CalendarProps) {
  const { logs } = useJournal();
  const recordedDays = new Set(Object.values(logs).map(log => log.date));
  const year = date.getFullYear();
  const month = date.getMonth();
  const firstWeekday = new Date(year, month, 1).getDay();
  const lastDay = new Date(year, month + 1, 0).getDate();
  const weekCount = Math.ceil((firstWeekday + lastDay) / 7);

  return (
    <div className="rounded-3xl border border-slate-800 bg-linear-to-b from-slate-900 to-slate-950 px-2 pb-3 pt-2 text-white shadow-lg sm:px-4">
      <table className="w-full table-fixed text-center text-sm tabular-nums">
        <caption className="px-2 pb-3 pt-1">
          <div className="flex items-center justify-between gap-1 border-b border-slate-800 pb-3">
            <span className="text-left text-lg font-semibold tracking-tight capitalize">{date.toLocaleDateString("pt-BR", { month: "long" })} <span className="font-normal text-slate-400">{year}</span></span>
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
                const recorded = recordedDays.has(dateKey(selectedDate));
                const status = recorded ? "Com registros" : column === 0 ? "Descanso" : "Previsto";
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
                        className="relative inline-grid h-11 w-full max-w-11 place-items-center rounded-full font-medium text-slate-200 hover:bg-slate-800 focus-visible:outline-2 focus-visible:outline-white aria-[current=date]:after:absolute aria-[current=date]:after:bottom-1 aria-[current=date]:after:size-1 aria-[current=date]:after:rounded-full aria-[current=date]:after:bg-current aria-pressed:bg-slate-100 aria-pressed:font-bold aria-pressed:text-slate-950"
                      >
                        {day}
                        {recorded && <span aria-hidden="true" className="absolute right-0 top-0 text-xs">✓</span>}
                        {!recorded && column === 0 && <span aria-hidden="true" className="absolute right-0 top-0 text-xs">–</span>}
                      </button>
                    )}
                  </td>
                );
              })}
            </tr>
          ))}
        </tbody>
      </table>
      <p className="mt-2 text-center text-xs text-slate-300">✓ Com registros　 – Descanso</p>
    </div>
  );
}
