import { useEffect, useRef, useState } from "react";
import { library, normalize } from "@/data/exercise-library";
import type { Exercise } from "@/data/weekly-workouts";
import { ExercisePhoto } from "./exercise-photo";

const muscles = [...new Set(library.map(item => item.muscle))].sort();
const equipment = [...new Set(library.map(item => item.equipment))].sort();

type Props = { items: Exercise[]; add: (items: Exercise[]) => void; close: () => void };

export function ExercisePicker({ items, add, close }: Props) {
  const ref = useRef<HTMLDialogElement>(null);
  const [query, setQuery] = useState("");
  const [category, setCategory] = useState("all");
  const [muscle, setMuscle] = useState("");
  const [tool, setTool] = useState("");
  const [limit, setLimit] = useState(20);
  const [selected, setSelected] = useState<Exercise[]>([]);
  useEffect(() => {
    const dialog = ref.current!;
    dialog.showModal();
    return () => dialog.close();
  }, []);

  const terms = normalize(query).trim().split(/\s+/);
  const matches = library.filter(item => (!tool || item.equipment === tool)
    && (category === "all" || item.cardio === (category === "cardio"))
    && (!muscle || item.muscle === muscle) && terms.every(term => item.search.includes(term)));
  return <dialog ref={ref} aria-labelledby="catalog-title" onCancel={close} className="picker">
    <div className="flex items-center justify-between">
      <h2 id="catalog-title" className="text-xl font-bold">Exercícios e máquinas</h2>
      <button className="size-11 text-2xl" aria-label="Fechar catálogo" onClick={close}>×</button>
    </div>
    <input type="search" aria-label="Buscar exercício" placeholder="Buscar supino, cardio, leg press…"
      value={query} onChange={e => setQuery(e.target.value)} />
    <div className="grid grid-cols-3 gap-2" role="group" aria-label="Atividade">
      {Object.entries({ all: "Todos", training: "Treino", cardio: "Cardio" }).map(([key, label]) =>
        <button key={key} aria-pressed={category === key}
          className="min-h-11 rounded-xl bg-slate-800 text-sm aria-pressed:bg-indigo-200 aria-pressed:text-slate-950"
          onClick={() => { setCategory(key); setLimit(20); }}>{label}</button>)}
    </div>
    <div className="grid grid-cols-2 gap-2">
      <select aria-label="Músculo" value={muscle} onChange={e => setMuscle(e.target.value)}>
        <option value="">Músculos</option>
        {muscles.map(value => <option key={value}>{value}</option>)}
      </select>
      <select aria-label="Equipamento" value={tool} onChange={e => setTool(e.target.value)}>
        <option value="">Equipamento</option>
        {equipment.map(value => <option key={value}>{value}</option>)}
      </select>
    </div>
    <div className="flex justify-between text-xs text-slate-300">
      <span role="status">{matches.length} resultados</span>
      <a href="https://github.com/yuhonas/free-exercise-db" className="underline" target="_blank" rel="noreferrer">Free Exercise DB ↗</a>
    </div>
    <div className="min-h-0 flex-1 overflow-y-auto overscroll-contain" key={[query, muscle, tool, category].join(":")}>
      {!matches.length && <p className="py-6 text-center">Tente outro termo ou remova um filtro.</p>}
      {matches.slice(0, limit).map(({ exercise, muscle, equipment, cardio }) => {
        const included = items.some(x => x.id === exercise.id);
        const checked = selected.includes(exercise);
        return <button key={exercise.id} type="button" aria-pressed={included || checked}
          disabled={included || (!checked && selected.length + items.length >= 40)}
          className="match" onClick={() => setSelected(checked
            ? selected.filter(item => item !== exercise) : [...selected, exercise])}>
          <ExercisePhoto id={exercise.id} compact />
          <span className="min-w-0 flex-1 break-words">{exercise.name}
            <small className="block text-slate-300">{cardio ? "Cardio" : muscle} · {equipment}</small>
          </span>
          <span className="text-xl text-indigo-200">{included || checked ? "✓" : "+"}</span>
        </button>;
      })}
      {matches.length > limit && <button className="min-h-12 w-full text-indigo-200" onClick={() => setLimit(limit + 20)}>Ver mais</button>}
    </div>
    <button className="primary" disabled={!selected.length} onClick={() => add(selected)}>Adicionar selecionados ({selected.length})</button>
  </dialog>;
}
