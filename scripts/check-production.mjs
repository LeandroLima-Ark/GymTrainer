import assert from "node:assert/strict";

const site = new URL(process.argv[2] ?? "https://gymtrainer-vercel.vercel.app");
assert.equal(site.protocol, "https:");

async function check(path, mime) {
  const url = new URL(path, site);
  assert.equal(url.origin, site.origin);
  const response = await fetch(url, { redirect: "error", signal: AbortSignal.timeout(15000) });
  assert.equal(response.status, 200, path);
  assert.ok(response.headers.get("content-type")?.includes(mime), path);
  assert.equal(response.headers.get("x-content-type-options"), "nosniff");
  console.log("OK", path);
  return response;
}

for (const route of ["/", "/exercicios", "/exercicios/ficha", "/calendario", "/privacidade"]) {
  const page = await check(route, "text/html");
  assert.match(page.headers.get("content-security-policy") ?? "", /frame-ancestors 'none'/);
  const body = await page.text();
  if (route === "/privacidade") assert.match(body, /mailto:contato\.arkno@gmail\.com/);
  else assert.match(body, /Abrindo GymTrainer/);
}
const manifest = await (await check("/manifest.webmanifest", "application/manifest+json")).json();
assert.equal(manifest.display, "standalone");
assert.equal(manifest.start_url, "/");
assert.ok(manifest.icons.some(icon => icon.purpose === "maskable"));
for (const icon of manifest.icons) {
  const bytes = Buffer.from(await (await check(icon.src, "image/png")).arrayBuffer());
  assert.equal(bytes.readUInt32BE(16) + "x" + bytes.readUInt32BE(20), icon.sizes);
}
