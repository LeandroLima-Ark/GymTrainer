import type { Metadata } from "next";
import Link from "next/link";
import { Brand } from "@/components/layout/header";

export const metadata: Metadata = { title: "Privacidade | GymTrainer" };

export default function Privacy() {
  return <main className="mx-auto w-full max-w-2xl px-5 py-9 text-zinc-300">
    <Link href="/"><Brand /></Link>
    <h1 className="mt-8 text-3xl font-bold text-white">Privacidade e uso dos dados</h1>
    <article className="mt-5 space-y-4 leading-relaxed [&_h2]:pt-3 [&_h2]:text-lg [&_h2]:font-semibold [&_h2]:text-white">
      <p>O GymTrainer é um diário de exercícios. A ficha inicial é um exemplo editável, sem avaliação individual.</p>
      <h2>O que fica na sua conta</h2>
      <p>O Supabase gerencia sua identificação e e-mail. O acesso é exclusivo pelo Google e usa seu e-mail e perfil básico.
        O app guarda suas fichas, exercícios, datas, cargas, repetições, horários e durações para exibir sua rotina e histórico.</p>
      <p>Os registros não são públicos. Cada conta acessa seus próprios dados no app.
        A Vercel hospeda o site e o Supabase armazena os registros. Esses serviços podem processar
        dados técnicos como endereço IP e informações do navegador. Parte das fotos do
        <a className="text-highlight underline" href="https://github.com/yuhonas/free-exercise-db"> Free Exercise DB</a> é
        carregada diretamente do GitHub, que recebe o endereço IP e o caminho da imagem solicitada.</p>
      <h2>Quando você está offline</h2>
      <p>O navegador mantém a sessão, cópias locais e alterações pendentes. O cronômetro em andamento fica no aparelho até a finalização.
        Aguarde a sincronização antes de limpar os dados do site. Sair da conta não apaga todas as cópias locais.
        Em aparelho compartilhado, saia e limpe os dados do site após sincronizar.</p>
      <h2>Seu histórico</h2>
      <p>As fichas e os tempos salvos ficam associados à conta. Para recuperação, o app mantém até três versões
        de cada exercício por data, inclusive depois de limpar as séries. Em Perfil, baixe seus dados sincronizados.
        Guarde o arquivo em local privado. No calendário, você pode corrigir as séries anteriores.</p>
      <h2>Suporte e exclusão da conta</h2>
      <p>Para tirar dúvidas, corrigir dados ou pedir a exclusão da conta e dos registros vinculados, escreva para
        {" "}<a className="break-all text-highlight underline" href="mailto:contato.arkno@gmail.com">contato.arkno@gmail.com</a>.
        Use o endereço cadastrado para facilitar a verificação. Não envie senhas, links de acesso ou códigos.
        A exclusão é atendida manualmente e não remove arquivos já baixados ou cópias no seu aparelho.</p>
    </article>
    <Link href="/" className="primary">Voltar ao GymTrainer</Link>
  </main>;
}
