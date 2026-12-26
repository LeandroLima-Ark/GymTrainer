"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { monday } from "@/lib/training-week";
import { useLocalDay } from "./use-local-day";
import { dateKey, logKey, type Log, type Logs } from "@/lib/logs";
import { acknowledge, changeKey, enqueue, transact, withPending, type JournalState } from "@/lib/offline-journal";
import { fetchLogs, sendChanges } from "@/lib/supabase";

export function useJournalSync(owner: string) {
  const today = useLocalDay();
  const day = today === null ? "" : dateKey(new Date(today));
  const startDay = today === null ? "" : dateKey(monday(new Date(today)));
  const [state, setState] = useState<JournalState>();
  const editVersion = useRef(0);
  const refreshAfterSync = useRef(false);
  const [online, setOnline] = useState(true);
  const [revision, refresh] = useState(0);
  const [waiting, setWaiting] = useState(false);
  const [localError, setLocalError] = useState(false);
  const [conflict, setConflict] = useState(false);
  const [loading, setLoading] = useState(true);
  const [writing, setWriting] = useState(0);
  const [syncing, setSyncing] = useState(false);
  const ready = !!day && state?.day === day;
  const dirty = !!state?.pending.length;
  const logs = state ? withPending(state.saved, state.pending) : {};

  const retry = useCallback(() => {
    setOnline(navigator.onLine);
    setWaiting(false);
    refresh(value => value + 1);
  }, []);

  const commit = useCallback(async (apply: (value: JournalState) => void) => {
    try {
      const result = await transact(owner, day, apply);
      setState(result);
      setLocalError(false);
      return result;
    } catch {
      setLocalError(true);
    }
  }, [owner, day]);

  useEffect(() => {
    const disconnect = () => setOnline(false);
    window.addEventListener("online", retry);
    window.addEventListener("offline", disconnect);
    window.addEventListener("focus", retry);
    return () => {
      window.removeEventListener("online", retry);
      window.removeEventListener("offline", disconnect);
      window.removeEventListener("focus", retry);
    };
  }, [retry]);

  useEffect(() => {
    if (!day) return;
    let active = true;
    async function start() {
      const local = await commit(() => {});
      if (!active) return;
      setOnline(navigator.onLine);
      if (!navigator.onLine || local?.pending.length) {
        refreshAfterSync.current = true;
        setLoading(false);
        return;
      }
      try {
        const version = editVersion.current;
        const records = await fetchLogs(owner, startDay, day);
        if (active && editVersion.current === version) await commit(current => {
          if (!current.pending.length) {
            current.weekStart = startDay;
            current.saved = records;
          }
        });
      } catch {
        if (active) setWaiting(true);
      } finally {
        if (active) setLoading(false);
      }
    }
    void start();
    return () => { active = false; };
  }, [owner, day, startDay, commit, revision]);

  useEffect(() => {
    if (!waiting || !online) return;
    const timer = window.setTimeout(retry, 15000);
    return () => window.clearTimeout(timer);
  }, [waiting, online, retry]);

  useEffect(() => {
    if (!ready || !dirty || !online || conflict || waiting || writing || syncing || localError) return;
    const timer = window.setTimeout(async () => {
      setSyncing(true);
      try {
        const snapshot = await commit(local => {
          if (local.pending[0]) local.pending[0].sending = true;
        });
        const entry = snapshot?.pending[0];
        if (!entry) return;
        const { date, id, before, after, token } = entry;
        await sendChanges(owner, [{ date, id, before, after }]);
        const saved = await commit(local => acknowledge(local, token));
        if (date < startDay) refreshAfterSync.current = true;
        if (saved && !saved.pending.length && refreshAfterSync.current) {
          refreshAfterSync.current = false;
          retry();
        }
      } catch (error) {
        if ((error as { code?: string }).code === "P0001") setConflict(true);
        else setWaiting(true);
      } finally {
        setSyncing(false);
      }
    }, 350);
    return () => window.clearTimeout(timer);
  }, [state, ready, dirty, online, waiting, conflict, owner, commit, writing, syncing, localError, startDay, retry]);

  function update(log: Log, existing?: Log) {
    editVersion.current++;
    const original = existing ?? logs[logKey(log)];
    setWriting(n => n + 1);
    void commit(local => enqueue(local, log, original)).finally(() => setWriting(n => n - 1));
  }

  async function resolve(useLocal: boolean) {
    const first = state?.pending[0];
    if (!first) return;
    const key = changeKey(first);
    const cloud = await fetchLogs(owner, first.date);
    const result = await commit(local => {
      if (local.pending[0]?.token !== first.token) return;
      const latest = local.pending.findLast(item => changeKey(item) === key)!;
      local.pending = local.pending.filter(item => changeKey(item) !== key);
      if (first.date >= startDay) {
        if (cloud[key]) local.saved[key] = cloud[key];
        else delete local.saved[key];
      }
      if (useLocal) local.pending.push({ ...latest, token: crypto.randomUUID(), sending: false, before: cloud[key] ?? null });
    });
    if (result) { setConflict(false); retry(); }
  }

  async function restored(changes: Logs) {
    editVersion.current++;
    await commit(local => {
      for (const [key, log] of Object.entries(changes)) {
        if (log.date >= startDay && log.date <= day) local.saved[key] = log;
      }
    });
    retry();
  }

  const status = localError ? "Erro local" : conflict ? "Revisar conflito"
    : writing ? "Salvando…" : !online ? dirty ? "Na fila · Offline" : "Offline"
    : waiting ? "Aguardando rede" : dirty ? "Sincronizando…"
    : !ready || loading ? "Carregando…" : "Sincronizado";

  return { logs, weekStart: state?.weekStart, status, dirty: dirty || !!writing, online, revision, ready: ready && (!loading || !online), localError,
    pending: state?.pending ?? [], conflict, resolve, update, retry, restored, waiting };
}
