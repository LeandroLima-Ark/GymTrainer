"use client";

import Link from "next/link";
import Image from "next/image";
import { usePathname } from "next/navigation";
import { CalendarIcon, DumbbellIcon, HomeIcon, ProfileIcon } from "@/components/icons";

export function Brand() {
  return <span className="brand">
    <Image src="/icons/gymtrainer-192.png?v=2" alt="" width={36} height={36} unoptimized />
    <span>Gym<span>Trainer</span></span>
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
