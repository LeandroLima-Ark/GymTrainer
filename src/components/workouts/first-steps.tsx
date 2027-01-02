import Link from "next/link";
import { useEffect, useState } from "react";
import { useJournal } from "./log-provider";
import { usePlans } from "./plan-provider";

export function FirstSteps() {
  const { owner, update, logs } = useJournal();
  const { plans } = usePlans();
  const key = "gymtrainer:intro:" + owner;
  const [hidden, setHidden] = useState(true);

  useEffect(() => {
    try {
      if (!localStorage.getItem(key)) queueMicrotask(() => setHidden(false));
    } catch { /* Browsers can restrict storage. */ }
  }, [key]);

  if (!owner || hidden || !update || plans.length || Object.keys(logs).length) return null;
  function dismiss() {
    setHidden(true);
    try { localStorage.setItem(key, "1"); } catch { /* Dismiss for this visit. */ }
  }

  return <aside className="mx-auto mb-5 max-w-3xl rounded-2xl border border-zinc-700 bg-zinc-900 p-4">
    <h2 className="text-lg font-semibold">Como quer começar?</h2>
    <p className="my-2 text-sm text-zinc-300">A ficha abaixo é um exemplo. Monte sua semana ou toque em um exercício para registrar suas séries.</p>
    <div className="plan-links">
      <Link href="/exercicios/ficha">Montar minha ficha</Link>
      <button onClick={dismiss}>Usar exemplo</button>
    </div>
  </aside>;
}
