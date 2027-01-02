"use client";

import { createContext, useContext, useEffect, useState, type ReactNode } from "react";
import { get, update } from "idb-keyval";
import { supabase } from "@/lib/supabase";
import { dateKey } from "@/lib/logs";
import type { Activity, Interval, Running } from "@/lib/activities";
import { useLocalDay } from "@/hooks/use-local-day";

type Store = { running?: Running; pending: Interval[]; saved: Interval[] };
const empty: Store = { pending: [], saved: [] };
type Timer = {
  store?: Store; busy: boolean; error: string;
  toggle: (activity: Activity) => Promise<void>;
  retry: () => void;
};
const Context = createContext<Timer | null>(null);
export const useTimer = () => useContext(Context)!;

export async function fetchIntervals(owner: string, day: string) {
  const { data, error } = await supabase!.from("workout_intervals")
    .select("id,workout_date,activity,started_at,ended_at")
    .eq("user_id", owner).eq("workout_date", day).order("started_at");
  if (error) throw error;
  return data as Interval[];
}

// Both the local finish and the server acknowledgement must preserve concurrent edits.
async function transact(key: string, change: (current: Store) => Store) {
  let result: Store;
  await update<Store>(key, previous => {
    result = change(previous ?? empty);
    return result;
  });
  return result!;
}

export function TimerProvider({ owner, children }: { owner?: string; children: ReactNode }) {
  const key = "gymtrainer:intervals:v1:" + (owner ?? "local");
  const day = useLocalDay();
  const [store, setStore] = useState<Store>();
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [revision, setRevision] = useState(0);
  const retry = () => setRevision(value => value + 1);

  useEffect(() => {
    window.addEventListener("online", retry);
    window.addEventListener("focus", retry);
    return () => {
      window.removeEventListener("online", retry);
      window.removeEventListener("focus", retry);
    };
  }, []);

  useEffect(() => {
    if (day === null) return;
    let live = true;
    async function sync(today: string) {
      const local = await get<Store>(key) ?? empty;
      if (!live) return;
      setStore(local);
      setError("");
      if (!owner || !navigator.onLine) return;
      const pending = local.pending;
      if (pending.length) {
        const { error } = await supabase!.from("workout_intervals").upsert(
          pending.map(row => ({ ...row, user_id: owner })), { ignoreDuplicates: true });
        if (error) throw error;
      }
      const rows = await fetchIntervals(owner, today);
      if (!live) return;
      const next = await transact(key, current => ({
        ...current, saved: rows,
        pending: current.pending.filter(row => !pending.some(sent => sent.id === row.id)),
      }));
      if (live) setStore(next);
    }
    sync(dateKey(new Date(day))).catch(() => {
      if (live) setError("Não foi possível carregar ou sincronizar os tempos.");
    });
    return () => { live = false; };
  }, [day, key, owner, revision]);

  async function toggle(activity: Activity) {
    if (busy || !store) return;
    setBusy(true);
    const now = new Date();
    try {
      const next = await transact(key, current => {
        if (current.running?.id !== store.running?.id) return current;
        if (!current.running) return { ...current, running: {
          activity, id: crypto.randomUUID(), workout_date: dateKey(now), started_at: now.toISOString(),
        } };
        if (activity !== current.running.activity || now.getTime() < Date.parse(current.running.started_at)) {
          throw new Error("Invalid timer");
        }
        const row = { ...current.running, ended_at: now.toISOString() };
        return owner ? { saved: current.saved, pending: [...current.pending, row] }
          : { saved: [...current.saved, row], pending: [] };
      });
      setStore(next);
      setError("");
      retry();
    } catch {
      setError("Não foi possível alterar o cronômetro. Confira a hora e o armazenamento do aparelho.");
    } finally {
      setBusy(false);
    }
  }

  return <Context.Provider value={{ store, error, busy, toggle, retry }}>
    {children}
  </Context.Provider>;
}
