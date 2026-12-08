import type { Metadata } from "next";
import { TodaysWorkout } from "@/components/workouts/todays-workout";

export const metadata: Metadata = {
  title: "Treino de hoje | GymTrainer",
  description: "Consulte os exercícios do seu treino de hoje.",
};

export default function Home() {
  return (
    <main className="flex-1 bg-slate-950 px-4 py-8 text-white sm:px-6 sm:py-12">
      <h1 className="mb-4 text-center text-3xl font-bold tracking-tight">Treino de hoje</h1>
      <TodaysWorkout />
    </main>
  );
}
