/**
 * Monta el paquete en dist/ para publicarlo: copia lo que se instala, compila los compendios,
 * fija versión y URL en el manifiesto y hace el zip.
 * Sirve para sistemas y módulos sin cambiar nada. Uso local: node tools/montar.mjs
 */
import { execFileSync } from "node:child_process";
import fs from "node:fs";

const manifiesto = fs.existsSync("system.json") ? "system.json" : "module.json";
const m = JSON.parse(fs.readFileSync(manifiesto, "utf8"));
const repo = process.env.REPO ?? new URL(m.url).pathname.slice(1);
const version = `${m.version.split(".").slice(0, 2).join(".")}.${process.env.NUMERO ?? 0}`;
const destino = `dist/${m.id}`;

// Lo que solo hace falta para desarrollar no se reparte.
const FUERA = new Set(["dist", "docs", "tests", "tools", "packs-src", "contenido", "node_modules", "package.json", "package-lock.json", "DESIGN.md"]);
fs.rmSync("dist", { recursive: true, force: true });
fs.mkdirSync(destino, { recursive: true });
for (const f of fs.readdirSync(".")) {
  if (FUERA.has(f) || /^[._]/.test(f)) continue;
  fs.cpSync(f, `${destino}/${f}`, { recursive: true });
}
if (fs.existsSync("tools/compilar-packs.mjs")) {
  execFileSync("node", ["tools/compilar-packs.mjs", `${destino}/packs`], { stdio: "inherit" });
}

const base = `https://github.com/${repo}`;
Object.assign(m, {
  version, url: base, bugs: `${base}/issues`, readme: `${base}#readme`,
  manifest: `${base}/releases/latest/download/${manifiesto}`,
  download: `${base}/releases/download/v${version}/${m.id}.zip`
});
const texto = JSON.stringify(m, null, 2) + "\n";
fs.writeFileSync(`${destino}/${manifiesto}`, texto);
fs.writeFileSync(`dist/${manifiesto}`, texto);

// Un manifiesto que apunta a un archivo que no viaja en el zip rompe la instalación.
const rutas = [...(m.esmodules ?? []), ...(m.scripts ?? []), ...(m.styles ?? []).map(s => s.src ?? s), ...(m.languages ?? []).map(l => l.path), ...(m.packs ?? []).map(p => p.path)];
const faltan = rutas.filter(r => !fs.existsSync(`${destino}/${r}`));
if (faltan.length) throw new Error(`Faltan en el paquete: ${faltan.join(", ")}`);
if (!(m.languages ?? []).some(l => l.lang === "es")) throw new Error("El manifiesto no declara el español (languages: es)");

execFileSync("zip", ["-qr", `../${m.id}.zip`, "."], { cwd: destino });
const salida = { version, id: m.id, titulo: m.title, manifiesto, donde: manifiesto === "system.json" ? "Sistemas de juego → Instalar sistema" : "Módulos → Instalar módulo" };
if (process.env.GITHUB_OUTPUT) fs.appendFileSync(process.env.GITHUB_OUTPUT, Object.entries(salida).map(([k, v]) => `${k}=${v}\n`).join(""));
console.log(salida);
