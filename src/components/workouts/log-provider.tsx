"use client";

import { createContext, useContext, useEffect, useRef, useState, type ReactNode } from "react";
import type { User } from "@supabase/supabase-js";
import { usePathname } from "next/navigation";
import { configured, saveLogs, supabase } from "@/lib/supabase";
import { useJournalSync } from "@/hooks/use-journal-sync";
import { withPending, type Pending } from "@/lib/offline-journal";
import { displayDate, logKey, type Log, type Logs } from "@/lib/logs";
import { InstallApp } from "../layout/install-app";
import { Header } from "../layout/header";
import { Login } from "../layout/login";
import { PlanProvider } from "./plan-provider";
import { TimerProvider } from "./timer-provider";
import { BackupPanel } from "./backup-panel";
import { downloadBackup, readLegacy } from "@/lib/backup";

type Journal = {
  owner?: string; revision?: number; online?: boolean; weekStart?: string;
  logs: Logs; pending?: Pending[];
  update?: (log: Log, existing?: Log) => void;
  choices: Record<string, string>;
  choose?: (day: string, source: string) => void;
};
const JournalContext = createContext<Journal>({ logs: {}, choices: {} });
export function HistoryScope({ records, children, onEdit }: {
  records: Logs; children: ReactNode; onEdit: (log: Log) => void;
}) {
  const journal = useJournal();
  const logs = withPending({ ...records, ...journal.logs }, journal.pending ?? []);
  return <JournalContext.Provider value={{ ...journal, logs,
    update: journal.update && (log => {
      journal.update?.(log, logs[logKey(log)]);
      onEdit(log);
    }) }}>
    {children}
  </JournalContext.Provider>;
}

export const useJournal = () => useContext(JournalContext);

export function LogProvider({ children }: { children: ReactNode }) {
  const path = usePathname();
  const [user, setUser] = useState<User | null>();
  useEffect(() => {
    if (!supabase) return;
    const { data } = supabase.auth.onAuthStateChange((_, session) => setUser(session?.user ?? null));
    return () => data.subscription.unsubscribe();
  }, []);

  if (path === "/privacidade") return children;
  if (user?.is_anonymous) return <Login key={user.id} legacy={user} />;
  if (user) return <JournalProvider key={user.id} user={user}>{children}</JournalProvider>;
  if (configured) return user === null ? <Login /> : <p className="m-auto" role="status">Abrindo GymTrainer…</p>;
  return (
    <>
      <Header status="Consulta" />
      {!configured && <SetupNotice />}
      <PlanProvider><TimerProvider>{children}</TimerProvider></PlanProvider>
    </>
  );
}

function SetupNotice() {
  const [message, setMessage] = useState("");
  return (
    <div className="mx-auto px-4 pt-3 text-center text-sm text-zinc-300">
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
  const sync = useJournalSync(user.id);
  const [choices, setChoices] = useState<Record<string, string>>({});
  const [importing, setImporting] = useState(false);
  const [exitError, setExitError] = useState("");
  const profile = useRef<HTMLDialogElement>(null);
  const disabled = !sync.ready || sync.dirty || importing || !sync.online;
  const first = sync.pending[0];

  async function restore(changes: Logs, before: Logs) {
    if (disabled) throw new Error("Aguarde o salvamento.");
    setImporting(true);
    try {
      await saveLogs(user.id, before, changes, Object.keys(changes));
      await sync.restored(changes);
    } finally {
      setImporting(false);
    }
  }

  return (
    <JournalContext.Provider value={{ owner: user.id, logs: sync.logs, revision: sync.revision, online: sync.online,
      weekStart: sync.weekStart, pending: sync.pending, choices,
      choose: (day, source) => setChoices(previous => ({ ...previous, [day]: source })),
      update: sync.ready && !importing && !sync.localError ? sync.update : undefined }}>
      <Header status={importing ? "Importando…" : sync.status}
        onProfile={() => { profile.current?.showModal(); }} />
      <dialog ref={profile} aria-labelledby="account-title" className="profile">
        <div className="flex items-center justify-between">
          <h2 id="account-title" className="text-xl font-bold">Minha conta e backups</h2>
          <button aria-label="Fechar perfil" className="size-11 text-2xl" onClick={() => profile.current?.close()}>×</button>
        </div>
        <p className="break-all text-highlight">{user.email}</p>
        <p>Seus treinos são salvos automaticamente na sua conta.</p>
        <a className="inline-flex min-h-11 items-center text-highlight underline" href="/privacidade">Privacidade e uso dos dados</a>
        <InstallApp />
        <BackupPanel owner={user.id} restore={restore} disabled={disabled} />
        {exitError && <p role="alert">{exitError}</p>}
        <button className="min-h-11 text-rose-300 disabled:opacity-50" disabled={sync.dirty || importing || !sync.ready}
          onClick={async () => {
            const { error } = await supabase!.auth.signOut({ scope: "local" });
            if (error) setExitError("Falha ao sair da conta.");
          }}>Sair deste aparelho</button>
      </dialog>
      {sync.conflict && first ? (
        <div role="alert" className="mx-auto max-w-lg rounded-xl bg-zinc-800 p-4 text-sm">
          <p>Outra sessão alterou {(first.after ?? first.before)?.exercise.name} em {displayDate(first.date)}.
            Escolha qual versão manter para esse exercício.</p>
          {[false, true].map(local => <button key={String(local)} className="min-h-11 px-2 underline"
            disabled={!sync.online} onClick={() => sync.resolve(local).catch(sync.retry)}>
            {local ? "Usar a deste aparelho" : "Usar a do banco"}
          </button>)}
        </div>
      ) : sync.localError || sync.waiting || !sync.online ? (
        <div role="status" className="mx-auto max-w-lg px-4 pt-3 text-center text-sm text-highlight">
          {sync.localError ? "Falha no armazenamento local. Verifique os valores e o espaço disponível."
            : sync.dirty ? "Alterações neste aparelho. Envio automático quando a conexão voltar."
            : "Sem sincronização. Os dados podem estar desatualizados."}
          <button className="ml-2 min-h-11 underline" onClick={sync.retry}>Tentar novamente</button>
        </div>
      ) : null}
      <PlanProvider owner={user.id}><TimerProvider owner={user.id}>{children}</TimerProvider></PlanProvider>
    </JournalContext.Provider>
  );
}
