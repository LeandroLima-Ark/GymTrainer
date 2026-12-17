import Image from "next/image";
import { ExerciseLog } from "./exercise-log";
import { weeklyWorkouts } from "@/data/weekly-workouts";
import { exercisePhotos } from "@/data/exercise-photos";

function tuesdayGroup(date: Date) {
  // Week A starts Monday, December 7, 2026. Compare civil dates across DST.
  const calendarDay = Date.UTC(date.getFullYear(), date.getMonth(), date.getDate());
  const weeks = Math.floor((calendarDay - Date.UTC(2026, 11, 7)) / (7 * 86400000));
  return Math.abs(weeks % 2);
}

type WorkoutProps = { date: Date; layout?: "home" | "agenda"; canLog?: boolean };

export function WorkoutForDate({ date, layout = "home", canLog = layout === "home" }: WorkoutProps) {
  const agenda = layout === "agenda";
  const weekday = date.getDay();
  const workout = weeklyWorkouts[(weekday + 6) % 7];
  const groups = weekday === 2 ? [workout.groups[tuesdayGroup(date)]] : workout.groups;

  return (
    <section className={agenda ? "overflow-hidden rounded-3xl border border-slate-800 bg-slate-900" : "mx-auto max-w-3xl"}>
      {agenda ? (
        <header className="flex items-center gap-4 bg-linear-to-br from-slate-800 to-slate-900 p-5 sm:p-6">
          <div aria-hidden="true" className="flex size-16 shrink-0 flex-col items-center justify-center rounded-2xl bg-slate-100 text-slate-950">
            <span className="text-xs font-bold uppercase tracking-wider">{date.toLocaleDateString("pt-BR", { month: "short" }).replace(".", "")}</span>
            <span className="text-3xl leading-none font-semibold">{date.getDate()}</span>
          </div>
          <div aria-live="polite">
            <p className="text-sm text-slate-300">{workout.day}<span className="sr-only">, {date.toLocaleDateString("pt-BR")}</span></p>
            <h2 className="text-xl leading-tight font-semibold tracking-tight sm:text-2xl">{weekday === 2 ? groups[0].title : workout.title}</h2>
            <p className="text-sm text-slate-300">{workout.duration ?? groups[0]?.duration}</p>
          </div>
        </header>
      ) : (
      <header className="mb-6 text-center">
        <p className="text-sm text-slate-300">{workout.day} · {date.toLocaleDateString("pt-BR")}</p>
        <h2 className="mt-1 text-2xl font-semibold">{workout.title}</h2>
        {workout.duration && <p className="mt-1 text-slate-300">{workout.duration}</p>}
      </header>
      )}
      {groups.map((group) => (
        <div key={group.title} className={agenda ? "border-t border-slate-800 px-4 sm:px-6" : "mb-6"}>
          {group.title && !(agenda && weekday === 2) && <h3 className={agenda ? "pt-4 text-base font-semibold" : "mb-3 font-semibold"}>{group.title}{group.duration && ` · ${group.duration}`}</h3>}
          <ul className={agenda ? "divide-y divide-slate-800" : "grid items-start gap-3 sm:grid-cols-2"}>
            {group.items.map(([exercise, prescription]) => {
              const photo = exercisePhotos[exercise];
              const content = (
                <>
                  {photo && (
                    <Image
                      src={`/exercises/${photo}.jpg`}
                      alt={`Demonstração de ${exercise.toLowerCase()}`}
                      width={112}
                      height={88}
                      sizes={agenda ? "64px" : "(min-width: 640px) 112px, 96px"}
                      className={agenda ? "h-auto w-16 shrink-0 rounded-lg" : "h-auto w-24 shrink-0 rounded-lg sm:w-28"}
                    />
                  )}
                  <span>
                    <span className="block font-semibold">{exercise}</span>
                    <span className="mt-1 block text-sm text-slate-300">{prescription}</span>
                  </span>
                </>
              );
              return (
                <li key={exercise} className={agenda && !canLog ? "flex items-center gap-4 py-3" : agenda ? "py-2" : undefined}>
                  {canLog ? (
                    <ExerciseLog key={date.toDateString()} date={date} exercise={exercise} prescription={prescription}>
                      {content}
                    </ExerciseLog>
                  ) : content}
                </li>
              );
            })}
          </ul>
        </div>
      ))}
    </section>
  );
}
