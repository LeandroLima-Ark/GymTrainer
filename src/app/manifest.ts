import type { MetadataRoute } from "next";

export default function manifest(): MetadataRoute.Manifest {
  return {
    id: "/",
    name: "GymTrainer",
    short_name: "GymTrainer",
    description: "Consulte seu treino e registre as séries de hoje.",
    lang: "pt-BR",
    start_url: "/",
    scope: "/",
    display: "standalone",
    background_color: "#0b0b0d",
    theme_color: "#101012",
    icons: [
      { src: "/icons/gymtrainer-192.png?v=2", sizes: "192x192", type: "image/png" },
      { src: "/icons/gymtrainer-512.png?v=2", sizes: "512x512", type: "image/png" },
      { src: "/icons/gymtrainer-maskable.png?v=2", sizes: "512x512", type: "image/png", purpose: "maskable" },
    ],
    shortcuts: [
      { name: "Calendário", url: "/calendario" },
      { name: "Meus treinos semanais", short_name: "Treinos", url: "/exercicios" },
    ],
  };
}
