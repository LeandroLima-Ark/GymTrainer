import { useEffect, useState } from "react";
import { DumbbellIcon, PulseIcon } from "@/components/icons";
import { activities, duration, elapsed, labels, span, type Interval } from "@/lib/activities";
import { dateKey, displayDate } from "@/lib/logs";
import { useJournal } from "./log-provider";
import { fetchIntervals, useTimer } from "./timer-provider";

const time = (value: string) => new Date(value).toLocaleTimeString("pt-BR");

export function ActivityTimer({ day, today }: { day: string; today: boolean }) {
  const { owner, online } = useJournal();
  const { store, busy, toggle, error, retry } = useTimer();
  const [history, setHistory] = useState<Interval[] | null>();
  const [attempt, setAttempt] = useState(0);
  const [now, setNow] = useState(() => Date.now());
  const active = store?.running;
  const running = active?.workout_date === day ? active : undefined;
  const previous = today && active && !running ? active : undefined;

  useEffect(() => {
    if (!active) return;
    function tick() { setNow(Date.now()); }
    const interval = window.setInterval(tick, 1000);
    document.addEventListener("visibilitychange", tick);
    return () => {
      clearInterval(interval);
      document.removeEventListener("visibilitychange", tick);
    };
  }, [active]);

  useEffect(() => {
    if (!owner || today || !online) return;
    let live = true;
    fetchIntervals(owner, day).then(data => { if (live) setHistory(data); })
      .catch(() => { if (live) setHistory(null); });
    return () => { live = false; };
  }, [day, owner, today, online, attempt, store?.pending]);

  const all = [...(history ?? []), ...(store?.saved ?? []), ...(store?.pending ?? [])];
  const rows = [...new Map(all.filter(row => row.workout_date === day).map(row => [row.id, row])).values()]
    .sort((a, b) => Date.parse(a.started_at) - Date.parse(b.started_at));
  const totals = elapsed(rows, running, now);
  if (!today && !rows.length && !running && history !== null) return null;
  return <section className="activity-timer" aria-label="Duração do dia">
    <div className="flex items-center justify-between gap-2 text-sm">
      <h3 className="font-semibold">Tempo total</h3>
      <strong className="tabular-nums">{duration(totals.training + totals.cardio)}</strong>
    </div>
    {previous && <div className="mt-3 text-sm">
      {labels[previous.activity]} de {displayDate(previous.workout_date)} · {duration(span(previous.started_at, now))}
      <button className="block min-h-11 underline" disabled={busy} onClick={() => toggle(previous.activity)}>Finalizar sessão anterior</button>
    </div>}
    <div className="mt-3 grid grid-cols-2 gap-2">
      {activities.map(kind => {
        const on = running?.activity === kind;
        const name = labels[kind];
        return <div key={kind} className="clock" data-kind={kind} data-running={on}>
          <h4>{kind === "training" ? <DumbbellIcon /> : <PulseIcon />}{name}</h4>
          <div role="timer" aria-label={"Duração de " + name} className="my-1 text-xl font-semibold tabular-nums sm:text-2xl">
            {duration(totals[kind])}
          </div>
          {on && <p className="mb-2 text-xs">Desde {time(running.started_at)}</p>}
          {today && <button disabled={!store || busy || (!!active && !on)}
            onClick={() => toggle(kind)}>{on ? "Finalizar" : "Iniciar"} {name.toLowerCase()}</button>}
        </div>;
      })}
    </div>
    {rows.length > 0 && <details className="mt-2 text-sm text-zinc-300">
      <summary className="py-3">Horários de início e fim ({rows.length})</summary>
      {rows.map(row => <div key={row.id} className="flex flex-wrap justify-between gap-1 py-1 tabular-nums">
        <span>{labels[row.activity]}</span>
        <span>{time(row.started_at)} – {time(row.ended_at)}
          {dateKey(new Date(row.ended_at)) !== day && " em " + displayDate(dateKey(new Date(row.ended_at)))}</span>
        <span>{duration(span(row.started_at, Date.parse(row.ended_at)))}</span>
      </div>)}
    </details>}
    {today && <p className="mt-2 text-xs text-zinc-300" role="status">
      {!owner ? "Tempos salvos apenas neste navegador." : store?.pending.length
        ? "Tempo salvo no aparelho. Sincronização pendente." : running ? "O tempo será sincronizado ao finalizar." : ""}
    </p>}
    {(error || history === null) && <button className="min-h-11 text-sm text-amber-200"
      onClick={() => { retry(); setAttempt(value => value + 1); }}>
      {error || "Tempos indisponíveis."} Tentar novamente
    </button>}
  </section>;
}
