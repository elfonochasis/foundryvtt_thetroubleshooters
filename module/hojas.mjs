/** Hojas: el Pasaporte del personaje, el expediente de una amenaza y la de cualquier objeto. */
import * as C from "./config.mjs";
import * as R from "./reglas.mjs";
import { tirar, tirarLibre } from "./tirada.mjs";
import { aliento, armas, atacar, gasta, ponEstado, recargar, textoArma } from "./pelea.mjs";
import { tiraIniciativa } from "./combate.mjs";
import { complica, menuHistoria } from "./escena.mjs";
import { cumple, inactividad, trasLaAventura } from "./avance.mjs";
import { crearPersonaje } from "./creacion.mjs";
import { abrirPack } from "./packs.mjs";
import { aviso, confirma, esc } from "./utiles.mjs";
import { unaVezCada } from "./uno-a-uno.mjs";
const { ID, RUTA, t, icono, SKILLS, SKILL_KEYS, SKILL_TYPES, ESTADOS, HOOKS, PH, nomSkill } = C, { HandlebarsApplicationMixin } = foundry.applications.api, { ActorSheetV2, ItemSheetV2 } = foundry.applications.sheets;
const enriquecer = (doc, v) => foundry.applications.ux.TextEditor.implementation.enrichHTML(v ?? "", { relativeTo: doc, secrets: doc.isOwner }), orden = l => l.sort((a, b) => a.sort - b.sort || a.name.localeCompare(b.name));
function imagen() { if (!this.isEditable) return; const FP = foundry.applications.apps.FilePicker.implementation, d = this.document, f = d.documentName === "Actor" && d.prototypeToken?.texture.src === d.img; return new FP({ type: "image", current: d.img, callback: img => d.update({ img, ...(f ? { "prototypeToken.texture.src": img } : {}) }) }).browse(); }
/** Las listas de los formularios llegan como {0: …}: se devuelven a listas. */
export const aListas = (d, b0) => { for (const [k, v] of Object.entries(d ?? {})) { const b = b0?.[k]; if (Array.isArray(b) && v && !Array.isArray(v) && typeof v === "object") d[k] = b.map((x, i) => (i in v ? (x && typeof x === "object" ? foundry.utils.mergeObject(foundry.utils.deepClone(x), aListas(v[i], x)) : v[i]) : x)); else if (v && typeof v === "object" && !Array.isArray(v)) aListas(v, b); } return d; };
/**
 * Ajusta al esquema lo que llega del formulario. Foundry descarta el envío entero si un solo valor no valida, y como la hoja
 * no se repinta, el valor malo sigue escrito y tampoco se guarda nada de lo que se cambie después. Lo que no se puede ajustar
 * (un número vacío, una opción que no existe) se queda como estaba guardado.
 */
function ajusta(v, campo, antes) {
  const F = foundry.data.fields;
  if (campo instanceof F.SchemaField) { if (!v || typeof v !== "object" || Array.isArray(v)) return antes; for (const k of Object.keys(v)) { const c = campo.fields[k], r = c ? ajusta(v[k], c, antes?.[k]) : undefined; if (r === undefined) delete v[k]; else v[k] = r; } return v; }
  if (campo instanceof F.ArrayField) return Array.isArray(v) ? v.map((x, i) => ajusta(x, campo.element, antes?.[i])).filter(x => x !== undefined) : antes;
  // El mismo campo dos veces en la hoja llega como lista: vale el que se acaba de cambiar.
  if (Array.isArray(v)) v = v.find(x => x !== antes && String(x) !== String(antes)) ?? v[0];
  if (campo instanceof F.NumberField) {
    if (v === null || v === "") return campo.nullable ? null : antes; let n = Number(v); if (!Number.isFinite(n)) return antes;
    if (campo.integer) n = Math.round(n); if (Number.isFinite(campo.min)) n = Math.max(n, campo.min); if (Number.isFinite(campo.max)) n = Math.min(n, campo.max); return n;
  }
  if (campo instanceof F.StringField) { if (typeof v !== "string") return antes; const c = typeof campo.choices === "function" ? campo.choices() : campo.choices; return c && !(Array.isArray(c) ? c.includes(v) : v in c) ? antes : v; }
  return v;
}
function delFormulario(ev, form, datos, previo) {
  const d = previo, fuente = this.document.toObject().system; if ("name" in d && !String(d.name ?? "").trim()) delete d.name;
  if (d.system) ajusta(aListas(d.system, fuente), this.document.system.schema, fuente); return d;
}
/** Una lista tal como está escrita ahora: al pulsar «añadir» o «quitar», lo recién tecleado puede no haberse guardado todavía. */
function listaViva(hoja, c) { const f = hoja.form; return (f && hoja.isEditable ? hoja._processFormData(null, f, new foundry.applications.ux.FormDataExtended(f)).system?.[c] : null) ?? hoja.document.system.toObject()[c]; }
const nivelDe = v => (v >= 75 ? "as" : v >= 65 ? "alta" : v >= 45 ? "media" : "baja");
const pips = (n, v) => Array.from({ length: Math.min(200, n) }, (_, i) => ({ n: i + 1, on: i < v }));
const ICONO_ESTADO = k => icono(`st-${k}`);
/** Quien solo mira puede moverse por la hoja y abrir los objetos: Foundry apaga todos los botones. */
const mira = el => el.querySelectorAll('[data-action="ir"],[data-action="abrir"]').forEach(b => { b.disabled = false; });

const COMUN = {
  imagen, modo() { this._edita = !this._edita; return this.render(); }, abrir(ev, el) { return this.item(el)?.sheet.render({ force: true }); },
  ir(ev, el) { this.element.querySelector(`[data-seccion="${el.dataset.k}"]`)?.scrollIntoView({ behavior: matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth", block: "start" }); },
  alterna(ev, el) { const i = this.item(el), k = el.dataset.k; return i.update({ [`system.${k}`]: !foundry.utils.getProperty(i.system, k) }); },
  cuenta(ev, el) { const i = this.item(el), k = el.dataset.k, v = foundry.utils.getProperty(i.system, k); return i.update({ [`system.${k}`]: Math.max(0, v + Number(el.dataset.n)) }); },
  vit(ev, el) { const n = Number(el.dataset.n), v = this.actor.system.vitality.value; return this.actor.update({ "system.vitality.value": n === v ? n - 1 : n }); },
  estado(ev, el) { return ponEstado(this.actor, el.dataset.k, el.dataset.n ? Number(el.dataset.n) > 0 : !this.actor.has(el.dataset.k)); },
  accion(ev, el) { const k = el.dataset.k; return this.actor.update({ [`system.turn.${k}`]: !this.actor.system.turn[k] }); },
  compendio(ev, el) { return abrirPack(el.dataset.pack); }
};
const UNA = unaVezCada({
  tirar(ev, el) { if (!this.actor.isOwner) return; const { k, v, l } = el.dataset; return l ? tirarLibre(this.actor, l, Number(v), { rapido: ev.shiftKey }) : tirar(this.actor, k, { rapido: ev.shiftKey }); },
  atacar(ev, el) { return atacar(this.actor, el.dataset.ref, { rapido: ev.shiftKey }); }, recargar(ev, el) { return recargar(this.actor, el.dataset.ref); }, aliento() { return aliento(this.actor); },
  async iniciativa() { const a = this.actor, c = game.combat?.combatants.find(x => x.actor === a); if (c) return game.combat.rollInitiative([c.id]); return tiraIniciativa(a, null); },
  async examinar() { await gasta(this.actor, "main"); return COMUN_UNA.iniciativa.call(this); },
  async borrar(ev, el) { const i = this.item(el); if (i && (ev.shiftKey || await confirma(t("Delete"), t("DeleteAsk", { n: esc(i.name) })))) return i.delete(); },
  async nuevo(ev, el) { const type = el.dataset.type, [i] = await this.actor.createEmbeddedDocuments("Item", [{ type, name: t("NewItem", { n: game.i18n.localize(`TYPES.Item.${type}`) }) }]); return i.sheet.render({ force: true }); },
  async alChat(ev, el) { const i = this.item(el); if (i) return aviso(this.actor, i.name, [i.system.description, i.type === "kit" ? esc(i.system.tags) : ""]); },
  historia() { return menuHistoria(this.actor); }, complica(ev, el) { return complica(this.actor, this.item(el), Number(el.dataset.i)); }, crear() { return crearPersonaje(this.actor); }, tras() { return trasLaAventura(this.actor); }, inactividad() { return inactividad(this.actor); }
});
const COMUN_UNA = { iniciativa: UNA.iniciativa };

class Base extends HandlebarsApplicationMixin(ActorSheetV2) {
  static DEFAULT_OPTIONS = { classes: [ID, "tts-hoja"], window: { resizable: true }, form: { submitOnChange: true, closeOnSubmit: false }, actions: { ...COMUN, ...UNA } };
  _edita = null; get actor() { return this.document; } get edicion() { return this.isEditable && !!this._edita; }
  item(el) { return this.actor.items.get(el.closest("[data-item-id]")?.dataset.itemId); }
  _processFormData(ev, form, datos) { return delFormulario.call(this, ev, form, datos, super._processFormData(ev, form, datos)); }
  async _onRender(ctx, o) {
    await super._onRender(ctx, o); const el = this.element; mira(el); el.dataset.modo = this.edicion ? "edicion" : "juego";
    el.querySelectorAll("[data-item-id][draggable='true']").forEach(x => x.addEventListener("dragstart", ev => { const i = this.item(x); if (i) ev.dataTransfer.setData("text/plain", JSON.stringify(i.toDragData())); }));
    el.querySelectorAll("[data-arma]").forEach(x => { x.draggable = true; x.addEventListener("dragstart", ev => ev.dataTransfer.setData("text/plain", JSON.stringify({ type: "ttsWeapon", name: x.dataset.arma }))); });
    el.querySelectorAll("[data-tira-k]").forEach(x => { x.draggable = true; x.addEventListener("dragstart", ev => ev.dataTransfer.setData("text/plain", JSON.stringify({ type: "ttsSkill", k: x.dataset.tiraK, name: nomSkill(x.dataset.tiraK) }))); });
    // Clic derecho resta en los contadores; Intro y Espacio pulsan lo que no es un botón.
    el.querySelectorAll("[data-resta]").forEach(b => b.addEventListener("contextmenu", ev => { ev.preventDefault(); const [k, min] = b.dataset.resta.split("|"), v = foundry.utils.getProperty(this.actor, k); this.actor.update({ [k]: Math.max(Number(min ?? 0), v - 1) }); }));
    // Escribir -2 o +3 en un contador suma o resta.
    el.querySelectorAll("input[data-delta]").forEach(i => i.addEventListener("change", ev => { const m = i.value.trim().match(/^([+-])\s*(\d+)$/); if (!m) return; ev.stopPropagation(); const k = i.name, v = foundry.utils.getProperty(this.actor, k) + (m[1] === "+" ? 1 : -1) * Number(m[2]); this.actor.update({ [k]: Math.max(Number(i.min || 0), Math.min(Number(i.max || 999), v)) }); }));
  }
  estados() { const a = this.actor; return Object.keys(ESTADOS).filter(k => k !== "dead" || a.has("dead")).map(k => ({ k, l: t(`State.${k}`), tip: t(`StateTip.${k}`), i: ICONO_ESTADO(k), on: a.has(k), acum: !!ESTADOS[k].n, n: a.system.stacks[k] ?? 0 })); }
  turno() { const a = this.actor; return a.inCombat ? ["move", "free", "main", "extra"].map(k => ({ k, l: t(`Turn.${k}`), on: a.system.turn[k] })) : null; }
  armas() { return armas(this.actor).map(w => ({ ...w, etq: textoArma(w), recargable: w.empty && !w.jammed, onom: w.ranged ? t("OnomGun") : t("OnomPunch") })); }
}

/* ------------------------------------------------ El Pasaporte ------------------------------------------------ */
const BIO = ["occupation", "nationality", "birthplace", "birthdate", "residence", "height", "weight", "eyes", "hair", "title"];
export class HojaPersonaje extends Base {
  static DEFAULT_OPTIONS = {
    classes: ["tts-pasaporte"], position: { width: 880, height: 920 },
    actions: {
      ph(ev, el) { const n = Number(el.dataset.n), v = this.actor.system.story.value; return this.actor.update({ "system.story.value": n === v ? n - 1 : n }); },
      marca(ev, el) { const k = el.dataset.k; return this.actor.update({ [`system.skills.${k}.mark`]: !this.actor.system.skills[k].mark }); },
      fijada(ev, el) { const l = [...(this.actor.getFlag(ID, "fijadas") ?? [])], k = el.dataset.k, i = l.indexOf(k); i >= 0 ? l.splice(i, 1) : l.push(k); return this.actor.setFlag(ID, "fijadas", l); },
      gancho(ev, el) { const l = [...this.actor.system.hooks], k = el.dataset.k, i = l.indexOf(k); i >= 0 ? l.splice(i, 1) : l.push(k); return this.actor.update({ "system.hooks": l }); },
      lengua(ev, el) { const l = listaViva(this, "languages"), q = el.dataset.q, i = Number(el.dataset.i); if (q === "mas") l.push({ name: "", marks: 0, known: false }); else if (q === "menos") l.splice(i, 1); else if (q === "sabe") l[i].known = !l[i].known; else if (q === "marca") { l[i].marks = Number(el.dataset.n) === l[i].marks ? l[i].marks - 1 : Number(el.dataset.n); if (l[i].marks >= this.actor.system.langMax) l[i].known = true; } return this.actor.update({ "system.languages": l }); },
      tratada() { return this.actor.update({ "system.woundTreated": !this.actor.system.woundTreated }); },
      vitFormula() { const f = this.actor.system.vitality.formula; return this.actor.update({ "system.vitality.max": f, "system.vitality.value": Math.min(this.actor.system.vitality.value, f) }); },
      async cubierta() { const a = this.actor, on = !a.has("cover"); if (on) await gasta(a, "main"); return ponEstado(a, "cover", on); }
    }
  };
  static PARTS = { hoja: { template: `${RUTA}/templates/pasaporte.hbs`, scrollable: [""] } };
  async _prepareContext(o) {
    const ctx = await super._prepareContext(o), a = this.actor, s = a.system, fij = a.getFlag(ID, "fijadas") ?? [], de = tp => orden(a.items.filter(i => i.type === tp));
    const kits = de("kit"), activos = kits.filter(i => i.system.active), kit = i => ({ id: i.id, name: i.name, img: i.img, s: i.system, etq: i.system.tags, bono: i.system.bonus ? R.limita(i.system.bonus) : 0, armas: i.system.weapons.length, cat: i.system.category });
    return Object.assign(ctx, {
      actor: a, s, fuente: a._source.system, edicion: this.edicion, editable: this.isEditable, gm: game.user.isGM, nueva: !s.created, num: a.id.slice(0, 8).toUpperCase(),
      bio: BIO.map(k => ({ k, l: t(`Bio.${k}`), v: s.bio[k] })).filter(x => this.edicion || x.v), largo: a.name.length > 22 ? "largo" : a.name.length > 13 ? "medio" : "",
      vit: { ...s.vitality, pips: pips(Math.max(s.vitality.now, s.vitality.value), s.vitality.value), distinta: s.vitality.formula !== s.vitality.max, agotado: s.vitality.now < s.vitality.max },
      ph: { v: s.story.value, max: PH.max, fichas: pips(PH.max, s.story.value), bonus: s.story.bonus }, estados: this.estados(), turno: this.turno(), herido: a.has("wounded"),
      fijadas: fij.filter(k => k in SKILLS).map(k => ({ k, l: nomSkill(k), v: s.skills[k].value })),
      tipos: SKILL_TYPES.map(tp => ({ k: tp, l: t(`SkillType.${tp}`), skills: SKILL_KEYS.filter(k => SKILLS[k] === tp).map(k => ({ k, l: nomSkill(k), tip: t(`SkillHint.${k}`), v: s.skills[k].value, mark: s.skills[k].mark, nivel: nivelDe(s.skills[k].value), fijada: fij.includes(k) })).sort((x, y) => x.l.localeCompare(y.l)) })),
      armas: this.armas(), proteccion: s.protection,
      talentos: await Promise.all(de("talent").map(async i => ({ id: i.id, name: i.name, img: i.img, s: i.system, html: await enriquecer(i, i.system.description), pips: i.system.learned ? null : pips(i.system.cost, i.system.marks), cumple: cumple(a, i) }))),
      complicaciones: de("complication").map(i => ({ id: i.id, name: i.name, s: i.system, resumen: i.resumen, opciones: i.system.options.map((o2, n) => ({ ...o2, i: n })) })),
      huecos: Array.from({ length: Math.min(200, Math.max(5, activos.length)) }, (_, i) => (activos[i] ? kit(activos[i]) : { vacio: true, n: i + 1 })), sobran: activos.length > 5, guardados: kits.filter(i => !i.system.active).map(kit),
      lenguas: s.languages.map((l, i) => ({ ...l, i, pips: l.known ? null : pips(s.langMax, l.marks) })), hooks: HOOKS.map(k => ({ k, l: t(`Hook.${k}`), tip: t(`HookText.${k}`), on: s.hooks.includes(k) })).filter(h => this.edicion || h.on),
      marcas: SKILL_KEYS.filter(k => s.skills[k].mark).length, notas: await enriquecer(a, s.notes), historia: await enriquecer(a, s.biography),
      secciones: [["accion", "fa-bolt"], ["habilidades", "fa-list-check"], ["talentos", "fa-star"], ["equipo", "fa-suitcase"], ["datos", "fa-passport"]].map(([k, i]) => ({ k, i, l: t(`Section.${k}`) }))
    });
  }
  /** Al soltar un kit sobre un hueco se queda activo; una plantilla abre la creación guiada. */
  async _onDropItem(ev, item) { if (item?.type === "template") { if (!this.isEditable) return; const w = crearPersonaje(this.actor); return w; } return super._onDropItem(ev, item); }
}

/* ------------------------------------------------ El expediente de una amenaza ------------------------------------------------ */
export class HojaAmenaza extends Base {
  static DEFAULT_OPTIONS = {
    classes: ["tts-expediente"], position: { width: 620, height: 760 },
    actions: {
      lista(ev, el) { const l = listaViva(this, "skills"); if (el.dataset.q === "mas") l.push({ name: "", value: 45 }); else l.splice(Number(el.dataset.i), 1); return this.actor.update({ "system.skills": l }); },
      vuelta(ev, el) { const f = this.actor.system.flips; return this.actor.update({ "system.flips.value": Math.max(0, Math.min(f.max, f.value + Number(el.dataset.n))) }); }
    }
  };
  static PARTS = { hoja: { template: `${RUTA}/templates/expediente.hbs`, scrollable: [""] } };
  async _prepareContext(o) {
    const ctx = await super._prepareContext(o), a = this.actor, s = a.system;
    return Object.assign(ctx, {
      actor: a, s, fuente: a._source.system, edicion: this.edicion, editable: this.isEditable, gm: game.user.isGM, nivel: s.tier ? t(`Tier.${s.tier}`) : "", niveles: Object.fromEntries(C.NIVELES.map(k => [k, k ? t(`Tier.${k}`) : "—"])), miedos: { "": "—", frightened: t("Fear.frightened"), terrified: t("Fear.terrified") },
      vit: { ...s.vitality, pips: pips(Math.max(s.vitality.max, s.vitality.value), s.vitality.value) }, estados: this.estados(), turno: this.turno(), armas: this.armas(), ini: s.rollsInit ? t("InitiativeRolls") : s.initiative,
      puede: [s.canWound ? t("State.wounded") : "", s.canMortal ? t("State.mortal") : ""].filter(Boolean).join(", "), descripcion: await enriquecer(a, s.description), notas: await enriquecer(a, s.notes)
    });
  }
}

/* ------------------------------------------------ Objetos ------------------------------------------------ */
export class HojaObjeto extends HandlebarsApplicationMixin(ItemSheetV2) {
  static DEFAULT_OPTIONS = {
    classes: [ID, "tts-hoja", "tts-objeto"], position: { width: 540, height: 640 }, window: { resizable: true }, form: { submitOnChange: true, closeOnSubmit: false },
    actions: {
      imagen,
      lista(ev, el) { const c = el.dataset.c, l = listaViva(this, c); if (el.dataset.q === "mas") l.push({ options: { ph: 3, text: "" }, weapons: { name: "", skill: "ranged", value: 0, damage: 5, uses: 1, tags: [], reload: "", short: 0, incendiary: "", charge: "", note: "", empty: false, jammed: false }, reqSkills: { skill: "agility", value: 65 } }[c]); else l.splice(Number(el.dataset.i), 1); return this.item.update({ [`system.${c}`]: l }); }
    }
  };
  static PARTS = { hoja: { template: `${RUTA}/templates/objeto.hbs`, scrollable: [""] } };
  _processFormData(ev, form, datos) { return delFormulario.call(this, ev, form, datos, super._processFormData(ev, form, datos)); }
  async _prepareContext(o) {
    const ctx = await super._prepareContext(o), i = this.item, s = i.system, hab = Object.fromEntries(SKILL_KEYS.map(k => [k, nomSkill(k)]).sort((a, b) => a[1].localeCompare(b[1])));
    return Object.assign(ctx, {
      item: i, s, fuente: i._source.system, tipo: i.type, es: { [i.type]: true }, editable: this.isEditable, tipoTxt: game.i18n.localize(`TYPES.Item.${i.type}`), descripcion: await enriquecer(i, s.description),
      hab, habMas: { ...hab, attack: t("FlipAttack"), defense: t("FlipDefense"), any: t("FlipAny") }, etiquetas: Object.fromEntries(C.TAGS.map(k => [k, t(`Tag.${k}`)])), cats: Object.fromEntries(C.CATS.map(k => [k, t(`Cat.${k}`)])), armasHab: { melee: nomSkill("melee"), ranged: nomSkill("ranged") },
      skillsTpl: i.type === "template" ? Object.entries(s.skills).sort((a, b) => b[1] - a[1]).map(([k, v]) => `${nomSkill(k)} ${v}`).join(", ") : "", deActor: !!i.actor, npc: i.actor?.type === "npc"
    });
  }
}
