import type { Metadata, Viewport } from "next";
import { LogProvider } from "@/components/workouts/log-provider";
import "./globals.css";

export const viewport: Viewport = {
  themeColor: "#080f20",
  viewportFit: "cover",
};

export const metadata: Metadata = {
  title: "GymTrainer",
  applicationName: "GymTrainer",
  appleWebApp: { capable: true, title: "GymTrainer", statusBarStyle: "default" },
  description: "Consulte o treino do dia, o calendário e a ficha semanal.",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="pt-BR" className="h-full antialiased">
      <body className="flex min-h-full flex-col">
        <LogProvider>{children}</LogProvider>
      </body>
    </html>
  );
}
