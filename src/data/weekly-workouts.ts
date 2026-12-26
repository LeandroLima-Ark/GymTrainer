export const exerciseNames = {
  "supino-reto-na-maquina": "Supino reto na máquina",
  "supino-inclinado": "Supino inclinado",
  "voador": "Voador",
  "desenvolvimento": "Desenvolvimento",
  "elevacao-lateral": "Elevação lateral",
  "crucifixo-inverso": "Crucifixo inverso",
  "leg-press-horizontal": "Leg press horizontal",
  "leg-press-45": "Leg press 45°",
  "cadeira-extensora": "Cadeira extensora",
  "cadeira-adutora": "Cadeira adutora",
  "panturrilha": "Panturrilha",
  "mesa-flexora": "Mesa flexora",
  "cadeira-flexora": "Cadeira flexora",
  "elevacao-pelvica": "Elevação pélvica",
  "cadeira-abdutora": "Cadeira abdutora",
  "puxada-alta-frontal": "Puxada alta frontal",
  "cavalinho-com-pegada-neutra": "Cavalinho com pegada neutra",
  "cavalinho-com-pegada-aberta": "Cavalinho com pegada aberta",
  "rosca-com-halteres": "Rosca com halteres",
  "rosca-martelo-com-halteres": "Rosca martelo com halteres",
  "triceps-na-polia-com-corda": "Tríceps na polia com corda",
  "triceps-frances-com-corda": "Tríceps francês com corda",
  "aquecimento-na-esteira": "Aquecimento na esteira",
  "caminhada-inclinada-4-8": "Caminhada inclinada (4–8%)",
  "desaceleracao": "Desaceleração",
  "abdominal-tradicional": "Abdominal tradicional",
  "abdominal-infra": "Abdominal infra",
  "prancha-frontal": "Prancha frontal",
  "alongamento-de-peitoral-parede": "Alongamento de peitoral (parede)",
  "alongamento-de-ombro-cruzado-tatame": "Alongamento de ombro cruzado (tatame)",
  "postura-da-crianca-tatame": "Postura da criança (tatame)",
  "alongamento-de-quadriceps-deitado-tatame": "Alongamento de quadríceps deitado (tatame)",
  "alongamento-de-posterior-sentado-tatame": "Alongamento de posterior sentado (tatame)",
  "alongamento-de-panturrilha-parede": "Alongamento de panturrilha (parede)",
  "mesa-flexora-bilateral": "Mesa flexora bilateral",
} as const;

export type Unit = "reps" | "seconds" | "minutes";
export const unitLabels = { reps: "Repetições", seconds: "Segundos", minutes: "Minutos" };
export const phases = ["Perna esquerda", "Perna direita", "Bilateral"];

export type Exercise = {
  id: string;
  name: string;
  sets: number;
  prescription: string;
  unit: Unit;
  combined: boolean;
};

function plan(id: keyof typeof exerciseNames, sets: number, prescription: string, unit: Unit, combined = false): Exercise {
  return { id, name: exerciseNames[id], sets, prescription, unit, combined };
}

type WorkoutGroup = {
  title: string;
  duration?: string;
  items: Exercise[];
};

export const weeklyWorkouts: { day: string; title: string; groups: WorkoutGroup[]; duration?: string; rest?: boolean }[] = [
  {
    day: "Segunda-feira",
    title: "Peito e ombro",
    duration: "45–55 min",
    groups: [
      {
        title: "",
        items: [
          plan("supino-reto-na-maquina", 3, "3×8–12", "reps"),
          plan("supino-inclinado", 3, "3×8–12", "reps"),
          plan("voador", 3, "3×12–15", "reps"),
          plan("desenvolvimento", 3, "3×8–12", "reps"),
          plan("elevacao-lateral", 3, "3×12–15", "reps"),
          plan("crucifixo-inverso", 3, "3×12–15", "reps"),
        ],
      },
    ],
  },
  {
    day: "Terça-feira",
    title: "Inferiores em semanas alternadas",
    groups: [
      {
        title: "Semana A (Quadríceps)",
        duration: "35–45 min",
        items: [
          plan("leg-press-horizontal", 3, "3×12", "reps"),
          plan("leg-press-45", 3, "3×12", "reps"),
          plan("cadeira-extensora", 3, "3× (8 cada perna + 12 bilateral)", "reps", true),
          plan("cadeira-adutora", 3, "3×12", "reps"),
          plan("panturrilha", 2, "2×12", "reps"),
        ],
      },
      {
        title: "Semana B (Posterior)",
        duration: "40–50 min",
        items: [
          plan("mesa-flexora", 3, "3× (8 cada perna + 12 bilateral)", "reps", true),
          plan("cadeira-flexora", 3, "3×12", "reps"),
          plan("elevacao-pelvica", 3, "3×12", "reps"),
          plan("cadeira-abdutora", 3, "3×12", "reps"),
          plan("panturrilha", 2, "2×12", "reps"),
        ],
      },
    ],
  },
  {
    day: "Quarta-feira",
    title: "Costas, bíceps e tríceps",
    duration: "50–60 min",
    groups: [
      {
        title: "",
        items: [
          plan("puxada-alta-frontal", 3, "3×10–12", "reps"),
          plan("cavalinho-com-pegada-neutra", 3, "3×10–12", "reps"),
          plan("cavalinho-com-pegada-aberta", 3, "3×10–12", "reps"),
          plan("rosca-com-halteres", 3, "3×10–12", "reps"),
          plan("rosca-martelo-com-halteres", 3, "3×10–12", "reps"),
          plan("triceps-na-polia-com-corda", 3, "3×10–12", "reps"),
          plan("triceps-frances-com-corda", 3, "3×10–12", "reps"),
        ],
      },
    ],
  },
  {
    day: "Quinta-feira",
    rest: true,
    title: "Cardio, abdominal e alongamento",
    duration: "≈ 59 min",
    groups: [
      {
        title: "Cardio",
        items: [
          plan("aquecimento-na-esteira", 1, "3 min", "minutes"),
          plan("caminhada-inclinada-4-8", 1, "30 min", "minutes"),
          plan("desaceleracao", 1, "2 min", "minutes"),
        ],
      },
      {
        title: "Abdominais",
        items: [
          plan("abdominal-tradicional", 3, "3×15", "reps"),
          plan("abdominal-infra", 3, "3×12", "reps"),
          plan("prancha-frontal", 3, "3×30 segundos", "seconds"),
        ],
      },
      {
        title: "Alongamentos",
        items: [
          plan("alongamento-de-peitoral-parede", 2, "2×30s por lado", "seconds"),
          plan("alongamento-de-ombro-cruzado-tatame", 2, "2×30s por lado", "seconds"),
          plan("postura-da-crianca-tatame", 2, "2×30s", "seconds"),
          plan("alongamento-de-quadriceps-deitado-tatame", 2, "2×30s por perna", "seconds"),
          plan("alongamento-de-posterior-sentado-tatame", 2, "2×30s por perna", "seconds"),
          plan("alongamento-de-panturrilha-parede", 2, "2×30s por perna", "seconds"),
        ],
      },
    ],
  },
  {
    day: "Sexta-feira",
    title: "Superior completo",
    duration: "50–60 min",
    groups: [
      {
        title: "",
        items: [
          plan("supino-reto-na-maquina", 3, "3×10", "reps"),
          plan("supino-inclinado", 2, "2×10", "reps"),
          plan("puxada-alta-frontal", 3, "3×10", "reps"),
          plan("cavalinho-com-pegada-neutra", 3, "3×10", "reps"),
          plan("elevacao-lateral", 3, "3×12", "reps"),
          plan("crucifixo-inverso", 2, "2×12", "reps"),
          plan("rosca-com-halteres", 2, "2×12", "reps"),
          plan("triceps-na-polia-com-corda", 2, "2×12", "reps"),
        ],
      },
    ],
  },
  {
    day: "Sábado",
    title: "Inferior completo",
    duration: "50–60 min",
    groups: [
      {
        title: "",
        items: [
          plan("leg-press-45", 3, "3×12", "reps"),
          plan("cadeira-extensora", 3, "3×12", "reps"),
          plan("mesa-flexora-bilateral", 3, "3×12", "reps"),
          plan("cadeira-flexora", 3, "3×12", "reps"),
          plan("elevacao-pelvica", 3, "3×12", "reps"),
          plan("cadeira-adutora", 2, "2×12", "reps"),
          plan("cadeira-abdutora", 2, "2×12", "reps"),
          plan("panturrilha", 2, "2×12", "reps"),
        ],
      },
    ],
  },
  {
    day: "Domingo",
    rest: true,
    title: "Descanso",
    groups: [],
  },
];

export function workoutForDate(date: Date) {
  const weekday = date.getDay();
  const workout = weeklyWorkouts[(weekday + 6) % 7];
  if (weekday !== 2) return workout;

  // Compare civil dates so changes in UTC offset do not shift the A/B cycle.
  const day = Date.UTC(date.getFullYear(), date.getMonth(), date.getDate());
  const week = Math.floor((day - Date.UTC(2026, 11, 7)) / 604800000);
  const group = workout.groups[Math.abs(week % 2)];
  return { ...workout, title: group.title, duration: group.duration, groups: [{ ...group, title: "" }] };
}
