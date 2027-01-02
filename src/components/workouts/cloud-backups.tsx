import { useState } from "react";
import { dateKey, describeRow, logKey, logSchema, type Logs } from "@/lib/logs";
import { fetchLogs, supabase } from "@/lib/supabase";

type Props = {
  owner: string;
  disabled: boolean;
  restore: (changes: Logs, before: Logs) => Promise<void>;
};

async function loadVersions(owner: string, day: string) {
  const { data, error } = await supabase!.from("workout_backups")
    .select("id,saved_at,payload").eq("user_id", owner).eq("workout_date", day).order("id", { ascending: false });
  if (error) throw error;
  return data.map(row => ({
    id: String(row.id),
    time: new Date(row.saved_at).toLocaleTimeString("pt-BR"),
    log: logSchema.parse(row.payload),
  }));
}

export function CloudBackups({ owner, disabled, restore }: Props) {
  const [day, setDay] = useState(() => dateKey(new Date()));
  const [versions, setVersions] = useState<Awaited<ReturnType<typeof loadVersions>>>([]);
  const [before, setBefore] = useState<Logs>({});
  const [selected, setSelected] = useState("");
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState("");
  const log = versions.find(version => version.id === selected)?.log;

  function clear() {
    setVersions([]);
    setSelected("");
    setMessage("");
  }

  async function search() {
    clear();
    setBusy(true);
    try {
      const [results, current] = await Promise.all([loadVersions(owner, day), fetchLogs(owner, day)]);
      setBefore(current);
      setVersions(results);
      if (!results.length) setMessage("Nenhuma cópia para esse dia.");
    } catch {
      setMessage("Não foi possível ler as cópias. Confira a conexão e a migração de backups no Supabase.");
    } finally {
      setBusy(false);
    }
  }

  async function recover() {
    if (!log) return;
    setBusy(true);
    try {
      await restore({ [logKey(log)]: log }, before);
      clear();
      setMessage("Versão restaurada.");
    } catch {
      setMessage("Falha ao restaurar. Recarregue os dados e tente novamente.");
    } finally {
      setBusy(false);
    }
  }

  return <details className="rounded-xl border border-zinc-600 p-3">
    <summary className="py-1 font-semibold">Recuperar backup automático</summary>
    <fieldset disabled={disabled || busy} className="mt-3 grid min-w-0 gap-3">
      <label>Data do treino
        <input className="block min-h-11 w-full rounded-lg bg-zinc-950 px-2" type="date" value={day}
          onChange={event => { clear(); setDay(event.target.value); }} />
      </label>
      <button className="min-h-11 rounded-lg bg-zinc-700" disabled={!day} onClick={search}>Buscar versões</button>
      {!!versions.length && <select className="min-h-11 w-full min-w-0 rounded-lg bg-zinc-950" aria-label="Versão do exercício"
        value={selected} onChange={event => { setSelected(event.target.value); setMessage(""); }}>
        <option value="">Escolha uma versão</option>
        {versions.map(version => <option key={version.id} value={version.id}>
          {version.time} · {version.log.exercise.name}
        </option>)}
      </select>}
      {log && <>
        <strong>{log.exercise.name}</strong>
        <p>{log.rows.map(row => describeRow(row, log.exercise)).join(" / ")}</p>
        <p>Esta versão substituirá todas as séries desse exercício no dia escolhido.</p>
        <button className="min-h-11 rounded-lg bg-action font-semibold text-white" onClick={recover}>Confirmar restauração</button>
      </>}
    </fieldset>
    <p role="status">{busy ? "Aguarde…" : message}</p>
  </details>;
}
