// Imitación mínima de Foundry para ejecutar el sistema fuera del navegador. Solo lo que usa este sistema.
import fs from "node:fs";
import Handlebars from "handlebars";
import { JSDOM } from "jsdom";

const raiz = new URL("..", import.meta.url).pathname;
const { window } = new JSDOM("<!doctype html>");
const get = (o, r) => r.split(".").reduce((a, k) => a?.[k], o);
const set = (o, r, v) => { const p = r.split("."), u = p.pop(); let a = o; for (const k of p) a = a[k] ??= {}; a[u] = v; };
const esObj = v => v && typeof v === "object" && !Array.isArray(v);
const mezclar = (a, b) => { for (const [k, v] of Object.entries(b)) { if (k.includes(".")) { const e = {}; set(e, k, v); mezclar(a, e); } else if (esObj(v) && esObj(a[k])) mezclar(a[k], v); else a[k] = v; } return a; };
const clon = v => (v === undefined ? v : JSON.parse(JSON.stringify(v)));

class Campo { constructor(o = {}) { this.o = o; } get min() { return this.o.min; } get max() { return this.o.max; } get integer() { return !!this.o.integer; } get nullable() { return !!this.o.nullable; } get choices() { return this.o.choices; } inicial() { return clon(this.o.initial); } limpia(v) { return v === undefined ? this.inicial() : v; } }
class Numero extends Campo { limpia(v) { if (v === undefined) return this.inicial(); if (typeof v !== "number" || Number.isNaN(v)) throw new Error(`no es un número: ${JSON.stringify(v)}`); if ((this.o.min !== undefined && v < this.o.min) || (this.o.max !== undefined && v > this.o.max) || (this.o.integer && !Number.isInteger(v))) throw new Error(`fuera de rango: ${v}`); return v; } }
class Texto extends Campo { limpia(v) { v ??= this.inicial(); if (typeof v !== "string") throw new Error(`no es texto: ${JSON.stringify(v)}`); const c = this.o.choices?.(); if (c && !c.includes(v)) throw new Error(`opción no válida: ${v}`); return v; } }
class Esquema extends Campo { constructor(c) { super(); this.c = c; } get fields() { return this.c; } limpia(v = {}) { for (const k of Object.keys(v)) if (!(k in this.c)) throw new Error(`campo desconocido: ${k}`); return Object.fromEntries(Object.entries(this.c).map(([k, f]) => { try { return [k, f.limpia(v[k])]; } catch (e) { throw new Error(`${k}: ${e.message}`); } })); } }
class Lista extends Campo { constructor(c) { super(); this.c = c; } get element() { return this.c; } limpia(v = []) { return v.map(x => this.c.limpia(x)); } }
class Objeto extends Campo { limpia(v = {}) { return v; } }
class TypeDataModel { get schema() { return new Esquema(this.constructor.defineSchema()); } toObject() { const { parent, ...r } = this; return clon(r); } }
class Coleccion extends Map {
  filter(f) { return [...this.values()].filter(f); } find(f) { return this.filter(f)[0]; } map(f) { return [...this.values()].map(f); } some(f) { return this.filter(f).length > 0; } reduce(f, i) { return [...this.values()].reduce(f, i); }
  get contents() { return [...this.values()]; } [Symbol.iterator]() { return this.values(); }
}
let cuenta = 0;
const nuevoId = () => `id${String(++cuenta).padStart(14, "0")}`;
const registro = new Map();
class Documento {
  constructor(d, padre = null) { this.id = d._id ?? nuevoId(); this.parent = padre; this._source = clon(d); this._source.flags ??= {}; this._source.system ??= {}; this._source.img ??= this.constructor.getDefaultArtwork?.(d).img; this.preparar(); registro.set(this.uuid, this); }
  get uuid() { return `${this.parent ? `${this.parent.uuid}.` : ""}${this.documentName}.${this.id}`; }
  get name() { return this._source.name; } get type() { return this._source.type; } get img() { return this._source.img; } get flags() { return this._source.flags; } get sort() { return 0; }
  get isOwner() { return game.user.isGM || this.dueno === game.user || !!this.parent?.isOwner; }
  getFlag(a, k) { return get(this.flags, `${a}.${k}`); } async setFlag(a, k, v) { return this.update({ [`flags.${a}.${k}`]: v }); } async unsetFlag(a, k) { delete this.flags[a]?.[k]; }
  toObject() { return clon(this._source); }
  preparar() { const M = CONFIG[this.documentName]?.dataModels?.[this.type]; if (!M) return; this._source.system = new Esquema(M.defineSchema()).limpia(this._source.system); this.system = Object.assign(new M(), clon(this._source.system)); this.system.parent = this; if (this.listo !== false) this.system.prepareDerivedData?.(); }
  async update(d) { if (d.rolls) d = { ...d, rolls: undefined }; if (!this.isOwner) throw new Error(`sin permiso: ${this.name}`); const antes = clon(this._source); mezclar(this._source, clon(d)); try { this.preparar(); } catch (e) { this._source = antes; this.preparar(); throw e; } this.parent?.preparar?.(); return this; }
  async delete() { (this.parent?.items ?? game.messages).delete(this.id); this.parent?.preparar(); return this; }
}
class Item extends Documento { get documentName() { return "Item"; } get actor() { return this.parent; } sheet = { render() {} }; }
class Actor extends Documento {
  listo = false;
  constructor(d) { super({ ...d, items: undefined }); this.items = new Coleccion(); this.statuses = new Set(); this.listo = true; for (const i of d.items ?? []) this.#mete(i); this.preparar(); game.actors.set(this.id, this); }
  preparar() { if (this.items) super.preparar(); }
  get documentName() { return "Actor"; } sheet = { render() {} }; get inCombat() { return !!game.combat?.combatants.find(c => c.actor === this); }
  #mete(i) { const x = new CONFIG.Item.documentClass(i, this); this.items.set(x.id, x); return x; }
  get itemTypes() { return Object.fromEntries(Object.keys(CONFIG.Item.dataModels).map(t => [t, this.items.filter(i => i.type === t)])); }
  getRollData() { return {}; }
  async createEmbeddedDocuments(_, l) { const r = l.map(i => this.#mete(i)); this.preparar(); return r; }
  async updateEmbeddedDocuments(_, l) { for (const { _id, ...d } of l) await this.items.get(_id).update(d); }
  async deleteEmbeddedDocuments(_, l) { l.forEach(i => this.items.delete(i)); this.preparar(); }
  async toggleStatusEffect(s, { active }) { if (!this.isOwner) throw new Error("sin permiso"); active ? this.statuses.add(s) : this.statuses.delete(s); this.preparar(); }
  getActiveTokens() { return this.ficha ? [this.ficha] : []; } get hasPlayerOwner() { return !!this.dueno; }
  static async create(d) { return new CONFIG.Actor.documentClass(d); }
}
class ChatMessage extends Documento {
  get isAuthor() { return this.author === game.user; } get rolls() { return this._source.rolls ?? []; }
  constructor(d) { const rolls = d.rolls; super({ ...d, rolls: undefined }); this._source.rolls = rolls; this.author = game.user; this.speaker = d.speaker ?? {}; }
  get documentName() { return "ChatMessage"; } get isOwner() { return game.user.isGM || this.author === game.user; }
  static getSpeaker({ actor } = {}) { return { alias: actor?.name, actor: actor?.id }; }
  static async create(d) { const m = new ChatMessage(d); game.messages.set(m.id, m); return m; }
  /** v14: el modo decide los destinatarios y pisa los que hubiera. */
  static applyMode(d, m) { d.whisper = { gm: [director.id], blind: [director.id], self: [game.user.id] }[m] ?? []; return d; }
  static applyRollMode() {} static getWhisperRecipients() { return [director]; }
}

/** Los hooks del director se ejecutan en su cliente. */
async function comoGM(f) { const u = game.user; game.user = director; try { await f(); } finally { game.user = u; } }
export const sim = { fallo: null, dados: [], respuestas: [], avisos: [], dialogos: [], espera: [] };
class Roll {
  constructor(f) { this.formula = f; }
  async evaluate() {
    this.dice = []; let expr = this.formula.replace(/(\d+)d(\d+)(x\d+)?(cs>=(\d+))?/g, (_, n, c, x, cs, umbral) => {
      const t = { faces: Number(c), results: [] };
      for (let i = 0; i < Number(n); i++) { let v; do { v = sim.dados.shift() ?? 1 + Math.floor(Math.random() * c); if (v > c) throw new Error(`dado ${v} en d${c}`); t.results.push({ result: v }); } while (x && v === Number(x.slice(1))); }
      this.dice.push(t); return cs ? t.results.filter(r => r.result >= Number(umbral)).length : t.results.reduce((s, r) => s + r.result, 0);
    });
    if (/[^\d+\-* ()]/.test(expr)) throw new Error(`fórmula no válida: ${this.formula}`);
    this.total = Function(`return ${expr}`)(); return this;
  }
}
export const director = { id: "gm", name: "DJ", isGM: true, targets: new Set(), character: null };
export const jugador = { id: "pj", name: "Jugador", isGM: false, targets: new Set(), character: null };
class Hoja { constructor(d) { this.document = d; this.options = {}; this.isEditable = true; this.element = null; } get form() { return this.element; } _processFormData(ev, form, fd) { return expandir(fd.object); } get item() { return this.document; } async _prepareContext() { return {}; } async _onRender() {} render() { return this; } async close() {} }
const expandir = o => { const r = {}; for (const [k, v] of Object.entries(o)) set(r, k, v); return r; };
/** Lo que Foundry lee de un formulario: números o null, casillas a sí o no, y el mismo nombre dos veces, una lista. */
class FormDataExtended {
  constructor(form) {
    this.object = {}; const pon = (k, v) => { this.object[k] = k in this.object ? [].concat(this.object[k], [v]) : v; };
    for (const e of form.querySelectorAll("input[name],select[name],textarea[name],multi-checkbox[name],prose-mirror[name]")) {
      if (e.disabled || e.closest("fieldset[disabled]")) continue; const t = e.localName === "input" ? e.type : e.localName;
      if (t === "checkbox") pon(e.name, e.hasAttribute("value") ? (e.checked ? e.value : null) : e.checked); else if (t === "radio") { if (e.checked) pon(e.name, e.value); }
      else if (t === "number") pon(e.name, e.value === "" ? null : Number(e.value));
      else if (t === "multi-checkbox") this.object[e.getAttribute("name")] = [...e.querySelectorAll("option[selected]")].map(o => o.value);
      else if (t === "prose-mirror") pon(e.getAttribute("name"), e.getAttribute("value") ?? ""); else pon(e.name, e.value);
    }
  }
}
export const ajustes = new Map(Object.entries({ automate: true, markXp: true, modStyle: "points", xpStyle: "marks", clues: {} }));
const textos = { es: JSON.parse(fs.readFileSync(`${raiz}lang/es.json`, "utf8")) };
const loc = k => { const v = get(textos[game.i18n.lang], k); if (typeof v !== "string") throw new Error(`texto sin traducir: ${k}`); return v; };
const nota = t => { if (/undefined|NaN|\[object/.test(t)) throw new Error(`aviso roto: ${t}`); sim.avisos.push(t); };
class Combatant extends Documento { get documentName() { return "Combatant"; } get actor() { return game.actors.get(this._source.actorId); } get actorId() { return this._source.actorId; } get initiative() { return this._source.initiative ?? null; } get defeated() { return !!this._source.defeated; } get isNPC() { return !this.actor?.hasPlayerOwner; } get name() { return this.actor?.name; } get isOwner() { return !!this.actor?.isOwner; } }
class Combat extends Documento {
  constructor(d) { super(d); this.combatants = new Coleccion(); for (const x of d.combatants ?? []) { const c = new Combatant(x, this); this.combatants.set(c.id, c); } this.round = 0; this.turn = null; }
  _sortCombatants(a, b) { return (b.initiative ?? -Infinity) - (a.initiative ?? -Infinity); }
  get documentName() { return "Combat"; } get isOwner() { return game.user.isGM; } get started() { return this.round > 0; } get turns() { return [...this.combatants].sort((a, b) => this._sortCombatants(a, b)); } get combatant() { return this.turn === null ? null : this.turns[this.turn]; }
  async updateEmbeddedDocuments(_, l) { for (const { _id, ...d } of l) await this.combatants.get(_id).update(d); } async update(d) { if ("turn" in d) this.turn = d.turn; const { turn, ...r } = d; return Object.keys(r).length ? super.update(r) : this; }
  async startCombat() { this.round = 1; this.turn = 0; await comoGM(() => this._onStartRound({})); await comoGM(() => this._onStartTurn(this.combatant, {})); return this; }
  async nextTurn() { await comoGM(() => this._onEndTurn(this.combatant, {})); if (this.turn + 1 >= this.turns.length) return this.nextRound(); this.turn++; await comoGM(() => this._onStartTurn(this.combatant, {})); return this; }
  async nextRound() { this.round++; this.turn = 0; await comoGM(() => this._onStartRound({})); await comoGM(() => this._onStartTurn(this.combatant, {})); return this; }
  async _onStartRound() {} async _onStartTurn() {} async _onEndTurn() {}
}
export { Combatant };
director.query = async (k, d) => { let r; await comoGM(async () => { r = await CONFIG.queries[k](structuredClone(d)); }); return r; };
Object.assign(globalThis, {
  document: window.document, HTMLElement: window.HTMLElement, FormData: window.FormData, Event: window.Event, Item, Actor, ChatMessage, Roll, Combat, Hooks: { on() {}, once() {} },
  fromUuidSync: u => registro.get(u) ?? null, fromUuid: async u => registro.get(u) ?? null,
  canvas: { tokens: { controlled: [], placeables: [] }, grid: { measurePath: ([a, b]) => ({ distance: Math.hypot(a.x - b.x, a.y - b.y) }) } }, ui: { notifications: { warn: nota, info: nota, error: nota } },
  CONFIG: { Actor: { dataModels: {} }, Item: { dataModels: {} }, Combat: {}, ChatMessage: { modes: { public: {}, gm: {}, blind: {}, self: {} } }, queries: {}, Dice: { randomUniform: Math.random, rollModes: { publicroll: "Pública", gmroll: "Privada para el DJ", blindroll: "Oculta para el DJ", selfroll: "Solo para mí" } }, sounds: {} },
  game: { user: director, combat: null, combats: new Coleccion(), actors: new Coleccion(), items: new Coleccion(), messages: new Coleccion(), packs: new Coleccion(), i18n: { lang: "es", localize: loc, has: k => typeof get(textos.es, k) === "string", format: (k, d) => loc(k).replace(/{(\w+)}/g, (_, x) => { if (d[x] === undefined) throw new Error(`falta {${x}} en ${k}`); return d[x]; }) }, users: Object.assign([director, jugador], { activeGM: director }), settings: { get: (a, k) => { if (k === "rollMode") return "publicroll"; if (k === "messageMode") return "public"; if (!ajustes.has(k)) throw new Error(`ajuste sin registrar: ${k}`); return clon(ajustes.get(k)); }, set: async (a, k, v) => ajustes.set(k, v) } },
  foundry: {
    abstract: { TypeDataModel }, documents: {}, data: { fields: { NumberField: Numero, StringField: Texto, BooleanField: Campo, HTMLField: Texto, SchemaField: Esquema, ArrayField: Lista, ObjectField: Objeto } },
    utils: { getProperty: get, setProperty: set, debounce: f => f, deepClone: clon, mergeObject: mezclar, expandObject: expandir, escapeHTML: s => s.replace(/[&<>"]/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c])) },
    applications: {
      api: { DialogV2: { wait: async o => { sim.dialogos.push(o); if (/undefined|NaN|\[object/.test(o.content)) throw new Error(`diálogo roto: ${o.content.match(/.{60}(undefined|NaN|\[object).{20}/s)?.[0]}`); const el = document.createElement("div"); el.innerHTML = `<form>${o.content}</form>`; el.form = el.querySelector("form"); o.render?.({}, { element: el }); o.el = el.innerHTML; const r = sim.respuestas.shift(); if (r === null) return null; const b = o.buttons[0]; return { ...b.callback({}, el), ...(typeof r === "function" ? r(o, el) : r ?? {}) }; }, confirm: async () => true }, ApplicationV2: Hoja, HandlebarsApplicationMixin: B => B },
      sheets: { ActorSheetV2: Hoja, ItemSheetV2: Hoja }, ux: { FormDataExtended, TextEditor: { implementation: { enrichHTML: async v => v } } }, apps: {}, handlebars: { renderTemplate: async (r, d) => pintar(r.replace(/^systems\/thetroubleshooters\//, ""), d) }
    }
  }
});

const H = Handlebars.create();
H.registerHelper({ localize: (k, o) => (Object.keys(o?.hash ?? {}).length ? game.i18n.format(k, o.hash) : loc(k)), lt: (a, b) => a < b, eq: (a, b) => a === b, ifThen: (c, a, b) => (c ? a : b), gt: (a, b) => a > b, and: (...a) => a.slice(0, -1).every(Boolean), or: (...a) => a.slice(0, -1).some(Boolean), checked: v => (v ? "checked" : ""), numberFormat: (v, o) => (o.hash.sign && v >= 0 ? `+${v}` : `${v}`), selectOptions: (o, { hash }) => new H.SafeString(Object.entries(o).map(([k, v]) => `<option value="${k}" ${[].concat(hash.selected ?? []).map(String).includes(String(k)) ? "selected" : ""}>${v}</option>`).join("")) });
for (const p of ["p-botones"]) H.registerPartial(`systems/thetroubleshooters/templates/${p}.hbs`, fs.readFileSync(`${raiz}templates/${p}.hbs`, "utf8"));
const cache = new Map();
export function pintar(ruta, datos) { if (!cache.has(ruta)) cache.set(ruta, H.compile(fs.readFileSync(raiz + ruta, "utf8"))); return cache.get(ruta)(datos, { allowProtoPropertiesByDefault: true, allowProtoMethodsByDefault: true }); }

export async function cargar() {
  const { ACTORS, ITEMS } = await import("../module/modelos.mjs"), { TTSActor, TTSItem } = await import("../module/actor.mjs");
  CONFIG.Actor.documentClass = TTSActor; CONFIG.Item.documentClass = TTSItem; globalThis.Actor.implementation = TTSActor; Object.assign(CONFIG.Actor.dataModels, ACTORS); Object.assign(CONFIG.Item.dataModels, ITEMS);
  const m = {}; for (const f of ["config", "reglas", "utiles", "tirada", "pelea", "combate", "escena", "avance", "packs", "creacion", "panel", "hojas", "actor", "chat"]) Object.assign(m, await import(`../module/${f}.mjs`));
  m.HACER = (await import("../module/chat.mjs")).HACER; CONFIG.queries[m.QUERY] = m.alPreguntar;
  const { PACKS, documentos } = await import("../tools/contenido.mjs"); sim.packs = {};
  for (const p of PACKS) {
    const docs = documentos(p).filter(d => !d._key.startsWith("!folders")); sim.packs[p.name] = docs;
    game.packs.set(`thetroubleshooters.${p.name}`, { metadata: { packageName: "thetroubleshooters", type: p.type, name: p.name }, render() {}, getDocuments: async () => docs.map(d => ({ ...d, uuid: `Compendium.${d._id}`, get resumen() { return (d.system?.description ?? "").replace(/<[^>]+>/g, " ").replace(/\s+/g, " ").trim(); }, getFlag: (a, k) => d.flags?.[a]?.[k], toObject: () => clon(d), draw: async () => { const n = sim.dados.shift() ?? 1 + Math.floor(Math.random() * d.results.length); return { results: [d.results[n - 1]] }; } })) });
  }
  return m;
}
/** Crea un actor a partir de un compendio. */
export function recluta(pack, nombre, dueno = null, extra = {}) { const d = clon(sim.packs[pack].find(x => x.name === nombre)); if (!d) throw new Error(nombre); delete d._id; for (const i of d.items ?? []) delete i._id; const a = new CONFIG.Actor.documentClass(mezclar(d, extra)); a.dueno = dueno; return a; }
/** Pone una ficha en la escena. */
export function ficha(a, x = 0, y = 0) { const t = { id: `t${a.id}`, name: a.name, actor: a, center: { x, y } }; t.document = { uuid: `Token.${a.id}`, actor: a, object: t, hidden: false }; registro.set(t.document.uuid, t.document); a.ficha = t; canvas.tokens.placeables.push(t); return t; }
export function ver(B, m) { const li = document.createElement("li"); li.innerHTML = m._source.content; if (/undefined|NaN|\[object/.test(li.textContent)) throw new Error(`tarjeta rota: ${li.textContent.replace(/\s+/g, " ")}`); B.alPintar(m, li); return li; }
export const botones = (B, m) => [...ver(B, m).querySelectorAll("[data-do]")].filter(b => !b.disabled).map(b => b.dataset.do);
/** Pulsa un botón de una tarjeta como el usuario actual, por la misma vía que en el chat. */
export async function pulsar(B, m, accion, cual = 0) {
  const b = [...ver(B, m).querySelectorAll(`[data-do="${accion}"]`)][cual]; if (!b) throw new Error(`sin botón ${accion} para ${game.user.name}: ${botones(B, m)}`); const errores = sim.avisos.length;
  b.dispatchEvent(new window.Event("click", { bubbles: true, cancelable: true })); for (let i = 0; i < 200 && b.disabled; i++) await new Promise(r => setTimeout(r, 2)); if (sim.fallo) { const f = sim.fallo; sim.fallo = null; throw f; } return sim.avisos.slice(errores);
}
export const ultimo = () => [...game.messages].at(-1);
const ce = console.error; console.error = (...a) => { sim.fallo = a.find(x => x instanceof Error) ?? null; if (!sim.fallo) ce(...a); };

Number.isNumeric ??= v => typeof v === "number" && Number.isFinite(v);
