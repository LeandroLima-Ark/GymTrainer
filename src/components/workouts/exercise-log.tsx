"use client";

import { fetchPrevious } from "@/lib/supabase";
import { useEffect, useId, useState, type ReactNode } from "react";
import { unitLabels } from "@/data/weekly-workouts";
import { completed, describeRow, displayDate, rowLabel, type Log, type Row } from "@/lib/logs";
import { useJournal } from "./log-provider";

type FieldProps = {
  label: string;
  value: number | null;
  decimal?: boolean;
  onChange: (value: number | null) => void;
};

function LogField({ label, value, decimal, onChange }: FieldProps) {
  const [draft, setDraft] = useState<string>();
  const text = draft ?? (value === null ? "" : String(value).replace(".", ","));
  const pattern = decimal ? /^\d+(?:[.,]\d+)?$/ : /^\d+$/;
  function valid(input: string) {
    const number = Number(input.replace(",", "."));
    return !input || (pattern.test(input) && Number.isFinite(number) && (decimal || Number.isSafeInteger(number)));
  }

  return (
    <label className="min-w-0 text-sm text-slate-300">
      {label}
      <input
        className="mt-1 block min-h-11 w-full rounded-lg border border-slate-600 bg-slate-950 px-3 text-base text-white"
        type="text"
        inputMode={decimal ? "decimal" : "numeric"}
        value={text}
        aria-invalid={!valid(text)}
        onChange={event => {
          const input = event.target.value;
          setDraft(input);
          if (valid(input)) onChange(input ? Number(input.replace(",", ".")) : null);
        }}
        onBlur={() => { if (valid(text)) setDraft(undefined); }}
      />
      {!valid(text) && <span role="status">{decimal ? "Use um valor como 12,5." : "Use um número inteiro."}</span>}
    </label>
  );
}

type LogProps = { log: Log; showRows?: boolean; children: ReactNode };
export function ExerciseLog({ log, children, showRows }: LogProps) {
  const { exercise, rows } = log;
  const { owner, revision, online, update } = useJournal();
  const [open, setOpen] = useState(false);
  const [showWeight, setShowWeight] = useState(false);
  const [copyCount, setCopyCount] = useState(0);
  const panelId = useId();
  const [previous, setPrevious] = useState<Log | null>();
  const [historyError, setHistoryError] = useState(false);
  const { id, unit, combined } = exercise;
  useEffect(() => {
    if (!open || !owner || !online) return;
    let active = true;
    fetchPrevious(owner, log.date, id, unit, combined).then(record => {
      if (active) {
        setPrevious(record);
        setHistoryError(false);
      }
    }).catch(() => { if (active) setHistoryError(true); });
    return () => { active = false; };
  }, [open, owner, online, revision, log.date, id, unit, combined]);
  const weightVisible = exercise.unit === "reps" || showWeight || rows.some(row => row.kg !== null);
  const progress = completed(log);

  function change(index: number, values: Partial<Row>) {
    update?.({ ...log, rows: rows.map((row, i) => i === index ? { ...row, ...values } : row) });
  }

  return (
    <div className="exercise" data-done={progress === exercise.sets}>
      <button
        type="button"
        aria-expanded={open}
        aria-controls={panelId}
        aria-label={`${open ? "Fechar registro" : "Registrar"} — ${exercise.name}, ${progress} de ${exercise.sets} séries`}
        onClick={() => setOpen(!open)}
        className="flex min-h-11 w-full cursor-pointer items-center gap-2 rounded-xl p-3 text-left focus-visible:outline-2 focus-visible:outline-white"
      >
        {children}
        <span className="ml-auto shrink-0 text-center text-xs">
          <span className="record-action block rounded-lg px-2 py-2 font-semibold">{open ? "Fechar" : progress === exercise.sets ? "✓ Editar" : "Registrar"}</span>
          <span className="mt-1 block text-slate-300">{progress} de {exercise.sets} séries</span>
        </span>
      </button>
      {showRows && !open && rows.some(row => row.amount !== null || row.kg !== null) && (
        <ul className="series-preview">
          {rows.map((row, index) => (
            <li key={index}><span>{rowLabel(exercise, index)}</span><strong>{describeRow(row, exercise)}</strong></li>
          ))}
        </ul>
      )}
      <div hidden={!open} id={panelId} className="space-y-4 border-t border-slate-700 p-3">
        {historyError && <p className="text-sm">Não foi possível consultar a última sessão.</p>}
        {previous && (
          <div className="rounded-lg bg-slate-950 p-3 text-sm text-slate-300">
            <p className="mb-1 font-semibold text-white">Última sessão · {displayDate(previous.date)}</p>
            {previous.rows.map((row, i) => (
              <p key={i}>{rowLabel(previous.exercise, i)} — {describeRow(row, previous.exercise)}</p>
            ))}
            {previous.rows.some((row, i) => row.kg !== null && rows[i]?.kg === null) && (
              <button type="button" className="min-h-11 text-white underline" onClick={() => {
                update?.({ ...log, rows: rows.map((row, i) => ({ ...row, kg: row.kg ?? previous.rows[i]?.kg ?? null })) });
                setCopyCount(count => count + 1);
              }}>Usar carga anterior nos campos vazios</button>
            )}
          </div>
        )}
        {!weightVisible && <button className="min-h-11 text-sm underline" onClick={() => setShowWeight(true)}>Adicionar carga</button>}
        {rows.map((row, index) => (
          <fieldset key={index} className="min-w-0">
            <legend className="mb-1 font-semibold">{rowLabel(exercise, index)}</legend>
            <div className={weightVisible ? "grid grid-cols-2 gap-3" : "grid"}>
              {weightVisible && <LogField key={copyCount} label="Carga (kg)" value={row.kg} decimal onChange={kg => change(index, { kg })} />}
              <LogField label={unitLabels[exercise.unit]} value={row.amount} onChange={amount => change(index, { amount })} />
            </div>
          </fieldset>
        ))}
      </div>
    </div>
  );
}
