import { unitLabels, type Exercise, type Unit } from "@/data/weekly-workouts";
import { ExercisePhoto } from "./exercise-photo";

type Props = { item: Exercise; change: (value: Exercise) => void; remove: () => void };

export function PlanItem({ item, change, remove }: Props) {
  const target = item.prescription.replace(/^\d+×\s*/, "").replace(/(\d)\s*(segundos|min|s)$/i, "$1");
  function update(sets: number, value: string, unit: Unit) {
    const suffix = unit === "reps" || !value.trim() ? "" : unit === "seconds" ? " s" : " min";
    change({ ...item, sets, unit, prescription: sets + "×" + value + suffix });
  }
  return <li className="border-t border-slate-700 py-4">
    <div className="flex items-center gap-3">
      <ExercisePhoto id={item.id} compact />
      <strong className="min-w-0 flex-1 break-words text-sm">{item.name}</strong>
      <button aria-label={"Remover " + item.name} className="size-11 text-xl text-rose-200" onClick={remove}>×</button>
    </div>
    <div className="mt-3 grid grid-cols-[4rem_1fr_1.35fr] gap-2">
      <label>Séries
        <select value={item.sets} onChange={e => update(Number(e.target.value), target, item.unit)}>
          {Array.from({ length: 50 }, (_, i) => <option key={i}>{i + 1}</option>)}
        </select>
      </label>
      <label className={item.combined ? "col-span-2" : ""}>Meta
        <input value={target} maxLength={100} placeholder="8–12" onChange={e => update(item.sets, e.target.value, item.unit)} />
      </label>
      {!item.combined && <label>Medida
        <select value={item.unit} onChange={e => update(item.sets, target, e.target.value as Unit)}>
          {Object.entries(unitLabels).map(([value, label]) => <option key={value} value={value}>{label}</option>)}
        </select>
      </label>}
    </div>
  </li>;
}
