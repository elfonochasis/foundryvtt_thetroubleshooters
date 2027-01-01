/** Contenido de los compendios a partir de tools/contenido/. Resúmenes propios, con la página del manual. */
import { createHash } from "node:crypto";
import * as C from "../module/config.mjs";
import { PLANTILLAS } from "./contenido/plantillas.mjs";
import { TALENTOS } from "./contenido/talentos.mjs";
import { COMPLICACIONES } from "./contenido/complicaciones.mjs";
import { ARMAS, KITS, PROTECCIONES } from "./contenido/equipo.mjs";
import { AMENAZAS } from "./contenido/amenazas.mjs";
import { DISENO, LOCALIZACIONES, RASGOS } from "./contenido/tablas.mjs";
import { PANTALLA } from "./pantalla.mjs";
const { icono } = C;
export const id = s => { const h = createHash("sha256").update(s).digest(), abc = "ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789"; return Array.from({ length: 16 }, (_, i) => abc[h[i] % 62]).join(""); };
const p = x => (x ? `<p>${x}</p>` : ""), pag = n => `<p><em>Página ${n} del manual.</em></p>`;
const GRUPO = { "Genéricos": "gen", "Ley y orden": "law", "La mafia": "mafia", "El ejército": "army", "Agentes secretos": "spy", "Octopus": "octopus", "Animales y bestias": "beast" };
const BESTIA = { elefante: "elephant", tigre: "tiger", cocodrilo: "croc", leon: "lion", "boa-constrictor": "snake", "oso-polar": "bear", hipopotamo: "hippo", coyote: "wolf", lobo: "wolf", puma: "tiger", "oso-grizzly": "bear", caballo: "horse", alce: "moose", utahraptor: "raptor", "tyrannosaurus-rex": "trex", velociraptor: "raptor", pterosaurus: "ptero", triceratops: "trike", plesiosaurus: "plesio", allosaurus: "trex", "perro-guardian": "dog" };
const ROBOT = k => (k.startsWith("octobot") ? "robot" : null);
const arma = (w, i) => ({ name: w.name, type: "weapon", img: icono(w.skill === "ranged" ? "it-weapon" : "wp-melee"), system: { key: w.key ?? "", page: w.page ?? 0, description: "", skill: w.skill || (/(?:9 mm|\.357|\.45|fusil|pistola|rev[óo]lver|rayo|rifle|subfusil|mp5|uzi|ppk|beretta|famas|fa-mas|granada|ca[ñn][óo]n|proyector|l[áa]ser)/i.test(w.name) ? "ranged" : "melee"), value: w.value, damage: w.damage, uses: w.uses, tags: w.tags, reload: w.reload, short: w.short, incendiary: w.incendiary, charge: w.charge, note: w.note, equipped: true } });
const kit = k => ({ name: k.name, type: "kit", img: icono(`cat-${k.category}`), system: { key: k.key, page: k.page, description: p(k.contents), cost: k.cost, contents: k.contents, tags: k.tags, bonus: k.bonus, requires: k.requires, category: k.category, weird: k.weird, protection: k.protection ?? 0, active: true, weapons: k.weapons.map(w => ({ ...w, skill: w.skill || "melee" })) } });
const tablaDe = (key, nombre, filas, pagina) => ({ name: nombre, img: icono("dado"), description: `Página ${pagina} del manual.`, formula: "1d100", replacement: true, displayRoll: true, flags: { [C.ID]: { key } }, results: filas.map((tx, i) => ({ _id: id(`${key}${i}`), type: "text", name: "", img: null, description: tx, text: tx, weight: 1, range: [i + 1, i + 1], drawn: false })) });

const DOCS = {
  plantillas: PLANTILLAS.map(t => ({ name: t.name, type: "template", img: icono("it-template"), system: { key: t.key, page: t.page, description: p(t.resumen) + pag(t.page), skills: t.skills, talents: t.talents, complications: t.complications, vitality: t.vitality, languages: t.languages, kits: t.kits, hooks: t.hooks } })),
  talentos: TALENTOS.map(t => ({ name: t.name, type: "talent", img: icono("it-talent"), system: { key: t.key, page: t.page, description: `<ul>${t.efectos.map(e => `<li>${e}</li>`).join("")}</ul>`, level: t.level, requires: t.requires, reqSkills: t.reqSkills, reqTalents: t.reqTalents, learn: t.learn, cost: t.cost, flips: t.flips, rerolls: t.rerolls, learned: true } })),
  complicaciones: COMPLICACIONES.map(c => ({ name: c.name, type: "complication", img: icono("it-complication"), system: { key: c.key, page: c.page, description: p(c.resumen), options: c.options } })),
  equipo: [...KITS.filter(k => !k.weird), ...PROTECCIONES].map(kit), tecnologia: KITS.filter(k => k.weird).map(kit), armas: ARMAS.map(arma),
  amenazas: AMENAZAS.map(a => ({
    name: a.name, type: "npc", g: a.grupo, img: icono(`npc-${BESTIA[a.key] ?? ROBOT(a.key) ?? GRUPO[a.grupo]}`),
    system: { tier: a.tier, tags: a.tags, beast: a.beast, flips: { value: a.flips, max: a.flips }, multi: a.multi, leader: a.leader, huge: a.huge, fear: a.fear, counter: a.counter, rollsInit: a.rollsInit, initiative: a.initiative, vitality: { value: a.vitality, max: a.vitality }, defense: a.defense, protection: a.protection, basic: a.basic, specialist: a.specialist, skills: a.skills, page: a.page, description: p(a.resumen) + pag(a.page) },
    items: a.attacks.map(arma)
  })),
  tablas: [tablaDe("diseno", "Ideas de diseño para la apariencia", DISENO, 35), tablaDe("localizaciones", "Localizaciones de encuentros", LOCALIZACIONES, 37), tablaDe("rasgos", "Rasgos de personalidad", RASGOS, 227)],
  reglas: [{ name: "Pantalla del Director", pages: PANTALLA.map(([name, content], i) => ({ _id: id(`pantalla${i}`), name, type: "text", title: { show: true, level: 1 }, text: { format: 1, content }, sort: (i + 1) * 100000, ownership: { default: -1 } })) }]
};
const carpeta = { amenazas: d => d.g, equipo: d => ({ vehicle: "Vehículos", aircraft: "Aeronaves", weapon: "Armas", tool: "Herramientas", clothes: "Ropa", outdoor: "Aire libre", media: "Arte y medios", animal: "Animales", gear: "Objetos", protection: "Protección" })[d.system.category], armas: d => (d.system.skill === "ranged" ? "A distancia" : "Cuerpo a cuerpo"), talentos: d => `Nivel ${d.system.level}` };
const DEF = [["plantillas", "Plantillas", "Item", true], ["talentos", "Talentos", "Item", true], ["complicaciones", "Complicaciones", "Item", true], ["equipo", "Kits de equipo", "Item", true], ["tecnologia", "Tecnología extraña", "Item", true], ["armas", "Armas", "Item", true], ["amenazas", "Expedientes sobre las amenazas", "Actor", false], ["tablas", "Tablas", "RollTable", true], ["reglas", "Pantalla del Director", "JournalEntry", false]];
export const PACKS = DEF.map(([name, label, type, ver]) => ({ name, label, type, ver, docs: DOCS[name], carpetas: carpeta[name] }));
const COLECCION = { Item: "items", Actor: "actors", RollTable: "tables", JournalEntry: "journal" };
/** Documentos listos para compilar, con _id, _key y carpetas. */
export function documentos(pack) {
  const col = COLECCION[pack.type], salida = [], carpetas = new Map(), vistos = new Set();
  for (const { g, ...d } of pack.docs) {
    const _id = id(`${pack.name}/${d.type ?? ""}/${d.system?.key || d.name}`); if (vistos.has(_id)) throw new Error(`Repetido: ${pack.name}/${d.name}`); vistos.add(_id);
    let folder = null; const c = pack.carpetas?.({ ...d, g }); if (c) { if (!carpetas.has(c)) { const f = id(`${pack.name}/carpeta/${c}`); carpetas.set(c, f); salida.push({ _id: f, _key: `!folders!${f}`, name: c, type: pack.type, sorting: "a", sort: carpetas.size * 1000, color: null, folder: null, flags: {} }); } folder = carpetas.get(c); }
    const doc = { ...d, _id, _key: `!${col}!${_id}`, folder, sort: vistos.size * 1000, flags: d.flags ?? {}, ownership: { default: 0 } };
    if (pack.type === "Actor") Object.assign(doc, { items: (d.items ?? []).map((i, n) => { const q = id(`${_id}${n}`); return { ...i, _id: q, _key: `!actors.items!${_id}.${q}`, effects: [], flags: {}, folder: null, sort: n * 1000, ownership: { default: 0 } }; }), effects: [], prototypeToken: { name: d.name, actorLink: false, disposition: -1, displayName: 20, displayBars: 40, bar1: { attribute: "vitality" }, bar2: { attribute: null }, texture: { src: d.img }, ...(d.system.huge !== "" ? { width: 2, height: 2 } : {}) } });
    if (pack.type === "Item") doc.effects = []; if (pack.type === "RollTable") doc.results = d.results.map(r => ({ ...r, _key: `!tables.results!${_id}.${r._id}` })); if (pack.type === "JournalEntry") doc.pages = d.pages.map(q => ({ ...q, _key: `!journal.pages!${_id}.${q._id}` })); salida.push(doc);
  }
  return salida;
}
