"use client";

import { createContext, useContext, useEffect, useRef, useState, type ReactNode } from "react";
import type { User } from "@supabase/supabase-js";
import { configured, fetchLogs, saveLogs, supabase } from "@/lib/supabase";
import { hasData, logKey, type Log, type Logs } from "@/lib/logs";
import { Header } from "../layout/header";
import { Login } from "../layout/login";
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

  if (user?.is_anonymous) return <Login key={user.id} legacy={user} />;
  if (user) return <JournalProvider key={user.id} user={user}>{children}</JournalProvider>;
  if (configured) return user === null ? <Login /> : <p className="m-auto" role="status">Abrindo GymTrainer…</p>;
  return (
    <>
      <Header status="Consulta" />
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

function JournalProvider({ user, children }: { user: User; children: ReactNode }) {
  const [saved, setSaved] = useState<Logs>();
  const [logs, setLogs] = useState<Logs>({});
  const [error, setError] = useState("");
  const [importing, setImporting] = useState(false);
  const [reload, setReload] = useState(0);
  const profile = useRef<HTMLDialogElement>(null);
  const [exitError, setExitError] = useState("");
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
      <Header status={error ? "Sem sincronizar" : !saved ? "Carregando…" : dirty || importing ? "Salvando…" : "Sincronizado"}
        onProfile={() => { profile.current?.showModal(); }} />
      <dialog ref={profile} aria-labelledby="account-title" className="profile">
        <div className="flex items-center justify-between">
          <h2 id="account-title" className="text-xl font-bold">Minha conta e backups</h2>
          <button aria-label="Fechar perfil" className="size-11 text-2xl" onClick={() => profile.current?.close()}>×</button>
        </div>
        <p className="break-all text-indigo-200">{user.email}</p>
        <p>Seus treinos são salvos automaticamente na sua conta.</p>
        {saved && <BackupPanel logs={logs} restore={restore} disabled={dirty || importing} />}
        {exitError && <p role="alert">{exitError}</p>}
        <button className="min-h-11 text-rose-300 disabled:opacity-50" disabled={dirty || importing}
          onClick={async () => {
            const { error } = await supabase!.auth.signOut({ scope: "local" });
            if (error) setExitError("Falha ao sair da conta.");
          }}>Sair deste aparelho</button>
      </dialog>
      {error && (
          <div role="alert" className="fixed inset-x-3 bottom-24 z-40 mx-auto max-w-lg rounded-xl border border-slate-600 bg-slate-900 p-3 shadow-lg">
            {error}
            <button className="block min-h-11 underline" onClick={() => {
              setError("");
              if (!saved) setReload(value => value + 1);
            }}>Tentar novamente</button>
          </div>
      )}
      {children}
    </JournalContext.Provider>
  );
}
