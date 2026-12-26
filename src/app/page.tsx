import type { Metadata } from "next";
import { TodaysWorkout } from "@/components/workouts/todays-workout";

export const metadata: Metadata = {
  title: "Treino de hoje | GymTrainer",
  description: "Consulte os exercícios do seu treino de hoje.",
};

export default function Home() {
  return (
    <main className="page">
      <h1 className="sr-only">Treino de hoje</h1>
      <TodaysWorkout />
    </main>
  );
}
