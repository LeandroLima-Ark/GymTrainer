"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { weeklyWorkouts, workoutForDate } from "@/data/weekly-workouts";
import { useLocalDay } from "@/hooks/use-local-day";
import { dateKey, displayDate } from "@/lib/logs";
import { addMonths, planAt, type CustomDay, type Plan } from "@/lib/plans";
import { offsetDate } from "@/lib/training-week";
import { useJournal } from "./log-provider";
import { usePlans } from "./plan-provider";
import { PlanItem } from "./plan-item";
import { splitActivities } from "@/lib/activities";
import { ExercisePicker } from "./exercise-picker";

export function PlanEditor() {
  const day = useLocalDay();
  const { logs, update, owner } = useJournal();
  const { plans } = usePlans();
  if (day === null || (owner && !update)) return <p role="status">Abrindo ficha…</p>;
  const today = new Date(day);
  const started = Object.values(logs).some(log => log.date === dateKey(today));
  const start = dateKey(offsetDate(today, started ? 1 : 0));
  return <Editor key={start} started={started} start={start} current={planAt(plans, start)} />;
}

function Editor({ start, current, started }: { started: boolean; start: string; current?: Plan }) {
  const router = useRouter();
  const { owner, choose } = useJournal();
  const { save } = usePlans();
  const first = new Date(start + "T00:00:00");
  const firstIndex = (first.getDay() + 6) % 7;
  const [index, select] = useState(firstIndex);
  const [days, setDays] = useState<Plan["days"]>(() => current?.days ?? Array(7).fill(null));
  const [months, setMonths] = useState(current?.until ? "keep" : "");
  const [picker, setPicker] = useState(false);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const until = months === "keep" ? current!.until : months ? addMonths(start, Number(months)) : null;
  const original = workoutForDate(offsetDate(first, (index - firstIndex + 7) % 7));
  const custom = days[index];
  const day = custom ?? { title: original.title, rest: !!original.rest,
    items: original.groups.flatMap(group => group.items) };
  const off = day.rest && day.items.length === 0 && day.title === "Descanso";
  const type = !custom ? "default" : off ? "rest" : day.rest ? "active" : "training";

  function change(next: CustomDay | null) {
    setDays(days.map((value, position) => position === index ? next : value));
    setError("");
  }

  async function submit() {
    const invalid = days.findIndex(value => value && (!value.title.trim() || (!value.items.length && (!value.rest || value.title !== "Descanso"))
      || value.items.some(item => !item.prescription.split("×").at(-1)?.trim())));
    if (invalid >= 0) {
      select(invalid);
      setError(weeklyWorkouts[invalid].day + ": preencha o nome, os exercícios e as metas ou escolha descanso.");
      return;
    }
    setSaving(true);
    try {
      await save({ start, until: days.some(Boolean) ? until : null, days });
      choose?.(start, start);
      router.push("/exercicios");
    } catch {
      setError("Não foi possível salvar. Revise a ficha e o espaço disponível no aparelho.");
      setSaving(false);
    }
  }

  return <>
    {started && <p className="mb-3 text-sm text-highlight">Você já registrou séries hoje. A nova ficha começa amanhã.</p>}
    <section className="week-summary">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div><span className="eyebrow">Início</span><strong className="block text-xl">{displayDate(start)}</strong></div>
        <label className="flex-1 sm:max-w-60">Duração opcional
          <select value={months} onChange={e => setMonths(e.target.value)}>
            <option value="">Sem prazo</option>
            {current?.until && <option value="keep">Manter término</option>}
            {Array.from({ length: 24 }, (_, i) => <option value={i + 1} key={i}>{i + 1} {i ? "meses" : "mês"}</option>)}
          </select>
        </label>
      </div>
      <p className="mt-3">{until ? "A ficha padrão volta em " + displayDate(until) + "." : "A semana se repete até você mudar a ficha."}</p>
    </section>
    {!current && !days.some(Boolean) && <button
      className="mb-4 min-h-11 w-full rounded-xl border border-zinc-700 text-sm text-highlight"
      onClick={() => setDays(weeklyWorkouts.map(() => ({ title: "Descanso", rest: true, items: [] })))}>
      Começar com a semana em branco
    </button>}
    <div className="mb-4 grid grid-cols-7 gap-1" role="group" aria-label="Dia da semana">
      {weeklyWorkouts.map(({ day }, i) => <button key={day} className="weekday" aria-pressed={index === i}
        aria-label={day + (days[i] ? " personalizado" : "")} onClick={() => select(i)}>
        {day.slice(0, 3)}<span data-active={!!days[i]} />
      </button>)}
    </div>
    <section className="plan-card p-4 sm:p-6">
      <h2 className="text-xl font-bold">{original.day}</h2>
      <label className="mt-3 block">Rotina
        <select value={type} onChange={e => {
          const value = e.target.value;
          if (value === "default") change(null);
          else if (value === "rest") change({ title: "Descanso", rest: true, items: [] });
          else change({ ...day, title: off ? (value === "active" ? "Cardio" : "Meu treino") : day.title,
            rest: value === "active" });
        }}>
          <option value="default">Padrão · {index === 1 ? "Alternar pernas A/B" : original.title}</option>
          <option value="training">Treino personalizado</option>
          <option value="active">Descanso ativo · cardio opcional</option>
          <option value="rest">Descanso</option>
        </select>
      </label>
      {!custom && <p className="mt-3 text-sm text-zinc-300">Edite para personalizar apenas este dia.{index === 1 && " Ao editar, a terça passará a repetir a mesma ficha."}</p>}
      {!off && <label className="mt-4 block">Nome do treino
        <input value={day.title} maxLength={80} onChange={e => change({ ...day, title: e.target.value })} />
      </label>}
      <div className="my-4 flex flex-wrap items-center justify-between gap-1">
        <strong>{day.items.length} exercícios</strong>
        {!!day.items.length && <button className="min-h-11 text-sm text-highlight" onClick={() =>
          change({ title: "", rest: false, items: [] })}>Começar do zero</button>}
      </div>
      <button className="primary" disabled={day.items.length >= 40} onClick={() => setPicker(true)}>+ Adicionar exercícios</button>
      {splitActivities(day.items).map(group => <section key={group.title} className="mt-5">
        <h3 className="mb-2 font-semibold text-highlight">{group.title} · {group.items.length}</h3>
        <ul>
          {group.items.map(item => <PlanItem key={item.id} item={item}
            change={updated => change({ ...day, items: day.items.map(value => value === item ? updated : value) })}
            remove={() => change({ ...day, items: day.items.filter(value => value !== item) })} />)}
        </ul>
      </section>)}
    </section>
    {picker && <ExercisePicker items={day.items} close={() => setPicker(false)} add={added => {
      change({ title: off ? "Meu treino" : day.title, rest: off ? false : day.rest, items: [...day.items, ...added] });
      setPicker(false);
    }} />}
    <div className="save-plan">
      {error && <p role="alert" className="mb-2 text-sm text-rose-200">{error}</p>}
      <button className="primary" disabled={saving} onClick={submit}>{saving ? "Salvando…" : "Salvar semana"}</button>
      <p className="mt-2 text-center text-xs text-zinc-300">
        {!owner && "Salvo apenas neste navegador. "}
        {days.some(Boolean) ? "Semana fixa, sem antecipar treinos pendentes." : "Todos os dias seguem a ficha padrão."}
      </p>
    </div>
  </>;
}
