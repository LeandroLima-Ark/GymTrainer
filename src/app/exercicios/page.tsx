import type { Metadata } from "next";
import { WeekPlan } from "@/components/workouts/week-plan";

export const metadata: Metadata = { title: "Meus treinos semanais" };

export default function WorkoutsPage() {
  return (
    <main className="page">
      <div className="mx-auto max-w-3xl">
        <h1 className="page-title">Meus treinos semanais</h1>
        <WeekPlan />
      </div>
    </main>
  );
}
