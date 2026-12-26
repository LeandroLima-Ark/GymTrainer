"use client";

import { useEffect, useState } from "react";

type InstallPrompt = Event & { prompt: () => Promise<unknown> };

export function InstallApp() {
  const [prompt, setPrompt] = useState<InstallPrompt>();
  const [installed, setInstalled] = useState(false);

  useEffect(() => {
    function offer(event: Event) {
      if (!("prompt" in event) || typeof event.prompt !== "function") return;
      event.preventDefault();
      setPrompt(event as InstallPrompt);
    }
    function finish() {
      setInstalled(true);
      setPrompt(undefined);
    }
    window.addEventListener("beforeinstallprompt", offer);
    window.addEventListener("appinstalled", finish);
    return () => {
      window.removeEventListener("beforeinstallprompt", offer);
      window.removeEventListener("appinstalled", finish);
    };
  }, []);

  if (installed) return null;

  return (
    <div className="install-app">
      {prompt ? (
        <button className="min-h-11 w-full rounded-xl bg-indigo-200 font-semibold text-slate-950"
          onClick={async () => {
            try {
              await prompt.prompt();
            } catch {
              // The browser may revoke the prompt. Fall back to manual instructions.
            } finally {
              setPrompt(undefined);
            }
          }}>Instalar GymTrainer</button>
      ) : (
        <details className="rounded-xl border border-slate-600 p-3">
          <summary className="py-1 font-semibold">Adicionar à tela inicial</summary>
          <p className="mt-3"><strong>Android</strong> · No menu do Chrome, escolha a opção de instalar o site ou adicionar à tela inicial.</p>
          <p className="mt-2"><strong>iPhone</strong> · No Safari, toque em Compartilhar e em Adicionar à Tela de Início. Ative Abrir como App da Web.</p>
        </details>
      )}
    </div>
  );
}
