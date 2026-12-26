"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useLocalDay } from "@/hooks/use-local-day";
import { dateKey, displayDate } from "@/lib/logs";
import { monday, offsetDate, sessionFor, suggestedRoutine, trainingWeek } from "@/lib/training-week";
import { workoutForDate } from "@/data/weekly-workouts";
import { useJournal } from "./log-provider";

export function WeekPlan() {
  const day = useLocalDay();
  const router = useRouter();
  const { logs, choose, update, choices, weekStart } = useJournal();
  if (day === null) return <p role="status">Carregando a semana…</p>;

  const today = new Date(day);
  const key = dateKey(today);
  const start = monday(today);
  const week = trainingWeek(today);
  const sessions = week.map(item => sessionFor(offsetDate(start, item.index), logs));
  const active = sessions.find(item => item.day === key)!;
  const target = active.records.length ? active.routine.source : choices[key] ??
    (weekStart === week[0].source ? suggestedRoutine(today, logs).source : key);
  const required = week.filter(item => !item.rest);
  const completed = new Set(sessions.filter(item => item.complete && !item.routine.rest).map(item => item.routine.source)).size;
  const count = sessions.filter(item => item.records.length).length;
  const series = sessions.reduce((sum, item) => sum + item.done, 0);

  return <>
    <section className="week-summary" aria-label="Progresso semanal">
      <p className="eyebrow">{displayDate(week[0].source).slice(0, 5)} — {displayDate(week[6].source).slice(0, 5)}</p>
      <h2>{completed} de {required.length} treinos completos</h2>
      <div className="week-meter" aria-hidden="true">
        {required.map(item => {
          const done = sessions.filter(entry => entry.records.length && entry.routine.source === item.source);
          return <span key={item.source} data-state={done.some(entry => entry.complete) ? "done" : done.length ? "partial" : "empty"} />;
        })}
      </div>
      <p>{series} {series === 1 ? "série concluída" : "séries concluídas"} · {count} {count === 1 ? "dia" : "dias"} com registros</p>
    </section>
    <div className="grid gap-3">
      {week.map(item => {
        const matches = sessions.filter(entry => entry.records.length && entry.routine.source === item.source);
        const session = matches.find(entry => entry.complete) ?? matches.at(-1);
        const selected = item.source === target;
        const dayOff = !item.groups.length;
        const items = item.groups.flatMap(group => group.items);
        const alternate = item.index === 1 ? workoutForDate(offsetDate(start, 8)) : null;
        return <details key={item.source} className="plan-card" data-selected={selected}>
          <summary>
            <span className="plan-day">{item.day.slice(0, 3)}<b>{item.source.slice(-2)}</b></span>
            <span className="min-w-0 flex-1">
              <strong>{item.title}</strong>
              <span className="plan-meta">{dayOff ? "Recuperação" : item.rest ? "Descanso ativo · Opcional" : [items.length + " exercícios", item.duration].filter(Boolean).join(" · ")}</span>
              {session ? <span className="plan-status" data-complete={session.complete}>
                {session.complete ? "Concluído" : session.done + "/" + session.total + " séries"} · {displayDate(session.day).slice(0, 5)}
              </span> : selected && <span className="plan-status">Hoje</span>}
            </span>
            <svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" className="size-5">
              <path d="m6 9 6 6 6-6" strokeLinecap="round" strokeLinejoin="round"/>
            </svg>
          </summary>
          <div className="plan-body">
            <div className="plan-links">
              {selected ? <Link href="/">{active.records.length ? "Ver treino de hoje" : "Abrir hoje"}</Link>
                : choose && update && !active.records.length && !dayOff && <button onClick={() => {
                  choose(key, item.source);
                  router.push("/");
                }}>Fazer hoje</button>}
              <Link href={"/calendario?dia=" + (session?.day ?? item.source)}>
                {session ? "Ver séries" : "Ver no calendário"}
              </Link>
            </div>
            {dayOff && <p className="py-2 text-sm">Você também pode escolher uma ficha de treino no domingo.</p>}
            {item.groups.map(group => <section key={group.title}>
              {group.title && <h3 className="pt-3 font-bold">{group.title}</h3>}
              <ul>{group.items.map(exercise => <li key={exercise.id}>
                <span>{exercise.name}</span><span>{exercise.prescription}</span>
              </li>)}</ul>
            </section>)}
            {alternate && <details className="py-3 text-sm text-indigo-200">
              <summary>Próxima terça · {alternate.title}</summary>
              <ul>{alternate.groups[0].items.map(exercise => <li key={exercise.id}>
                <span>{exercise.name}</span><span>{exercise.prescription}</span>
              </li>)}</ul>
            </details>}
          </div>
        </details>;
      })}
    </div>
  </>;
}
