// Convierte tools/textos.txt en lang/es.json. Uso: node tools/textos.mjs
import fs from "node:fs";
const raiz = new URL("..", import.meta.url).pathname, TTS = {};
for (const l of fs.readFileSync(`${raiz}tools/textos.txt`, "utf8").split("\n")) {
  if (!l.trim() || l.startsWith("#")) continue; const i = l.indexOf("|"), k = l.slice(0, i), v = l.slice(i + 1), p = k.split("."), u = p.pop(); let o = TTS;
  for (const x of p) { if (typeof o[x] === "string") throw new Error(`«${x}» es texto y prefijo a la vez (${k})`); o = o[x] ??= {}; }
  if (u in o) throw new Error(`clave repetida o prefijo con texto: ${k}`); o[u] = v;
}
const tipos = { Actor: { character: "Personaje", npc: "Personaje del Director" }, Item: { talent: "Talento", complication: "Complicación", kit: "Kit de equipo", weapon: "Arma", template: "Plantilla" } };
fs.writeFileSync(`${raiz}lang/es.json`, JSON.stringify({ TYPES: tipos, TTS }, null, 2) + "\n");
console.log(`lang/es.json: ${fs.readFileSync(`${raiz}tools/textos.txt`, "utf8").split("\n").filter(l => l.includes("|") && !l.startsWith("#")).length} textos`);
