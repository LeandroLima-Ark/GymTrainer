type WorkoutGroup = {
  title: string;
  duration?: string;
  items: [exercise: string, prescription: string][];
};

export const weeklyWorkouts: { day: string; title: string; groups: WorkoutGroup[]; duration?: string }[] = [
  {
    day: "Segunda-feira",
    title: "Peito e ombro",
    duration: "45–55 min",
    groups: [
      {
        title: "",
        items: [
          ["Supino reto na máquina", "3×8–12"],
          ["Supino inclinado", "3×8–12"],
          ["Voador", "3×12–15"],
          ["Desenvolvimento", "3×8–12"],
          ["Elevação lateral", "3×12–15"],
          ["Crucifixo inverso", "3×12–15"],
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
          ["Leg press horizontal", "3×12"],
          ["Leg press 45°", "3×12"],
          ["Cadeira extensora", "3× (8 cada perna + 12 bilateral)"],
          ["Cadeira adutora", "3×12"],
          ["Panturrilha", "2×12"],
        ],
      },
      {
        title: "Semana B (Posterior)",
        duration: "40–50 min",
        items: [
          ["Mesa flexora", "3× (8 cada perna + 12 bilateral)"],
          ["Cadeira flexora", "3×12"],
          ["Elevação pélvica", "3×12"],
          ["Cadeira abdutora", "3×12"],
          ["Panturrilha", "2×12"],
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
          ["Puxada alta frontal", "3×10–12"],
          ["Cavalinho com pegada neutra", "3×10–12"],
          ["Cavalinho com pegada aberta", "3×10–12"],
          ["Rosca com halteres", "3×10–12"],
          ["Rosca martelo com halteres", "3×10–12"],
          ["Tríceps na polia com corda", "3×10–12"],
          ["Tríceps francês com corda", "3×10–12"],
        ],
      },
    ],
  },
  {
    day: "Quinta-feira",
    title: "Cardio, abdominal e alongamento",
    duration: "≈ 59 min",
    groups: [
      {
        title: "Cardio",
        items: [
          ["Aquecimento na esteira", "3 min"],
          ["Caminhada inclinada (4–8%)", "30 min"],
          ["Desaceleração", "2 min"],
        ],
      },
      {
        title: "Abdominais",
        items: [
          ["Abdominal tradicional", "3×15"],
          ["Abdominal infra", "3×12"],
          ["Prancha frontal", "3×30 segundos"],
        ],
      },
      {
        title: "Alongamentos",
        items: [
          ["Alongamento de peitoral (parede)", "2×30s por lado"],
          ["Alongamento de ombro cruzado (tatame)", "2×30s por lado"],
          ["Postura da criança (tatame)", "2×30s"],
          ["Alongamento de quadríceps deitado (tatame)", "2×30s por perna"],
          ["Alongamento de posterior sentado (tatame)", "2×30s por perna"],
          ["Alongamento de panturrilha (parede)", "2×30s por perna"],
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
          ["Supino reto na máquina", "3×10"],
          ["Supino inclinado", "2×10"],
          ["Puxada alta frontal", "3×10"],
          ["Cavalinho com pegada neutra", "3×10"],
          ["Elevação lateral", "3×12"],
          ["Crucifixo inverso", "2×12"],
          ["Rosca com halteres", "2×12"],
          ["Tríceps na polia com corda", "2×12"],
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
          ["Leg press 45°", "3×12"],
          ["Cadeira extensora", "3×12"],
          ["Mesa flexora bilateral", "3×12"],
          ["Cadeira flexora", "3×12"],
          ["Elevação pélvica", "3×12"],
          ["Cadeira adutora", "2×12"],
          ["Cadeira abdutora", "2×12"],
          ["Panturrilha", "2×12"],
        ],
      },
    ],
  },
  {
    day: "Domingo",
    title: "Descanso",
    groups: [
    ],
  },
];
