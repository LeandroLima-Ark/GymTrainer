"use client";

import { useEffect, useState } from "react";
import type { User } from "@supabase/supabase-js";
import { downloadBackup } from "@/lib/backup";
import { fetchLogs, supabase } from "@/lib/supabase";
import { GoogleIcon } from "@/components/icons";
import { Brand } from "./header";

export function Login({ legacy }: { legacy?: User }) {
  const [message, setMessage] = useState(() => {
    if (typeof window === "undefined") return "";
    const params = new URLSearchParams(window.location.hash.slice(1));
    return params.has("error") || new URLSearchParams(window.location.search).has("error")
      ? "O acesso não foi concluído. Tente novamente com o Google."
      : "";
  });
  const [redirecting, setRedirecting] = useState(false);
  const [busy, setBusy] = useState(false);
  const [exported, setExported] = useState(false);

  useEffect(() => {
    // A browser can restore the login page from its cache after Back.
    function reset() { setRedirecting(false); }
    window.addEventListener("pageshow", reset);
    return () => window.removeEventListener("pageshow", reset);
  }, []);

  async function enterWithGoogle() {
    if (!supabase || legacy || busy || redirecting) return;
    setMessage("");
    setRedirecting(true);
    try {
      const { error } = await supabase.auth.signInWithOAuth({
        provider: "google",
        options: {
          redirectTo: window.location.origin + "/",
          queryParams: { prompt: "select_account" },
        },
      });
      if (error) throw error;
    } catch {
      setRedirecting(false);
      setMessage("Não foi possível abrir o Google. Confira a conexão e tente novamente.");
    }
  }

  async function transfer() {
    if (!legacy || !supabase) return;
    setBusy(true);
    try {
      if (!exported) {
        const logs = await fetchLogs(legacy.id);
        if (Object.keys(logs).length) downloadBackup(logs);
        setMessage(Object.keys(logs).length
          ? "Confira o download antes de sair. Depois, entre com o Google e restaure o arquivo em Perfil."
          : "Nenhum registro neste perfil. Você pode sair.");
        setExported(true);
      } else {
        const { error } = await supabase.auth.signOut({ scope: "local" });
        if (error) throw error;
      }
    } catch {
      setMessage("Não foi possível concluir. Verifique sua conexão e tente novamente.");
    } finally {
      setBusy(false);
    }
  }

  return <main className="login">
    <div className="login-panel">
      <div className="cover">
        <Brand />
        <div className="slogan">Seu treino.<br/><em>Seu ritmo.</em></div>
      </div>
      <section className="login-content" aria-labelledby="login-title">
        <h1 id="login-title">{legacy ? "Guarde seu histórico" : "Entrar"}</h1>
        {legacy ? <>
          <p>Exporte as séries deste perfil antes de sair. Depois, entre com o Google e importe o arquivo em Perfil.</p>
          <button className="primary" disabled={busy} onClick={transfer}>
            {busy ? "Aguarde…" : exported ? "Sair e voltar ao login" : "Exportar minhas séries"}
          </button>
        </> : <>
          <p>Use sua conta Google para acessar seus treinos. Se já usava o GymTrainer, escolha o mesmo e-mail de antes.</p>
          <button className="google-login" type="button" disabled={redirecting} onClick={enterWithGoogle}>
            <GoogleIcon />
            {redirecting ? "Abrindo Google…" : "Continuar com o Google"}
          </button>
          <small>No primeiro acesso, sua conta é criada automaticamente.</small>
        </>}
        {message && <p role="alert">{message} <a className="underline" href="mailto:contato.arkno@gmail.com">Falar com o suporte</a></p>}
        <a className="inline-flex min-h-11 items-center text-sm text-highlight underline" href="/privacidade">Privacidade e uso dos dados</a>
      </section>
    </div>
  </main>;
}
