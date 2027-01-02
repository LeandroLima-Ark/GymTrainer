import { fetchLogs } from "@/lib/supabase";
import { CloudBackups } from "./cloud-backups";
import { exportAccount } from "@/lib/account-export";
import { useState } from "react";
import { downloadBackup, mergeLogs, parseBackup, readLegacy } from "@/lib/backup";
import { describeRow, displayDate, rowLabel, type Logs } from "@/lib/logs";

type Props = { owner: string; disabled: boolean; restore: (changes: Logs, before: Logs) => Promise<void> };

export function BackupPanel({ owner, disabled, restore }: Props) {
  const [logs, setLogs] = useState<Logs>({});
  const [busy, setBusy] = useState(false);
  const [preview, setPreview] = useState<Logs>();
  const [replace, setReplace] = useState<boolean>();
  const [message, setMessage] = useState("");

  async function load(action: (records: Logs) => void) {
    setBusy(true);
    setMessage("");
    try {
      action(await fetchLogs(owner));
    } catch {
      setMessage("Não foi possível carregar o histórico completo. Tente novamente.");
    } finally {
      setBusy(false);
    }
  }

  async function review(records: Logs, skipped: string[] = []) {
    setPreview(undefined);
    await load(current => {
      setLogs(current);
      setReplace(undefined);
      setPreview(records);
      setMessage(skipped.length ? "Confira os itens sem correspondência: " + skipped.join(", ") : "");
    });
  }

  const changes: Logs = {};
  const conflicts: string[] = [];
  for (const [key, incoming] of Object.entries(preview ?? {})) {
    const current = logs[key];
    if (!current) {
      changes[key] = incoming;
      continue;
    }
    const result = mergeLogs(current, incoming, replace === true);
    if (result.conflict) conflicts.push(key);
    if (JSON.stringify(result.log) !== JSON.stringify(current)) changes[key] = result.log;
  }
  const count = Object.keys(changes).length;

  return (
    <div className="space-y-3">
      <CloudBackups owner={owner} disabled={disabled || busy} restore={restore} />
      <details>
        <summary className="min-h-11 py-3 text-highlight">Baixar meus dados</summary>
        <p>Inclui as séries, fichas, tempos e versões já sincronizados. É um arquivo para consulta. Para restaurar séries, use a exportação de séries abaixo.</p>
        <button className="mt-2 min-h-11 rounded-lg bg-zinc-700 px-3" disabled={disabled || busy} onClick={async () => {
          setBusy(true);
          setMessage("");
          try { await exportAccount(owner); }
          catch { setMessage("Não foi possível exportar seus dados. Confira a conexão e tente novamente."); }
          finally { setBusy(false); }
        }}>Baixar dados sincronizados</button>
      </details>
      <button className="min-h-11 rounded-lg bg-zinc-700 px-3" disabled={disabled || busy} onClick={() => load(downloadBackup)}>
        Exportar séries em JSON
      </button>
      <fieldset disabled={disabled || busy} className="grid min-w-0 gap-3 disabled:opacity-60">
        {process.env.NODE_ENV === "development" && <button className="min-h-11 rounded-lg border border-zinc-600" onClick={() => {
          try {
            const result = readLegacy(localStorage);
            review(result.logs, result.skipped);
          } catch {
            setPreview(undefined);
            setMessage("Não foi possível ler os registros deste navegador.");
          }
        }}>Revisar registros antigos deste navegador</button>}
        <label>Restaurar séries em JSON
          <input type="file" accept=".json,application/json" className="block w-full py-2 file:mr-2 file:rounded file:bg-zinc-700 file:p-2"
            onChange={async event => {
              const file = event.target.files?.[0];
              if (!file) return;
              event.target.value = "";
              try {
                review(parseBackup(await file.text()));
              } catch {
                setPreview(undefined);
                setMessage("Arquivo incompleto, inválido ou com registros duplicados. Nenhuma alteração foi feita.");
              }
            }} />
        </label>
        {preview && (
          <>
            <p>{count} registro(s) para importar. {conflicts.length} conflito(s).</p>
            <div className="max-h-64 space-y-3 overflow-y-auto">
              {Array.from(new Set([...conflicts, ...Object.keys(changes)])).map(key => {
                const incoming = preview[key];
                const current = logs[key];
                return (
                  <div key={key} className="border-t border-zinc-700 pt-2">
                    <strong>{displayDate(incoming.date)} · {incoming.exercise.name}</strong>
                    {current && <p>Atual — {current.rows.map(row => describeRow(row, current.exercise)).join(" / ")}</p>}
                    {incoming.rows.map((row, index) => (
                      <p key={index}>{rowLabel(incoming.exercise, index)} — {describeRow(row, incoming.exercise)}</p>
                    ))}
                  </div>
                );
              })}
            </div>
            {!!conflicts.length && (
              <fieldset className="grid gap-2">
                <legend>Para todos os conflitos</legend>
                {[false, true].map(option => (
                  <label key={String(option)} className="py-1">
                    <input type="radio" name="conflict" checked={replace === option} onChange={() => setReplace(option)} />
                    {option ? " Usar os valores da cópia" : " Manter os valores da conta"}
                  </label>
                ))}
              </fieldset>
            )}
            <button className="min-h-11 rounded-lg bg-white text-zinc-950 disabled:opacity-50"
              disabled={!count || (!!conflicts.length && replace === undefined)}
              onClick={async () => {
                try {
                  await restore(changes, logs);
                  setLogs({});
                  setPreview(undefined);
                  setMessage("Importação concluída. Os registros originais do navegador foram preservados.");
                } catch {
                  setMessage("Falha na importação. Verifique a conexão e recarregue os dados antes de tentar de novo.");
                }
              }}>Confirmar importação</button>
            <button className="min-h-11" onClick={() => { setPreview(undefined); setLogs({}); }}>Fechar prévia</button>
          </>
        )}
      </fieldset>
      <p role="status" className="break-words">{message}</p>
    </div>
  );
}
