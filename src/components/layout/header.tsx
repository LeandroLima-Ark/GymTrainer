import Link from "next/link";
import { CalendarIcon, DumbbellIcon } from "@/components/icons";

const buttonStyle = "grid size-12 place-items-center rounded-xl border border-slate-700 bg-slate-900 text-slate-300 transition-colors hover:border-slate-500 hover:text-white focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white";

export function Header() {
  return (
    <header className="grid justify-items-center gap-1 border-b border-slate-800 bg-slate-950 px-4 py-3 sm:grid-cols-[1fr_auto_1fr] sm:items-center">
      <Link
        href="/"
        aria-label="GymTrainer — página inicial"
        className="inline-flex min-h-11 items-center rounded text-xl font-bold tracking-tight text-white focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white sm:justify-self-start"
      >
        GymTrainer
      </Link>
      <div className="flex items-center justify-center gap-3">
        <Link
          href="/calendario"
          aria-label="Calendário"
          title="Calendário"
          className={buttonStyle}
        >
          <CalendarIcon />
        </Link>
        <Link href="/exercicios" aria-label="Exercícios" title="Exercícios" className={buttonStyle}>
          <DumbbellIcon />
        </Link>
      </div>
    </header>
  );
}
