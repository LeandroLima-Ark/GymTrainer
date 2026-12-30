import Image from "next/image";
import { useState } from "react";
import { exercisePhotos } from "@/data/exercise-photos";
import photos from "@/data/catalog-photos.json";

const source = "https://raw.githubusercontent.com/yuhonas/free-exercise-db/a304abf2afcf2d2e89db658431f2a1ae52b5ebf1/exercises/";
const folders: Record<string, string> = photos;

export function ExercisePhoto({ id, compact }: { id: string; compact: boolean }) {
  const [failed, setFailed] = useState("");
  const local = exercisePhotos[id];
  const folder = folders[id];
  if (!local && !folder) return null;
  if (failed === id) return <span className="w-16 shrink-0 text-center text-xs text-slate-400">Sem foto</span>;
  return <Image
    src={local ? "/exercises/" + local + ".jpg" : source + encodeURIComponent(folder) + "/0.jpg"}
    alt="" width={112} height={88} unoptimized={!local}
    referrerPolicy="no-referrer" onError={() => setFailed(id)}
    sizes={compact ? "64px" : "(min-width: 640px) 96px, 76px"}
    className={compact ? "h-auto w-16 shrink-0 rounded-lg" : "h-auto w-19 shrink-0 rounded-lg sm:w-24"}
  />;
}
