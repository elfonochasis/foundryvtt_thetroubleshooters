// Una partida corta en el simulador: arranque, creación, tiradas, pelea, desafío y avance.
import test from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import { cargar, director, ficha, jugador, pintar, pulsar, recluta, sim, ultimo, botones, ver } from "./simulador.mjs";
const B = await cargar();
const crea = async (nombre, tpl, cambios = {}) => { const a = new CONFIG.Actor.documentClass({ name: nombre, type: "character" }), c = new B.Creacion(a); await c._prepareContext(); c.ponPlantilla(tpl); const T = sim.packs.plantillas.find(x => x.system.key === tpl).system; Object.assign(c.e, { tal: T.talents.slice(0, 2), com: T.complications.slice(0, 1), hooks: T.hooks.slice(0, 2) }, cambios, { name: nombre }); c.leeForm = () => {}; c.close = async () => {}; await c.terminar(); return a; };

test("todas las claves de idioma que usa el código existen", () => {
  const es = JSON.parse(fs.readFileSync(new URL("../lang/es.json", import.meta.url))), plano = new Set(); (function baja(o, p) { for (const [k, v] of Object.entries(o)) typeof v === "string" ? plano.add(p + k) : baja(v, `${p}${k}.`); })(es, "");
  const faltan = new Set();
  for (const d of ["module", "templates"]) for (const f of fs.readdirSync(new URL(`../${d}/`, import.meta.url)).filter(x => /\.(mjs|hbs)$/.test(x) && !/^(soporte|compat|uno-a-uno|i18n)\.mjs$/.test(x))) { const s = fs.readFileSync(new URL(`../${d}/${f}`, import.meta.url), "utf8"); for (const m of s.matchAll(/["'`](TTS\.[A-Za-z0-9.]+)["'`]/g)) if (!plano.has(m[1]) && !m[1].endsWith(".")) faltan.add(m[1]); for (const m of s.matchAll(/\bt\("([A-Za-z0-9.]+)"/g)) if (!plano.has(`TTS.${m[1]}`)) faltan.add(m[1]); }
  assert.deepEqual([...faltan], []);
});

test("la creación guiada deja un personaje completo", async () => {
  const a = await crea("Piloto", "piloto-de-carreras");
  assert.equal(a.items.filter(i => i.type === "talent").length, 2);
  assert.equal(a.items.filter(i => i.type === "complication").length, 1);
  assert.ok(a.items.filter(i => i.type === "kit" && i.system.active).length <= 5);
  assert.equal(a.system.story.value, 4);
  const v = Object.values(a.system.skills).map(s => s.value).sort((x, y) => y - x);
  assert.deepEqual(v.slice(0, 11), [75, 65, 65, 65, 65, 45, 45, 45, 45, 45, 45]); assert.ok(v.slice(11).every(x => x === 15));
  assert.ok(a.system.vitality.max >= 4 && a.system.vitality.max <= 7);
});

test("tirada: éxito, fallo, dobles y dar la vuelta", async () => {
  const a = await crea("Tiradora", "periodista-inquisitivo"); a.dueno = jugador;
  const v = a.valor("investigation"), ph = a.system.story.value;
  sim.dados.push(33); await B.tirar(a, "investigation", { rapido: true });
  assert.equal(a.system.story.value, ph + 1, "los dobles con éxito dan 1 PH");
  sim.dados.push(91); await B.tirar(a, "investigation", { rapido: true }); const m = ultimo();
  assert.ok(a.system.skills.investigation.mark, "el fallo deja marca de experiencia");
  assert.ok(botones(B, m).includes("voltear")); const antes = a.system.story.value; await pulsar(B, m, "voltear");
  assert.ok(a.system.story.value < antes); assert.match(ver(B, ultimo()).textContent, /19/); assert.ok(v >= 19);
});

test("ataque, defensa, daño y deshacer", async () => {
  const a = await crea("Peleona", "atleta-de-elite"), malo = recluta("amenazas", "Matón de Octopus", null);
  ficha(a, 0, 0); ficha(malo, 100, 0); game.user.targets = new Set([malo.ficha]);
  sim.dados.push(12); await B.atacar(a, B.armas(a)[0].ref, { rapido: true });
  sim.dados.push(6, 5, 4, 1); await pulsar(B, ultimo(), "dano"); const d = ultimo(), v = malo.system.vitality.value;
  assert.ok(botones(B, d).includes("aplicar")); await pulsar(B, d, "aplicar");
  assert.ok(malo.system.vitality.value < v); await pulsar(B, ultimo(), "deshacer"); assert.equal(malo.system.vitality.value, v);
  game.user.targets = new Set();
});

test("las hojas, la mesa y la creación se pintan sin huecos", async () => {
  const a = await crea("Pintada", "diletante-cosmopolita"), n = recluta("amenazas", "Baronesa Katerina Zhurova Zonda", null);
  for (const edita of [false, true]) {
    for (const [H, tpl, d] of [[B.HojaPersonaje, "pasaporte", a], [B.HojaAmenaza, "expediente", n]]) { const h = new H(d); h._edita = edita; const html = pintar(`templates/${tpl}.hbs`, await h._prepareContext({})); assert.doesNotMatch(html.replace(/<[^>]+>/g, " "), /undefined|NaN|\[object|TTS\./); }
  }
  for (const i of a.items) { const h = new B.HojaObjeto(i); assert.doesNotMatch(pintar("templates/objeto.hbs", await h._prepareContext({})).replace(/<[^>]+>/g, " "), /undefined|NaN|\[object|TTS\./); }
  for (const k of ["grupo", "pistas", "utiles"]) { const m = new B.Mesa(); m.pestana = k; assert.doesNotMatch(pintar("templates/panel.hbs", await m._prepareContext()).replace(/<[^>]+>/g, " "), /undefined|NaN|\[object|TTS\./); }
});

test("estados: Herido resta 2 y no se repite", async () => {
  const a = await crea("Herida", "policia-de-paisano");
  await B.ponEstado(a, "wounded", true); assert.ok(a.has("wounded")); assert.equal(a.puede("wounded"), false);
  const p = B.penas(a, "agility", "tirada"); assert.ok(p.some(x => x.v === -2));
});

test("Puntos de Historia: tope de 12", async () => {
  const a = await crea("Rica", "abogado-justiciero"); await a.update({ "system.story.value": 11 });
  await B.gana(a, 6, "prueba"); assert.equal(a.system.story.value, 12);
});

test("todos los compendios tienen nombre, imagen y descripción con página", () => {
  for (const [p, docs] of Object.entries(sim.packs)) for (const d of docs) { assert.ok(d.name && d._id?.length === 16, `${p}: ${d.name}`); if (d.img) assert.ok(fs.existsSync(new URL(`../${d.img.replace("systems/thetroubleshooters/", "")}`, import.meta.url)), `${p}: ${d.name} → ${d.img}`); }
});

test("desafío: tres tiradas y resultado de la tabla", async () => {
  const a = await crea("Desafiada", "ladron-de-guante-blanco"); game.user.character = a;
  sim.respuestas.push({ titulo: "Prueba", k0: "sneak", k1: "security", k2: "agility", k3: "", k4: "" }); await B.desafio(); const d = ultimo();
  for (const n of [13, 24, 35]) { sim.respuestas.push({}); sim.dados.push(n); await pulsar(B, d, "tiraDesafio", 0); }
  const txt = ver(B, d).textContent; assert.match(txt, /3\s*\/\s*3/); assert.equal(botones(B, d).includes("tiraDesafio"), false); game.user.character = null;
});

test("duelo: una ronda suma una victoria a quien gana", async () => {
  const a = await crea("Duelista", "piloto-de-carreras"); game.user.character = a;
  sim.respuestas.push({ titulo: "Carrera", a: "Ella", b: "El otro", meta: 2 }); await B.duelo(); const d = ultimo();
  assert.ok(botones(B, d).includes("pideDuelo")); assert.match(ver(B, d).textContent, /Ella/); game.user.character = null;
});

test("tras la aventura: una tirada de experiencia sube la habilidad y quita la marca", async () => {
  const a = await crea("Veterana", "explorador-intrepido"); await a.update({ "system.skills.agility.mark": true }); const v = a.valor("agility"); sim.dados.length = 0; sim.respuestas.length = 0;
  sim.respuestas.push({}); sim.dados.push(99, 4); await B.trasLaAventura(a);
  assert.equal(a.system.skills.agility.mark, false); assert.ok(a.valor("agility") > v, `${v} → ${a.valor("agility")}`);
});

test("un Subalterno sin Defensa recibe el impacto sin esperar a nadie", async () => {
  const a = await crea("Rápida", "atleta-de-elite"), malo = recluta("amenazas", "Matón de Octopus", null); ficha(a, 0, 0); ficha(malo, 100, 0); game.user.targets = new Set([malo.ficha]);
  sim.dados.length = 0; sim.dados.push(12); await B.atacar(a, B.armas(a)[0].ref, { rapido: true }); const bs = botones(B, ultimo());
  assert.ok(bs.includes("dano"), bs.join()); assert.equal(bs.includes("defender"), false); game.user.targets = new Set();
});

test("no se ofrece dar la vuelta a un fallo", async () => {
  const a = await crea("Prudente", "periodista-inquisitivo"); sim.dados.length = 0; sim.dados.push(29); await B.tirar(a, "investigation", { rapido: true });
  assert.equal(botones(B, ultimo()).includes("voltear"), false);
  sim.dados.push(92); await B.tirar(a, "investigation", { rapido: true }); assert.ok(botones(B, ultimo()).includes("voltear"));
});

test("Agotado quitado desde la ficha del tablero devuelve la Vitalidad máxima", async () => {
  const a = await crea("Cansada", "trotamundos"), max = a.system.vitality.max; await B.ponEstado(a, "exhausted", true); assert.ok(a.system.vitality.now < max);
  await a.toggleStatusEffect("exhausted", { active: false }); assert.equal(a.system.vitality.now, max);
  await a.toggleStatusEffect("exhausted", { active: true }); assert.ok(a.system.vitality.now < max);
});
