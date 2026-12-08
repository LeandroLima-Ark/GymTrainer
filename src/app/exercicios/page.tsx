import type { Metadata } from "next";
import { weeklyWorkouts } from "@/data/weekly-workouts";

export const metadata: Metadata = { title: "Meus treinos semanais" };

export default function WorkoutsPage() {
  return (
    <main className="flex-1 bg-slate-950 px-4 py-8 text-white sm:py-12">
      <div className="mx-auto max-w-4xl">
        <h1 className="mb-6 text-center text-2xl font-semibold">Meus treinos semanais</h1>
        <div className="grid items-start gap-4 md:grid-cols-2">
          {weeklyWorkouts.map(({ day, title, duration, groups }) => (
            <details key={day} className="group min-w-0 rounded-2xl border border-slate-700 bg-slate-900 open:pb-5">
              <summary className="cursor-pointer list-none rounded-2xl p-5 focus-visible:outline-2 focus-visible:outline-white [&::-webkit-details-marker]:hidden">
                <h2 className="flex items-center justify-between gap-3 text-xl font-bold">
                  {day}
                  <svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" className="size-5 shrink-0 text-slate-300 group-open:rotate-180">
                    <path d="m6 9 6 6 6-6" strokeLinecap="round" strokeLinejoin="round" />
                  </svg>
                </h2>
              </summary>
              <p className="mx-5 border-t border-slate-700 pt-4 text-slate-300">{title}{duration && ` · ${duration}`}</p>
              {groups.map((group) => (
                <section key={group.title} className="mx-5 mt-4">
                  {group.title && (
                    <h3 className="mb-2 font-semibold">
                      {group.title}{group.duration && ` · ${group.duration}`}
                    </h3>
                  )}
                  <ul className="divide-y divide-slate-800 border-t border-slate-700">
                    {group.items.map(([exercise, prescription]) => (
                      <li key={exercise} className="flex items-baseline justify-between gap-3 py-2 text-sm">
                        <span>{exercise}</span>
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
