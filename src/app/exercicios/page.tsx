import type { Metadata } from "next";
import { weeklyWorkouts } from "@/data/weekly-workouts";

export const metadata: Metadata = { title: "Meus treinos semanais" };

export default function WorkoutsPage() {
  return (
    <main className="page">
      <div className="mx-auto max-w-3xl">
        <h1 className="page-title">Meus treinos semanais</h1>
        <div className="grid items-start gap-3">
          {weeklyWorkouts.map(({ day, title, duration, groups }) => (
            <details key={day} className="week-card group min-w-0 rounded-2xl border border-slate-700 bg-slate-900 open:pb-5">
              <summary className="cursor-pointer list-none rounded-2xl p-4 focus-visible:outline-2 focus-visible:outline-white [&::-webkit-details-marker]:hidden">
                <h2 className="flex items-center justify-between gap-3 text-lg font-bold">
                  <span>
                    {day}
                    <span className="mt-1 block text-sm font-normal text-slate-300">{title}{duration && ` · ${duration}`}</span>
                  </span>
                  <svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" className="size-5 shrink-0 text-slate-300 group-open:rotate-180">
                    <path d="m6 9 6 6 6-6" strokeLinecap="round" strokeLinejoin="round" />
                  </svg>
                </h2>
              </summary>
              {!groups.length && <p className="mx-5 text-sm text-slate-300">Dia livre para recuperação.</p>}
              {groups.map((group) => (
                <section key={group.title} className="mx-5 mt-4">
                  {group.title && (
                    <h3 className="mb-2 font-semibold">
                      {group.title}{group.duration && ` · ${group.duration}`}
                    </h3>
                  )}
                  <ul className="divide-y divide-slate-800 border-t border-slate-700">
                    {group.items.map(({ id, name, prescription }) => (
                      <li key={id} className="flex items-baseline justify-between gap-3 py-2 text-sm">
                        <span>{name}</span>
                        <span className="max-w-[45%] shrink-0 text-right tabular-nums text-slate-300">
                          {prescription}
                        </span>
                      </li>
                    ))}
                  </ul>
                </section>
              ))}
            </details>
          ))}
        </div>
      </div>
    </main>
  );
}
