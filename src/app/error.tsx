"use client";

export default function AppError({ retry }: { retry: () => void }) {
  return <main className="m-auto max-w-md p-6 text-center" role="alert">
    <h1 className="page-title">Não foi possível abrir a página</h1>
    <p>Confira sua conexão. Se houver alterações pendentes, mantenha os dados deste navegador.</p>
    <button className="primary w-full" onClick={retry}>Tentar novamente</button>
  </main>;
}
