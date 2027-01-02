"use client";

import { createContext, useContext, useEffect, useState, type ReactNode } from "react";
import { get, update } from "idb-keyval";
import { planSchema, type Plan } from "@/lib/plans";
import { supabase } from "@/lib/supabase";

type Store = { plans: Plan[]; pending: Plan[] };
const empty: Store = { plans: [], pending: [] };

function merge(previous: Plan[], changes: Plan[]) {
  const versions = new Map(previous.map(plan => [plan.start, plan]));
  for (const plan of changes) versions.set(plan.start, plan);
  return [...versions.values()].sort((a, b) => a.start.localeCompare(b.start));
}

// Read the latest queue inside the write transaction, including edits in other tabs.
async function transact(key: string, apply: (current: Store) => Store) {
  let result: Store;
  await update<Store>(key, current => {
    result = apply(current ?? empty);
    return result;
  });
  return result!;
}

const Context = createContext<{ plans: Plan[]; save: (plan: Plan) => Promise<void> } | null>(null);
export function usePlans() {
  return useContext(Context)!;
}

export function PlanProvider({ owner, children }: { owner?: string; children: ReactNode }) {
  const key = "gymtrainer:plans:v1:" + (owner ?? "local");
  const [store, setStore] = useState<Store>();
  const [warning, setWarning] = useState("");
  const [reload, setReload] = useState(0);

  useEffect(() => {
    let active = true;
    const controller = new AbortController();
    async function load() {
      const local = await get<Store>(key) ?? empty;
      if (!active) return;
      const client = supabase;
      if (!owner || !client || !navigator.onLine) {
        setStore(local);
        return;
      }
      try {
        if (local.pending.length) {
          const { error } = await client.from("weekly_plans").upsert(local.pending.map(plan =>
            ({ user_id: owner, starts_on: plan.start, payload: plan }))).abortSignal(controller.signal);
          if (error) throw error;
        }
        const plans: Plan[] = [];
        for (;;) {
          const { data, error, count } = await client.from("weekly_plans")
            .select("payload", { count: "exact" }).eq("user_id", owner)
            .order("starts_on").range(plans.length, plans.length + 499).abortSignal(controller.signal);
          if (error) throw error;
          plans.push(...data.map(row => planSchema.parse(row.payload)));
          if (!data.length || plans.length >= (count ?? 0)) break;
        }
        if (!active) return;
        const next = await transact(key, latest => {
          const pending = latest.pending.filter(plan => !local.pending.some(sent =>
            sent.start === plan.start && JSON.stringify(sent) === JSON.stringify(plan)));
          return { plans: merge(plans, pending), pending };
        });
        if (active) {
          setStore(next);
          setWarning("");
        }
      } catch {
        if (active) {
          setStore(local);
          setWarning("Não foi possível sincronizar a ficha. Confira sua conexão. As alterações deste aparelho ficam na fila.");
        }
      }
    }
    load().catch(() => {
      if (active) {
        setStore(empty);
        setWarning("Não foi possível abrir as fichas deste aparelho.");
      }
    });
    const retry = () => setReload(value => value + 1);
    window.addEventListener("online", retry);
    return () => {
      active = false;
      controller.abort();
      window.removeEventListener("online", retry);
    };
  }, [key, owner, reload]);

  async function save(input: Plan) {
    const plan = planSchema.parse(input);
    const next = await transact(key, latest => ({
      plans: merge(latest.plans, [plan]),
      pending: owner ? merge(latest.pending, [plan]) : [],
    }));
    setStore(next);
    if (owner) setReload(value => value + 1);
  }

  if (!store) return <p role="status" className="p-6 text-center">Carregando ficha…</p>;
  return <Context.Provider value={{ plans: store.plans, save }}>
    {(warning || store.pending.length > 0) && <div role="status" className="mx-auto px-4 pt-3 text-center text-sm text-highlight">
      {warning || "Ficha salva no aparelho. Sincronização pendente."}
      <button className="ml-2 min-h-11 underline" onClick={() => setReload(value => value + 1)}>Tentar novamente</button>
    </div>}
    {children}
  </Context.Provider>;
}
