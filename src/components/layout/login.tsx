"use client";

import { useEffect, useState, type FormEvent } from "react";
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
      ? "O acesso não foi concluído. Tente novamente com o Google ou peça um novo link por e-mail."
      : "";
  });
  const [redirecting, setRedirecting] = useState(false);
  const [busy, setBusy] = useState(false);
  const [sentTo, setSentTo] = useState("");
  const [cooldown, setCooldown] = useState(0);
  useEffect(() => {
    if (!cooldown) return;
    const timer = window.setTimeout(() => setCooldown(value => Math.max(0, value - 1)), 1000);
    return () => window.clearTimeout(timer);
  }, [cooldown]);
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
      setMessage("Não foi possível abrir o Google. Tente novamente ou use o e-mail.");
    }
  }

  async function enter(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!supabase || busy || redirecting || cooldown) return;
    const email = String(new FormData(event.currentTarget).get("email")).trim();
    setBusy(true);
    setMessage("");
    try {
      const emailRedirectTo = window.location.origin + "/";
      // Keep the original user ID and its RLS-protected logs when upgrading.
      const { error } = legacy
        ? await supabase.auth.updateUser({ email }, { emailRedirectTo })
        : await supabase.auth.signInWithOtp({ email, options: { emailRedirectTo } });
      if (error) throw error;
      setSentTo(email);
      setCooldown(60);
    } catch (error) {
      const code = (error as { code?: string }).code;
      if (code === "email_exists" || code === "user_already_exists") {
        setMessage("E-mail já cadastrado. Use outro endereço ou exporte os treinos antes de entrar na conta existente.");
      } else if (code === "email_address_not_authorized" || code === "email_provider_disabled") {
        setMessage("O link por e-mail não está disponível para este endereço. Continue com o Google.");
      } else if (code === "over_email_send_rate_limit") {
        setCooldown(60);
        setMessage("Limite de envios atingido. Confira a caixa de entrada e o spam ou tente mais tarde.");
      } else if (code === "over_request_rate_limit") {
        setCooldown(60);
        setMessage("Muitas tentativas. Aguarde antes de pedir outro link.");
      } else {
        setMessage("Não foi possível enviar o link. Confira o endereço e a conexão e tente novamente.");
      }
    } finally {
      setBusy(false);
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
          ? "Confira o download antes de sair. Depois, entre na conta existente e restaure o arquivo em Perfil."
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
      <form onSubmit={enter}>
        {sentTo ? (
          <div role="status">
            <h1>Confira seu e-mail</h1>
            <p>Enviamos um link para <strong className="break-all">{sentTo}</strong>. Abra o link neste navegador para acessar seus treinos.</p>
            <p>Se não encontrar a mensagem, confira a pasta de spam.</p>
            <button type="button" className="alternate" onClick={() => setSentTo("")}>Editar e-mail ou pedir novo link</button>
          </div>
        ) : (
          <>
            <h1>{legacy ? "Vincular meus treinos" : "Entrar"}</h1>
            <p>{legacy ? "Confirme seu e-mail para manter o histórico deste perfil e acessá-lo em outros aparelhos." : "No primeiro acesso, sua conta é criada automaticamente. Para voltar, use o mesmo e-mail."}</p>
            {!legacy && <>
              <button className="google-login" type="button" disabled={busy || redirecting} onClick={enterWithGoogle}>
                <GoogleIcon />
                {redirecting ? "Abrindo Google…" : "Continuar com o Google"}
              </button>
              <div className="login-divider">ou</div>
            </>}
            <label htmlFor="email">E-mail</label>
            <div className="email-field">
              <svg aria-hidden="true" width="21" height="21" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7">
                <rect x="2" y="4" width="20" height="16" rx="4"/><path d="m3 6 9 7 9-7"/>
              </svg>
              <input id="email" type="email" autoComplete="email" autoCapitalize="none" name="email"
                defaultValue={legacy?.user_metadata.profile_email ?? ""} placeholder="voce@exemplo.com" required maxLength={254}/>
            </div>
            <button className="primary" disabled={busy || redirecting || cooldown > 0}>
              {busy ? "Aguarde…" : cooldown ? "Tente novamente em " + cooldown + " s" : "Enviar link de acesso"} <span aria-hidden="true">→</span>
            </button>
            <small>Seus treinos são salvos automaticamente na sua conta.</small>
          </>
        )}
        {legacy && <button type="button" className="alternate" disabled={busy} onClick={transfer}>
          {exported ? "Sair e usar uma conta existente" : "Já tenho conta · Exportar treinos"}
        </button>}
        {message && <p role="alert">{message} <a className="underline" href="mailto:contato.arkno@gmail.com">Falar com o suporte</a></p>}
        <a className="inline-flex min-h-11 items-center text-sm text-highlight underline" href="/privacidade">Privacidade e uso dos dados</a>
      </form>
    </div>
  </main>;
}
