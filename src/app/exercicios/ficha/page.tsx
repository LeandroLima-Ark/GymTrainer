import type { Metadata } from "next";
import Link from "next/link";
import { PlanEditor } from "@/components/workouts/plan-editor";
import "./editor.css";

export const metadata: Metadata = { title: "Definir treino da semana" };

export default function Page() {
  return <main className="page">
    <div className="editor mx-auto max-w-3xl">
      <Link href="/exercicios" className="inline-flex min-h-11 items-center text-sm text-indigo-200">← Meus treinos</Link>
      <h1 className="page-title">Definir treino da semana</h1>
      <PlanEditor />
    </div>
  </main>;
}
