"use client";

import { useState, type ReactNode } from "react";

type FieldProps = {
  storageKey: string;
  label: string;
  decimal?: boolean;
};

function LogField({ storageKey, label, decimal = false }: FieldProps) {
  const [value, setValue] = useState(() => {
    try {
      return localStorage.getItem(storageKey) ?? "";
    } catch {
      return "";
    }
  });
  const [error, setError] = useState("");

  function update(input: string) {
    setValue(input);
    const valid = decimal ? /^\d+(?:[.,]\d+)?$/ : /^\d+$/;
    if (input && !valid.test(input)) {
      setError(decimal ? "Use um valor como 12,5." : "Use um número inteiro.");
      return;
    }
    try {
      if (input) localStorage.setItem(storageKey, input);
      else localStorage.removeItem(storageKey);
      setError("");
    } catch {
      setError("O navegador não conseguiu salvar este valor.");
    }
  }

  return (
    <label className="min-w-0 text-sm text-slate-300">
      {label}
      <input
        className="mt-1 block min-h-11 w-full rounded-lg border border-slate-600 bg-slate-950 px-3 text-base text-white"
        type="text"
        inputMode={decimal ? "decimal" : "numeric"}
        value={value}
        aria-invalid={Boolean(error)}
        onChange={(event) => update(event.target.value)}
      />
      {error && <span role="status">{error}</span>}
    </label>
  );
}

type LogProps = { date: Date; exercise: string; prescription: string; children: ReactNode };

export function ExerciseLog({ date, exercise, prescription, children }: LogProps) {
  const day = [date.getFullYear(), date.getMonth() + 1, date.getDate()].join("-");
  const prefix = `gymtrainer:sets:v1:${day}:${exercise}`;
  const setCount = Number(prescription.match(/^(\d+)×/)?.[1] ?? 1);
  const phases = prescription.includes("bilateral") ? ["Perna esquerda", "Perna direita", "Bilateral"] : [""];
  let measure = "Repetições";
  if (/\bmin\b/.test(prescription)) measure = "Minutos";
  else if (/\d\s*s\b|segundos/.test(prescription)) measure = "Segundos";

  return (
    <details className="group rounded-xl border border-slate-700 bg-slate-900">
      <summary className="flex min-h-11 cursor-pointer list-none items-center gap-3 rounded-xl p-3 focus-visible:outline-2 focus-visible:outline-white [&::-webkit-details-marker]:hidden">
        {children}
        <span aria-hidden="true" className="ml-auto shrink-0 px-1 text-slate-300 group-open:rotate-180">⌄</span>
        <span className="sr-only">Registrar séries</span>
      </summary>
      <div className="space-y-4 border-t border-slate-700 p-3">
        {Array.from({ length: setCount }, (_, index) => (
          <fieldset key={index} className="min-w-0 space-y-2">
            <legend className="font-semibold">Série {index + 1}</legend>
            {phases.map((phase) => {
              const row = `${prefix}:${index}:${phase}`;
              return (
                <div key={phase}>
                  {phase && <p className="mb-1 text-sm">{phase}</p>}
                  <div className="grid grid-cols-2 gap-3">
                    <LogField storageKey={`${row}:kg`} label="Carga (kg)" decimal />
                    <LogField storageKey={`${row}:${measure}`} label={measure} />
                  </div>
                </div>
              );
            })}
          </fieldset>
        ))}
        <p className="text-xs text-slate-400">Salvamento automático neste navegador.</p>
      </div>
    </details>
  );
}
