// Pinta las plantillas reales con datos de los compendios para tools/capturas.py. Uso: node tools/vistas.mjs
import fs from "node:fs";
import { cargar, director, ficha, jugador, pintar, pulsar, recluta, sim, ultimo } from "../tests/simulador.mjs";
const B = await cargar(), vistas = [];
// Lo que Foundry aplica a formularios y ventanas, para ver que las hojas aguantan.
const nucleo = `@layer core { *{box-sizing:border-box} body{margin:0;background:#2b2d2f;font:14px sans-serif;color:#eee} button{display:flex;align-items:center;justify-content:center;gap:4px;height:32px;width:100%;padding:0 8px;background:#333;color:#eee;border:1px solid #777;border-radius:4px;font-size:14px;line-height:1} input[type=text],input[type=number],select{height:32px;width:100%;padding:0 8px;background:rgba(0,0,0,.2);color:#eee;border:1px solid #777;border-radius:4px}
 h1,h2,h3{margin:0 0 .5rem;border-bottom:1px solid #999} ul{margin:.5em 0;padding-left:20px} li{margin-bottom:.5em} p{margin:.5em 0} img{border:1px solid #000;max-width:100%} table{border:1px solid #888;background:rgba(0,0,0,.1);width:100%} fieldset{border:1px solid #999;border-radius:4px;padding:8px} .application{display:flex;flex-direction:column;border-radius:6px;overflow:hidden} .window-header{display:flex;align-items:center;height:36px;padding:0 8px;flex:none} .window-content{flex:1;display:flex;flex-direction:column;padding:16px;overflow:hidden;min-height:0} .form-footer{display:flex;gap:6px;padding-top:12px} .chat{width:310px;display:grid;gap:10px;align-content:start;padding:10px} .chat-message{padding:8px;background:#3a3c3f;border-radius:6px} }`;
const pagina = c => `<!doctype html><meta charset="utf-8"><style>${nucleo}</style><link rel="stylesheet" href="/styles/thetroubleshooters.css"><link rel="stylesheet" href="/node_modules/@fortawesome/fontawesome-free/css/all.min.css"><body>${c}`.replaceAll("systems/thetroubleshooters/", "/");
const mas = (n, html, w, h, y) => vistas.push({ n, w, h, y, html: pagina(html) }), ventana = (cls, t, c, w, h) => `<div class="application thetroubleshooters ${cls}" style="width:${w}px;height:${h}px"><header class="window-header">${t}</header><section class="window-content">${c.replace(/class="tts-raiz([^"]*)"/, 'class="tts-raiz$1" data-application-part="hoja"')}</section></div>`;
const hoja = async (n, H, tpl, a, cls, w, h, y, edita = false) => { const x = new H(a); x._edita = edita; mas(n, ventana(`tts-hoja ${cls}`, a.name, pintar(`templates/${tpl}.hbs`, await x._prepareContext({})), w, h), w, h, y); };

/** Una protagonista de ejemplo, hecha con la creación guiada. */
async function crea(nombre, tpl, cambios) {
  const a = new CONFIG.Actor.documentClass({ name: nombre, type: "character" }), c = new B.Creacion(a); await c._prepareContext(); c.ponPlantilla(tpl); Object.assign(c.e, cambios, { name: nombre }); c.leeForm = () => {}; c.close = async () => {}; await c.terminar(); return a;
}
const ines = await crea("Inés Valcárcel", "periodista-inquisitivo", { tal: ["investigador", "credenciales-de-prensa"], com: ["honesto"], kits: ["camara", "grabadora-de-casete", "motocicleta", "pistola-de-bolsillo", "kit-de-disfraces"], firma: 2, firmaNota: "Montesa Impala roja", hooks: ["case", "protector"], materna: "Español", lenguas: ["Italiano"], look: "Pañuelo al cuello, gafas redondas, gabardina", personality: "Observadora, testaruda", met: "Venecia, Italia: el carnaval de 1964", bio: { occupation: "Corresponsal de «El Diario de Levante»", nationality: "Española", birthplace: "Valencia", birthdate: "3 de mayo de 1938", residence: "Rue Lepic, París", height: "1,66 m", weight: "", eyes: "Castaños", hair: "Negro", title: "" } });
await ines.update({ "system.skills.investigation.mark": true, "system.skills.contacts.mark": true, "system.story.value": 7, "system.vitality.value": 3, "system.free": 2, "system.languages": [...ines.system.toObject().languages, { name: "Alemán", marks: 2, known: false }] }); await ines.setFlag("thetroubleshooters", "fijadas", ["contacts", "investigation"]); await ines.toggleStatusEffect("wounded", { active: true });
const largo = await crea("Maximiliano von Hohenstaufen-Sigmaringen", "diletante-cosmopolita", { tal: ["nobleza", "herencia-familiar"], com: ["bebedor"], kits: ["traje-de-etiqueta", "coche-de-lujo", "fajo-de-dinero", "jet-privado", "proyector-de-encefalografia-inversa-pei"], firma: 1, hooks: ["media", "exile"] });
await hoja("pasaporte", B.HojaPersonaje, "pasaporte", ines, "tts-pasaporte", 880, 920, 0);
await hoja("pasaporte-2", B.HojaPersonaje, "pasaporte", ines, "tts-pasaporte", 880, 920, 820);
await hoja("pasaporte-3", B.HojaPersonaje, "pasaporte", ines, "tts-pasaporte", 880, 920, 1700);
await hoja("pasaporte-4", B.HojaPersonaje, "pasaporte", ines, "tts-pasaporte", 880, 920, 2600);
await hoja("pasaporte-estrecho", B.HojaPersonaje, "pasaporte", largo, "tts-pasaporte", 560, 900, 0);
await hoja("pasaporte-estrecho-2", B.HojaPersonaje, "pasaporte", largo, "tts-pasaporte", 560, 900, 900);
await hoja("pasaporte-edicion", B.HojaPersonaje, "pasaporte", ines, "tts-pasaporte", 880, 920, 0, true);
const zonda = recluta("amenazas", "Baronesa Katerina Zhurova Zonda", null), maton = recluta("amenazas", "Matón de Octopus", null);
await hoja("expediente", B.HojaAmenaza, "expediente", zonda, "tts-expediente", 620, 760, 0);
await hoja("expediente-edicion", B.HojaAmenaza, "expediente", maton, "tts-expediente", 620, 760, 0, true);
// Objetos
const obj = async (n, i, h = 640) => { const x = new B.HojaObjeto(i); x.document = i; mas(n, ventana("tts-hoja tts-objeto", i.name, pintar("templates/objeto.hbs", await x._prepareContext({})), 540, h), 540, h, 0); };
await obj("objeto-talento", ines.items.find(i => i.type === "talent")); await obj("objeto-complicacion", ines.items.find(i => i.type === "complication")); await obj("objeto-arma", Object.assign(new CONFIG.Item.documentClass(sim.packs.armas.find(x => /Subfusil|Metralleta/.test(x.name)) ?? sim.packs.armas[0]), {}), 760); await obj("objeto-plantilla", new CONFIG.Item.documentClass(sim.packs.plantillas[0]), 760); await obj("objeto-kit", ines.items.find(i => i.system.key === "pistola-de-bolsillo"), 760);
// Creación y mesa
{ const a = new CONFIG.Actor.documentClass({ name: "Pasaporte en blanco", type: "character" }), c = new B.Creacion(a); await c._prepareContext(); c.ponPlantilla("ladron-de-guante-blanco"); c.e.tal = ["acrobata", "cerrajero"]; c.e.com = ["enamoradizo"]; c.e.hooks = ["protector"]; const ctx = await c._prepareContext(); const html = pintar("templates/creacion.hbs", ctx); mas("creacion", ventana("tts-creacion", "Crear personaje", html, 780, 860), 780, 860, 0); mas("creacion-2", ventana("tts-creacion", "Crear personaje", html, 780, 860), 780, 860, 900); mas("creacion-3", ventana("tts-creacion", "Crear personaje", html, 780, 860), 780, 860, 2200); mas("creacion-vacia", ventana("tts-hoja tts-pasaporte", a.name, pintar("templates/pasaporte.hbs", await Object.assign(new B.HojaPersonaje(a), {})._prepareContext({})), 880, 700), 880, 700, 0); }
ines.dueno = jugador; largo.dueno = jugador;
for (const k of ["grupo", "pistas", "utiles"]) { const m = new B.Mesa(); m.pestana = k; mas(`mesa-${k}`, ventana("tts-mesa", "Mesa del Director", pintar("templates/panel.hbs", await m._prepareContext()), 900, 720), 900, 720, 0); }
// Chat: una pelea corta
const chat = []; const guarda = () => chat.push(`<li class="chat-message tts-chat">${ultimo()._source.content}</li>`);
ficha(ines, 0, 0); ficha(maton, 100, 0); game.user.targets = new Set([maton.ficha]);
sim.dados.push(55); await B.tirar(ines, "investigation", { rapido: true }); guarda();
sim.dados.push(14); await B.atacar(ines, B.armas(ines).find(w => w.name === "Pistola de bolsillo").ref, { rapido: true }); const atq = ultimo();
await pulsar(B, atq, "sinDefensa"); guarda(); sim.dados.push(6, 4, 2, 5, 3); await pulsar(B, ultimo(), "dano"); guarda();
sim.dados.push(81); await B.tirar(largo, "vehicles", { rapido: true }); guarda();
mas("chat", `<ol class="chat" style="list-style:none;margin:0">${chat.slice(0, 2).join("")}</ol><ol class="chat" style="list-style:none;margin:0;position:absolute;left:330px;top:0">${chat.slice(2).join("")}</ol>`, 680, 560, 0);
// Desafío y duelo, de principio a fin
{ const c2 = []; const g2 = () => c2.push(`<li class="chat-message tts-chat">${ultimo()._source.content}</li>`);
  sim.respuestas.push({ titulo: "Colarse en la embajada de Sitomeyang", k0: "sneak", k1: "security", k2: "charm", k3: "", k4: "" }); await B.desafio(); const d = ultimo();
  game.user.character = ines; for (const n of [12, 40, 97]) { sim.respuestas.push({}); sim.dados.push(n); await pulsar(B, d, "tiraDesafio", 0); } game.user.character = null;
  c2.push(`<li class="chat-message tts-chat">${d._source.content}</li>`);
  sim.respuestas.push({ titulo: "Carrera por los tejados", a: ines.name, b: "Baronesa Katerina Zhurova Zonda", meta: 3 }); await B.duelo(); c2.push(`<li class="chat-message tts-chat">${ultimo()._source.content}</li>`);
  await B.gana(ines, 3, "Capturada por Octopus"); g2(); await B.ponEstado(ines, "frightened", true); if (ultimo()._source.content !== c2.at(-1)) g2();
  mas("chat-2", `<ol class="chat" style="list-style:none;margin:0">${c2.slice(0, 1).join("")}</ol><ol class="chat" style="list-style:none;margin:0;position:absolute;left:330px;top:0">${c2.slice(1).join("")}</ol>`, 680, 760, 0);
  mas("chat-estrecho", `<ol class="chat" style="list-style:none;margin:0;width:270px">${chat.slice(0, 3).join("")}</ol>`, 290, 900, 0); }
// Los demás diálogos
{ const dlg = async (n, f, h = 640) => { sim.respuestas.push(null); await f(); const d = sim.dialogos.at(-1); mas(`dialogo-${n}`, `<div class="application thetroubleshooters tts-dialogo" style="width:${d.position?.width ?? 520}px"><header class="window-header">${d.window.title}</header><section class="window-content"><form>${d.content}<footer class="form-footer"><button type="button">${d.buttons[0].label ?? "OK"}</button></footer></form></section></div>`, 560, h, 0); };
  game.user.targets = new Set([maton.ficha]);
  await dlg("ataque", () => B.atacar(ines, B.armas(ines).find(w => w.name === "Pistola de bolsillo").ref), 760);
  await dlg("historia", () => B.menuHistoria(ines), 900); await dlg("aventura", () => B.trasLaAventura(ines), 760); await dlg("inactividad", () => B.inactividad(ines), 760);
  await dlg("peligro", () => B.peligro(), 700); await dlg("desafio", () => B.desafio()); await dlg("duelo", () => B.duelo()); await dlg("pedir", () => B.pedir()); game.user.targets = new Set(); }
// Diálogo de tirada
sim.respuestas.push(null); await B.tirar(ines, "contacts"); { const d = sim.dialogos.at(-1); mas("dialogo", `<div class="application thetroubleshooters tts-dialogo" style="width:520px"><header class="window-header">${d.window.title}</header><section class="window-content"><form>${d.content}<footer class="form-footer"><button type="button"><i class="fa-solid fa-dice"></i> Tirar</button></footer></form></section></div>`, 540, 620, 0); }
fs.mkdirSync(new URL("../docs/", import.meta.url), { recursive: true }); fs.writeFileSync(new URL("../docs/_vistas.json", import.meta.url), JSON.stringify(vistas)); console.log(`${vistas.length} vistas`);
