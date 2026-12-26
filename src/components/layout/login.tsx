"use client";

import { useState, type FormEvent } from "react";
import type { User } from "@supabase/supabase-js";
import { downloadBackup } from "@/lib/backup";
import { fetchLogs, supabase } from "@/lib/supabase";
import { Brand } from "./header";

export function Login({ legacy }: { legacy?: User }) {
  const [message, setMessage] = useState("");
  const [busy, setBusy] = useState(false);
  const [sentTo, setSentTo] = useState("");
  const [exported, setExported] = useState(false);

  async function enter(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!supabase || busy) return;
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
    } catch (error) {
      const code = (error as { code?: string }).code;
      if (code === "email_exists" || code === "user_already_exists") {
        setMessage("E-mail já cadastrado. Use outro endereço ou exporte os treinos antes de entrar na conta existente.");
      } else if (code === "over_email_send_rate_limit" || code === "over_request_rate_limit") {
        setMessage("Aguarde um minuto antes de pedir outro link.");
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
            <p>{legacy ? "Confirme seu e-mail para manter o histórico deste perfil e acessá-lo em outros aparelhos." : "Receba um link de acesso por e-mail. Você continua conectado neste navegador."}</p>
            <label htmlFor="email">E-mail</label>
            <div className="email-field">
              <svg aria-hidden="true" width="21" height="21" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7">
                <rect x="2" y="4" width="20" height="16" rx="4"/><path d="m3 6 9 7 9-7"/>
              </svg>
              <input id="email" type="email" autoComplete="email" autoCapitalize="none" name="email"
                defaultValue={legacy?.user_metadata.profile_email ?? ""} placeholder="voce@exemplo.com" required maxLength={254}/>
            </div>
            <button className="primary" disabled={busy}>
              {busy ? "Aguarde…" : "Enviar link de acesso"} <span aria-hidden="true">→</span>
            </button>
            <small>Seus treinos são salvos automaticamente na sua conta.</small>
          </>
        )}
        {legacy && <button type="button" className="alternate" disabled={busy} onClick={transfer}>
          {exported ? "Sair e usar uma conta existente" : "Já tenho conta · Exportar treinos"}
        </button>}
        {message && <p role="alert">{message}</p>}
      </form>
    </div>
  </main>;
}
