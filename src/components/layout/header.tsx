"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { CalendarIcon, DumbbellIcon, HomeIcon, ProfileIcon } from "@/components/icons";

export function Brand() {
  return <span className="brand">
    <svg width="35" height="30" viewBox="0 0 35 30" fill="currentColor" aria-hidden="true">
      <path d="M0 25 9 5h6L6 25zm10 0L21 1h6L16 25zm10 0 7-15h6l-7 15z"/>
    </svg>
    GymTrainer
  </span>;
}

const routes = [
  ["/", "Hoje", HomeIcon],
  ["/calendario", "Calendário", CalendarIcon],
  ["/exercicios", "Treinos", DumbbellIcon],
] as const;

export function Header({ status, onProfile }: { status: string; onProfile?: () => void }) {
  const path = usePathname();
  return <header className="site-header">
    <div className="topbar">
      <Link href="/" aria-label="GymTrainer — página inicial"><Brand /></Link>
      <nav aria-label="Principal">
        {routes.map(([href, label, Icon]) => (
          <Link key={href} href={href} aria-current={path === href || path.startsWith(href + "/") ? "page" : undefined}>
            <Icon />{label}
          </Link>
        ))}
        {onProfile && <button onClick={onProfile} aria-haspopup="dialog"><ProfileIcon />Perfil</button>}
      </nav>
      <span role="status" className="sync">{status}</span>
    </div>
  </header>;
}
