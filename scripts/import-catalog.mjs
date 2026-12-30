// node scripts/import-catalog.mjs <checkout of yuhonas/free-exercise-db>
import { readFileSync, writeFileSync, existsSync } from "node:fs";
import { join } from "node:path";

const root = process.argv[2];
const read = file => JSON.parse(readFileSync(join(root, file), "utf8"));
const entries = read("dist/exercises.json").filter(item => item.images.length);
const photos = {};
const catalog = entries.map(({ id, name, images, primaryMuscles, equipment, category }) => {
  const key = "db-" + id.toLowerCase().replace(/[^a-z0-9]+/g, "-");
  if (photos[key] || key.length > 100 || images[0] !== id + "/0.jpg"
    || !existsSync(join(root, "exercises", images[0]))) throw new Error(id);
  photos[key] = id;
  return { id: key, name, muscle: primaryMuscles[0], equipment, category };
});
writeFileSync("src/data/catalog.json", "[\n" + catalog.map(item => JSON.stringify(item)).join(",\n") + "\n]\n");
writeFileSync("src/data/catalog-photos.json", JSON.stringify(photos, null, 2) + "\n");
