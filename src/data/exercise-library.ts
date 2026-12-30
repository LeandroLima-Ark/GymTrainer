import catalog from "./catalog.json";
import photos from "./catalog-photos.json";
import { exercisePhotos } from "./exercise-photos";
import { exerciseNames, type Exercise } from "./weekly-workouts";

const muscles: Record<string, string> = {
  abdominals: "Abdômen", hamstrings: "Posterior de coxa", adductors: "Adutores",
  quadriceps: "Quadríceps", biceps: "Bíceps", shoulders: "Ombros", chest: "Peito",
  "middle back": "Costas", calves: "Panturrilhas", glutes: "Glúteos", "lower back": "Lombar",
  lats: "Dorsais", triceps: "Tríceps", traps: "Trapézio", forearms: "Antebraços",
  neck: "Pescoço", abductors: "Abdutores",
};
const tools: Record<string, string> = {
  "body only": "Peso corporal", machine: "Máquina", other: "Outros", "foam roll": "Rolo",
  kettlebells: "Kettlebell", dumbbell: "Halteres", cable: "Polia", barbell: "Barra",
  bands: "Elástico", "medicine ball": "Bola medicinal", "exercise ball": "Bola suíça",
  "e-z curl bar": "Barra W",
};

const names: Record<string, string> = {
  "ab-crunch-machine": "Abdominal na máquina", "bicycling-stationary": "Bicicleta ergométrica",
  "calf-machine-shoulder-shrug": "Encolhimento na máquina de panturrilha",
  "calf-press": "Panturrilha na máquina", "calf-press-on-the-leg-press-machine": "Panturrilha no leg press",
  "chair-squat": "Agachamento na cadeira", "decline-smith-press": "Supino declinado no Smith",
  "dip-machine": "Mergulho na máquina", "elliptical-trainer": "Elíptico",
  "glute-ham-raise": "Flexão nórdica no GHD", "hack-squat": "Agachamento hack",
  "jogging-treadmill": "Trote na esteira", "leverage-chest-press": "Supino articulado",
  "leverage-deadlift": "Levantamento terra na máquina", "leverage-decline-chest-press": "Supino declinado articulado",
  "leverage-high-row": "Remada alta articulada", "leverage-iso-row": "Remada articulada",
  "leverage-shoulder-press": "Desenvolvimento articulado", "leverage-shrug": "Encolhimento na máquina",
  "lunge-sprint": "Avanço com arrancada", "lying-machine-squat": "Agachamento deitado na máquina",
  "machine-bicep-curl": "Rosca na máquina", "machine-preacher-curls": "Rosca Scott na máquina",
  "machine-triceps-extension": "Extensão de tríceps na máquina", "narrow-stance-hack-squats": "Hack com pés juntos",
  "narrow-stance-leg-press": "Leg press com pés juntos", "recumbent-bike": "Bicicleta horizontal",
  "reverse-hyperextension": "Hiperextensão inversa", "rowing-stationary": "Remo ergométrico",
  "running-treadmill": "Corrida na esteira", "seated-calf-raise": "Panturrilha sentada",
  "single-leg-leg-extension": "Cadeira extensora unilateral", "walking-treadmill": "Caminhada na esteira",
  "stairmaster": "Simulador de escada", "step-mill": "Escada rolante", "standing-leg-curl": "Flexora em pé",
  "barbell-squat": "Agachamento com barra", "barbell-deadlift": "Levantamento terra com barra",
  "barbell-bench-press-medium-grip": "Supino reto com barra", "dumbbell-bench-press": "Supino reto com halteres",
  "barbell-curl": "Rosca direta com barra", "pullups": "Barra fixa", "pushups": "Flexão de braços",
  "rope-jumping": "Pular corda", "seated-cable-rows": "Remada baixa na polia",
  "romanian-deadlift": "Levantamento terra romeno", "dumbbell-flyes": "Crucifixo com halteres",
  "bicycling": "Ciclismo", "skating": "Patinação", "prowler-sprint": "Arrancada com trenó",
  "trail-running-walking": "Corrida ou caminhada em trilha",
  "smith-machine-behind-the-back-shrug": "Encolhimento por trás no Smith",
  "smith-machine-close-grip-bench-press": "Supino fechado no Smith",
  "smith-machine-hang-power-clean": "Hang power clean no Smith",
  "smith-machine-hip-raise": "Elevação de quadril no Smith",
  "smith-machine-one-arm-upright-row": "Remada alta unilateral no Smith",
  "smith-machine-overhead-shoulder-press": "Desenvolvimento no Smith",
  "smith-machine-pistol-squat": "Agachamento pistola no Smith",
  "smith-machine-reverse-calf-raises": "Panturrilha inversa no Smith",
  "smith-single-leg-split-squat": "Agachamento unilateral no Smith",
  "smith-machine-squat": "Agachamento no Smith", "smith-machine-bench-press": "Supino reto no Smith",
  "smith-machine-incline-bench-press": "Supino inclinado no Smith",
  "smith-machine-decline-press": "Supino declinado no Smith", "smith-machine-leg-press": "Leg press no Smith",
  "smith-machine-calf-raise": "Panturrilha no Smith", "smith-machine-bent-over-row": "Remada curvada no Smith",
  "smith-machine-upright-row": "Remada alta no Smith", "smith-machine-stiff-legged-deadlift": "Stiff no Smith",
};

export function normalize(text: string) {
  return text.normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase();
}

const aliases: Record<string, string> = {
  squat: "agachamento", curl: "rosca", deadlift: "levantamento terra", lunges: "afundo avanço",
  "bench press": "supino", "shoulder press": "desenvolvimento", "lateral raise": "elevação lateral",
  row: "remada", pulldown: "puxada", fly: "crucifixo", plank: "prancha", crunch: "abdominal",
  stretch: "alongamento", extension: "extensão", "push-up": "flexão", calf: "panturrilha",
  shrug: "encolhimento", "hip thrust": "elevação pélvica", "front raise": "elevação frontal",
};

const horizontal = { id: "leg-press-horizontal", name: exerciseNames["leg-press-horizontal"],
  equipment: "machine", muscle: "quadriceps", category: "strength" };
export const library = [horizontal, ...catalog].map(entry => {
  const folder = (photos as Record<string, string>)[entry.id];
  const existing = Object.keys(exercisePhotos).find(key => exercisePhotos[key] === folder && folder !== "Walking_Treadmill");
  const id = existing ?? entry.id;
  const name = existing ? exerciseNames[existing as keyof typeof exerciseNames] : names[id.slice(3)] ?? entry.name;
  const muscle = muscles[entry.muscle];
  const equipment = tools[entry.equipment];
  const cardio = entry.category === "cardio";
  const timed = entry.category === "stretching" || /plank/i.test(entry.name);
  const exercise: Exercise = { id, name, combined: false, sets: cardio ? 1 : 3,
    unit: cardio ? "minutes" : timed ? "seconds" : "reps",
    prescription: cardio ? "1×20 min" : timed ? "3×30 s" : "3×10" };
  const synonyms = Object.entries(aliases).filter(([term]) => entry.name.toLowerCase().includes(term)).map(([, value]) => value);
  return { exercise, muscle, equipment, cardio, search: normalize([name, entry.name, muscle, equipment,
    cardio ? "cardio" : "", entry.category === "stretching" ? "alongamento" : "",
    ["quadriceps", "hamstrings", "abductors", "adductors", "calves", "glutes"].includes(entry.muscle) ? "pernas inferiores" : "",
    ...synonyms].join(" ")) };
}).sort((a, b) => a.exercise.name.localeCompare(b.exercise.name, "pt-BR"));
