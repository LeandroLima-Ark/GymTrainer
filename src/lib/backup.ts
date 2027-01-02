import { z } from "zod";
import { exerciseNames, phases, unitLabels, type Unit } from "../data/weekly-workouts";
import { blankLog, logKey, logSchema, type Log, type Logs } from "./logs";

const format = "gymtrainer/v1";

export function downloadBackup(logs: Logs) {
  downloadJson("gymtrainer.json", { format, logs: Object.values(logs) });
}

export function downloadJson(filename: string, content: unknown) {
  const file = JSON.stringify(content, null, 2);
  const url = URL.createObjectURL(new Blob([file], { type: "application/json" }));
  const link = document.createElement("a");
  link.href = url;
  link.download = filename;
  link.click();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}

export function parseBackup(text: string) {
  const file = z.object({ format: z.literal(format), logs: z.array(logSchema) }).strict().parse(JSON.parse(text));
  const logs: Logs = {};
  for (const log of file.logs) {
    const key = logKey(log);
    if (logs[key]) throw new Error("Registro duplicado");
    logs[key] = log;
  }
  return logs;
}

// Keep these aliases when the display names change.
const aliases = new Map<string, string>([
  ...Object.entries(exerciseNames).map(([id, name]): [string, string] => [name, id]),
  ["Cavalinho com outra pegada", "cavalinho-com-pegada-aberta"],
  ["Leg press horizontal sentado", "leg-press-horizontal"],
  ["Hack", "hack"],
]);

export function readLegacy(storage: Storage) {
  const prefix = "gymtrainer:sets:v1:";
  const skipped = new Set<string>();
  const ambiguous = new Set<string>();
  const entries = new Map<string, { date: string; name: string; id: string; combined: boolean; sets: number;
    unit?: Unit; fields: { index: number; field: "kg" | "amount"; value: number }[] }>();
  for (let i = 0; i < storage.length; i++) {
    const key = storage.key(i);
    if (!key?.startsWith(prefix)) continue;
    const [day, name, set, phase, label, extra] = key.slice(prefix.length).split(":");
    const id = aliases.get(name);
    const date = day.split("-").map(n => n.padStart(2, "0")).join("-");
    const value = storage.getItem(key)?.replace(",", ".") ?? "";
    const unit = (Object.keys(unitLabels) as Unit[]).find(u => unitLabels[u] === label);
    const phaseIndex = phases.indexOf(phase);
    if (!id || extra !== undefined || !z.iso.date().safeParse(date).success || !/^\d+$/.test(set)
      || Number(set) >= 50 || (phase !== "" && phaseIndex < 0) || (!unit && label !== "kg")
      || !(unit ? /^\d+$/ : /^\d+(\.\d+)?$/).test(value) || !Number.isFinite(Number(value))) {
      skipped.add(name || key);
      continue;
    }
    const identity = date + ":" + id;
    const combined = !!phase;
    if (!entries.has(identity)) entries.set(identity, { date, name, id, sets: 0, combined, fields: [] });
    const entry = entries.get(identity)!;
    if (entry.name !== name || entry.combined !== combined || (unit && entry.unit && unit !== entry.unit)) {
      ambiguous.add(identity);
      skipped.add(date + " — " + entry.name + " / " + name);
      continue;
    }
    if (unit) entry.unit = unit;
    entry.sets = Math.max(entry.sets, Number(set) + 1);
    const index = combined ? Number(set) * phases.length + phaseIndex : Number(set);
    entry.fields.push({ index, field: unit ? "amount" : "kg", value: Number(value) });
  }

  const logs: Logs = {};
  for (const entry of entries.values()) {
    const { date, name, id, sets, combined, unit } = entry;
    if (ambiguous.has(date + ":" + id)) continue;
    // Weight-only records have no saved measurement or target.
    const log = blankLog(date, "", { name, id, sets, combined, unit: unit ?? "reps", prescription: "" });
    for (const { index, field, value } of entry.fields) log.rows[index][field] = value;
    logs[logKey(log)] = logSchema.parse(log);
  }
  return { logs, skipped: [...skipped] };
}

export function mergeLogs(current: Log, incoming: Log, replace: boolean) {
  if (current.exercise.combined !== incoming.exercise.combined || current.exercise.unit !== incoming.exercise.unit) {
    return { conflict: true, log: replace ? incoming : current };
  }
  let conflict = false;
  const rows = Array.from({ length: Math.max(current.rows.length, incoming.rows.length) }, (_, i) => {
    const original = current.rows[i];
    const added = incoming.rows[i];
    if (!original || !added) return original ?? added;
    function select(a: number | null, b: number | null) {
      if (a !== null && b !== null && a !== b) conflict = true;
      return replace ? b ?? a : a ?? b;
    }
    return { kg: select(original.kg, added.kg), amount: select(original.amount, added.amount) };
  });
  const base = current.exercise.prescription ? current : incoming;
  const exercise = { ...base.exercise, sets: Math.max(current.exercise.sets, incoming.exercise.sets) };
  return { conflict, log: { ...base, exercise, rows } };
}
