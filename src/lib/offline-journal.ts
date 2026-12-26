import { update } from "idb-keyval";
import { hasData, logKey, type Logs, type Log } from "./logs";
import type { Change } from "./supabase";

export type Pending = Change & { token: string; sending?: boolean };
export type JournalState = { day: string; weekStart?: string; saved: Logs; pending: Pending[] };

export function changeKey(change: Change) {
  return change.date + ":" + change.id;
}

export function withPending(records: Logs, pending: Pending[]) {
  const result = { ...records };
  for (const change of pending) {
    if (change.after) result[changeKey(change)] = change.after;
    else delete result[changeKey(change)];
  }
  return result;
}

// Queue edits and acknowledgements share a transaction with the cached day.
export async function transact(owner: string, day: string, apply: (state: JournalState) => void) {
  let result: JournalState;
  await update<JournalState>("gymtrainer:journal:v1:" + owner, previous => {
    const state = previous ?? { day, saved: {}, pending: [] };
    if (state.day !== day) {
      state.day = day;
      state.saved = {};
      state.weekStart = undefined;
    }
    apply(state);
    result = state;
    return state;
  });
  return result!;
}

export function enqueue(state: JournalState, log: Log, original?: Log) {
  const key = logKey(log);
  const last = state.pending.findLast(item => changeKey(item) === key);
  const after = hasData(log) ? log : null;
  if (last && !last.sending) {
    last.after = after;
    return;
  }
  // Retry an uncertain request unchanged before sending subsequent edits.
  state.pending.push({
    token: crypto.randomUUID(), date: log.date, id: log.exercise.id,
    before: last ? last.after : original ?? null, after,
  });
}

export function acknowledge(state: JournalState, token: string) {
  const item = state.pending[0];
  if (item?.token !== token) return;
  if (item.date >= (state.weekStart ?? state.day)) state.saved = withPending(state.saved, [item]);
  state.pending.shift();
}
