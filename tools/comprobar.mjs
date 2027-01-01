// Comprueba que existe todo lo que se cita: manifiesto, plantillas, iconos, fuentes, acciones y compendios.
import fs from "node:fs";
import Handlebars from "handlebars";
import { PACKS, documentos } from "./contenido.mjs";
const lee = f => fs.readFileSync(f, "utf8"), m = JSON.parse(lee("system.json")), faltan = [...m.esmodules, ...m.styles.map(s => s.src ?? s), ...m.languages.map(l => l.path), m.license].filter(f => f && !fs.existsSync(f));
for (const p of m.packs) if (!PACKS.some(x => x.name === p.name && x.type === p.type)) faltan.push(`compendio ${p.name}`); if (m.packs.length !== PACKS.length) faltan.push("compendios sin declarar");
const todo = d => fs.readdirSync(d, { withFileTypes: true }).map(e => (e.isDirectory() ? todo(`${d}/${e.name}`) : lee(`${d}/${e.name}`))).join("\n"), js = todo("module") + lee("thetroubleshooters.mjs"), hbs = todo("templates"), docs = PACKS.flatMap(documentos);
for (const [, t] of (js + hbs).matchAll(/templates\/([\w-]+)\.hbs/g)) if (!fs.existsSync(`templates/${t}.hbs`)) faltan.push(`plantilla ${t}`);
for (const [, i] of (JSON.stringify(docs) + js + hbs).matchAll(/assets\/([\w/-]+\.(?:svg|webp|jpg|png))/g)) if (!fs.existsSync(`assets/${i}`)) faltan.push(`imagen ${i}`);
for (const [, i] of js.matchAll(/icono\("([\w-]+)"\)/g)) if (!fs.existsSync(`assets/iconos/${i}.svg`)) faltan.push(`icono ${i}`);
for (const [, u] of lee("styles/thetroubleshooters.css").matchAll(/url\("\.\.\/([^"]+)"\)/g)) if (!fs.existsSync(u)) faltan.push(u);
for (const t of fs.readdirSync("templates")) Handlebars.precompile(lee(`templates/${t}`));
for (const [, a] of hbs.matchAll(/data-action="(\w+)"/g)) if (!new RegExp(`\\b${a}\\b\\s*[(:,}]`).test(js)) faltan.push(`acción ${a}`);
const ids = new Set(); for (const d of docs) { if (ids.has(d._id)) faltan.push(`id repetido ${d.name}`); ids.add(d._id); }
if (!JSON.stringify(JSON.parse(lee("lang/es.json"))).includes('"TTS"')) faltan.push("lang/es.json");
if (faltan.length) { console.error("Faltan:", [...new Set(faltan)].join(", ")); process.exit(1); } console.log(`Todo en orden: ${docs.length} documentos en ${PACKS.length} compendios`);
