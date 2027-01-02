import { ExercisePhoto } from "./exercise-photo";
import { ActivityTimer } from "./activity-timer";
import { activityOf, labels, activities } from "@/lib/activities";
import { useLocalDay } from "@/hooks/use-local-day";
import { sessionFor, suggestedRoutine, trainingWeek } from "@/lib/training-week";
import type { Exercise } from "@/data/weekly-workouts";
import { blankLog, completed, dateKey, describeRow, rowLabel, type Log } from "@/lib/logs";
import { ExerciseLog } from "./exercise-log";
import { usePlans } from "./plan-provider";
import { useJournal } from "./log-provider";

type WorkoutProps = { date: Date; layout?: "home" | "agenda"; canLog?: boolean };

function ExerciseSummary({ exercise, compact }: { exercise: Exercise; compact: boolean }) {
  return (
    <>
      <ExercisePhoto id={exercise.id} compact={compact} />
      <span className="min-w-0 break-words">
        <span className="block font-semibold">{exercise.name}</span>
        <span className="mt-1 block text-sm text-slate-300">{exercise.prescription}</span>
      </span>
    </>
  );
}

function RecordedSets({ log }: { log: Log }) {
  return (
    <li className="py-3">
      <div className="flex items-center gap-3"><ExerciseSummary exercise={log.exercise} compact /></div>
      <ul className="mt-2 text-sm text-slate-300">
        {log.rows.map((row, i) => (
          <li key={i} className="flex flex-wrap justify-between gap-1 py-1">
            <span>{rowLabel(log.exercise, i)}</span>
            <strong>{describeRow(row, log.exercise)}</strong>
          </li>
        ))}
      </ul>
    </li>
  );
}

export function WorkoutForDate({ date, layout = "home", canLog = layout === "home" }: WorkoutProps) {
  const { logs, update, choices, choose, weekStart } = useJournal();
  const { plans } = usePlans();
  const agenda = layout === "agenda";
  const today = useLocalDay();
  const isToday = today !== null && dateKey(new Date(today)) === dateKey(date);
  const { day, routine, planned: scheduled, records } = sessionFor(date, logs, plans);
  const week = trainingWeek(date, plans);
  const suggestion = isToday && weekStart === week[0].source ? suggestedRoutine(date, logs, plans) : scheduled;
  const workout = records.length ? routine : week.find(item => item.source === choices[day]) ?? suggestion;
  const title = records.find(log => log.title)?.title || workout.title;
  const switched = workout.source !== day;
  const editable = canLog && update;
  const plannedIds = workout.groups.flatMap(group => group.items.map(item => item.id));
  const exercises = workout.groups.flatMap(group => group.items);
  const sections = activities.map(kind => {
    const items = exercises.filter(item => activityOf(item) === kind);
    const total = items.reduce((sum, item) => sum + (logs[day + ":" + item.id]?.exercise.sets ?? item.sets), 0);
    const done = items.reduce((sum, item) => {
      const log = logs[day + ":" + item.id];
      return sum + (log ? completed(log) : 0);
    }, 0);
    return { kind, done, total };
  }).filter(section => section.total);
  const extra = records.filter(log => !plannedIds.includes(log.exercise.id));

  return (
    <section className={agenda ? "overflow-hidden rounded-3xl border border-slate-800 bg-slate-900" : "mx-auto max-w-3xl"}>
      <header className={agenda ? "session compact" : "session"}>
        <p className="eyebrow">{scheduled.day} · {date.toLocaleDateString("pt-BR", { day: "2-digit", month: "short" })}</p>
        <h2>{title}</h2>
        <p className="text-sm text-slate-300">
          {workout.rest && exercises.length > 0 && "Descanso ativo · Opcional · "}
          {exercises.length ? [exercises.length + " exercícios", workout.duration].filter(Boolean).join(" · ") : "Dia livre para recuperação"}
        </p>
        {switched && <p className="mt-3 text-sm font-semibold text-indigo-100">
          {records.length ? "Ficha de " : choices[day] ? "Escolha de " : "Retomar · "}{workout.day.toLowerCase()}
        </p>}
        {editable && !records.length && choose && (
          <div className="routine-actions">
            <label>Trocar treino
              <select aria-label="Trocar treino" value={workout.source} onChange={event => choose(day, event.target.value)}>
                {week.map(item => <option key={item.source} value={item.source}>
                  {item.day} · {item.title}
                </option>)}
              </select>
            </label>
            {switched && <button onClick={() => choose(day, day)}>Seguir a ficha do dia</button>}
          </div>
        )}
        {canLog && sections.map(({ kind, done, total }) => (
          <div className="progress" key={kind}>
            <span>{labels[kind]} · {done} de {total} séries</span><strong>{Math.round(done / total * 100)}%</strong>
            <progress aria-label={labels[kind] + " · séries concluídas"} value={done} max={total} />
          </div>
        ))}
      </header>
      {today !== null && date.getTime() <= today && <ActivityTimer key={day} day={day} today={isToday} />}
      {extra.length > 0 ? (
        <ul className="divide-y divide-slate-800 px-4">
          {extra.map(log => <RecordedSets key={log.exercise.id} log={log} />)}
        </ul>
      ) : null}
      {workout.groups.map(group => (
        <div key={group.title} className={agenda ? "border-t border-slate-800 px-3 py-3" : "mb-6"}>
          {group.title && <h3 className="mb-3 text-lg font-bold">{group.title}</h3>}
          <ul className={agenda ? "grid gap-3" : "grid items-start gap-3"}>
            {group.items.map(exercise => {
              const record = logs[day + ":" + exercise.id];
              const planned = { ...blankLog(day, workout.title, exercise), plannedDate: workout.source };
              const compatibleLegacy = record && !record.exercise.prescription
                && record.exercise.combined === exercise.combined
                && record.rows.length <= planned.rows.length
                && (record.exercise.unit === exercise.unit || record.rows.every(row => row.amount === null));
              const log = compatibleLegacy
                ? { ...planned, rows: planned.rows.map((row, i) => record.rows[i] ?? row) }
                : record ?? planned;
              const content = <ExerciseSummary exercise={log.exercise} compact={agenda} />;
              return (
                <li key={exercise.id} className="min-w-0">
                  {editable ? (
                    <ExerciseLog key={day + workout.source} log={log} showRows={agenda}>{content}</ExerciseLog>
                  ) : (
                    <div className="flex items-center gap-3 rounded-xl bg-slate-900 p-3">{content}</div>
                  )}
                </li>
              );
            })}
          </ul>
        </div>
      ))}
    </section>
  );
}
