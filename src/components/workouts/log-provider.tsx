"use client";

import { createContext, useContext, useEffect, useRef, useState, type ReactNode } from "react";
import type { User } from "@supabase/supabase-js";
import { configured, fetchLogs, saveLogs, supabase } from "@/lib/supabase";
import { hasData, logKey, type Log, type Logs } from "@/lib/logs";
import { BackupPanel } from "./backup-panel";
import { downloadBackup, readLegacy } from "@/lib/backup";

type Journal = { logs: Logs; update?: (log: Log) => void };
const JournalContext = createContext<Journal>({ logs: {} });
export const useJournal = () => useContext(JournalContext);

export function LogProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<User | null>();
  useEffect(() => {
    if (!supabase) return;
    const { data } = supabase.auth.onAuthStateChange((_, session) => setUser(session?.user ?? null));
    return () => data.subscription.unsubscribe();
  }, []);

  if (user) return <JournalProvider key={user.id} user={user}>{children}</JournalProvider>;
  return (
    <>
      {supabase && user === null && <SignIn />}
      {!configured && <SetupNotice />}
      {children}
    </>
  );
}

function SetupNotice() {
  const [message, setMessage] = useState("");
  return (
    <div className="mx-auto px-4 pt-3 text-center text-sm text-slate-300">
      <p>Modo de consulta. Configure o Supabase para registrar as séries.</p>
      <button className="min-h-11 underline" onClick={() => {
        try {
          const { logs, skipped } = readLegacy(localStorage);
          if (Object.keys(logs).length) downloadBackup(logs);
          setMessage(skipped.length ? "Revise os itens sem correspondência: " + skipped.join(", ")
            : Object.keys(logs).length ? "Cópia exportada." : "Nenhum registro antigo neste navegador.");
        } catch {
          setMessage("Falha ao ler o armazenamento do navegador.");
        }
      }}>Exportar registros antigos</button>
      <p role="status">{message}</p>
    </div>
  );
}

function SignIn() {
  const [message, setMessage] = useState("");
  const [busy, setBusy] = useState(false);
  return (
    <details className="mx-auto w-full max-w-md px-4 pt-3 text-sm">
      <summary className="cursor-pointer py-3 text-center">Entrar para registrar meus treinos</summary>
      <form className="grid gap-3 rounded-xl bg-slate-900 p-4" onSubmit={async event => {
        event.preventDefault();
        const email = String(new FormData(event.currentTarget).get("email")).trim();
        setBusy(true);
        try {
          const { error } = await supabase!.auth.signInWithOtp({
            email, options: { emailRedirectTo: window.location.origin },
          });
          if (error) throw error;
          setMessage("Abra o link enviado ao seu e-mail neste navegador para entrar ou criar a conta.");
        } catch {
          setMessage("Não foi possível enviar o link. Confira o e-mail e tente novamente em um minuto.");
        } finally {
          setBusy(false);
        }
      }}>
        <label>E-mail
          <input className="mt-1 w-full rounded-lg bg-slate-950 p-3 text-base" type="email" name="email" autoComplete="email" required />
        </label>
        <button disabled={busy} className="rounded-lg bg-slate-100 p-3 font-semibold text-slate-950">
          {busy ? "Enviando…" : "Receber link de acesso"}
        </button>
        <p role="status">{message}</p>
      </form>
    </details>
  );
}

function JournalProvider({ user, children }: { user: User; children: ReactNode }) {
  const [saved, setSaved] = useState<Logs>();
  const [logs, setLogs] = useState<Logs>({});
  const [error, setError] = useState("");
  const [importing, setImporting] = useState(false);
  const [reload, setReload] = useState(0);
  const writing = useRef(false);
  const dirty = !!saved && logs !== saved;

  useEffect(() => {
    let active = true;
    fetchLogs(user.id).then(records => {
      if (active) {
        setSaved(records);
        setLogs(records);
      }
    }).catch(() => {
      if (active) setError("Falha ao carregar os registros. Confira a conexão e a configuração do banco.");
    });
    return () => { active = false; };
  }, [user.id, reload]);

  useEffect(() => {
    if (!dirty || !saved || error || writing.current) return;
    const timer = window.setTimeout(async () => {
      writing.current = true;
      const keys = Array.from(new Set([...Object.keys(saved), ...Object.keys(logs)]))
        .filter(key => saved[key] !== logs[key]);
      try {
        if (keys.length) await saveLogs(user.id, saved, logs, keys);
        setSaved(logs);
      } catch (cause) {
        setError((cause as { code?: string }).code === "P0001"
          ? "Outra sessão alterou este treino. Exporte sua cópia, recarregue a página e importe para comparar."
          : "Falha ao salvar. Seus valores continuam na tela.");
      } finally {
        writing.current = false;
      }
    }, 350);
    return () => window.clearTimeout(timer);
  }, [dirty, error, logs, saved, user.id]);

  useEffect(() => {
    if (!dirty && !importing) return;
    const warn = (event: BeforeUnloadEvent) => event.preventDefault();
    window.addEventListener("beforeunload", warn);
    return () => window.removeEventListener("beforeunload", warn);
  }, [dirty, importing]);

  function update(log: Log) {
    setLogs(previous => {
      const next = { ...previous };
      if (hasData(log)) next[logKey(log)] = log;
      else delete next[logKey(log)];
      return next;
    });
  }

  async function restore(changes: Logs) {
    if (!saved || dirty || importing) throw new Error("Aguarde o salvamento.");
    setImporting(true);
    try {
      const next = { ...saved, ...changes };
      await saveLogs(user.id, saved, next, Object.keys(changes));
      setSaved(next);
      setLogs(next);
    } finally {
      setImporting(false);
    }
  }

  return (
    <JournalContext.Provider value={{ logs, update: saved && !importing ? update : undefined }}>
      <div className="mx-auto w-full max-w-3xl px-4 pt-3 text-sm text-slate-300">
        <details>
          <summary className="cursor-pointer py-2 text-center">Minha conta e backups</summary>
          <div className="space-y-3 rounded-xl border border-slate-700 bg-slate-900 p-4">
            <p className="break-all">{user.email}</p>
            {saved && <BackupPanel logs={logs} restore={restore} disabled={dirty || importing} />}
            <button className="min-h-11 underline disabled:opacity-50" disabled={dirty || importing}
              onClick={async () => {
                const { error } = await supabase!.auth.signOut({ scope: "local" });
                if (error) setError("Falha ao sair da conta.");
              }}>Sair deste aparelho</button>
          </div>
        </details>
        {error ? (
          <div role="alert" className="fixed inset-x-3 bottom-3 z-10 mx-auto max-w-lg rounded-xl border border-slate-600 bg-slate-900 p-3 shadow-lg">
            {error}
            <button className="block min-h-11 underline" onClick={() => {
              setError("");
              if (!saved) setReload(value => value + 1);
            }}>Tentar novamente</button>
          </div>
        ) : (
          <p role="status" className="text-center text-xs">
            {!saved ? "Carregando histórico…" : dirty || importing ? "Salvando…" : "Sincronizado"}
          </p>
        )}
      </div>
      {children}
    </JournalContext.Provider>
  );
}
