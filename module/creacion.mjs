/** Creación guiada de personajes (páginas 32 a 39): los diez pasos en una sola página que lleva las cuentas. */
import { HOOKS, ID, MAX_INICIAL, MIN, nomSkill, PH, REPARTO, RUTA, SKILL_KEYS, SKILLS, t } from "./config.mjs";
import * as R from "./reglas.mjs";
import { esc, jugadores } from "./utiles.mjs";
import { kits as todosKits, tiraTabla, todos } from "./packs.mjs";
const { HandlebarsApplicationMixin, ApplicationV2 } = foundry.applications.api;
const TOTAL = REPARTO.reduce((a, b) => a + b, 0) + MIN * (SKILL_KEYS.length - REPARTO.length);
const abiertas = new Map();

export class Creacion extends HandlebarsApplicationMixin(ApplicationV2) {
  static DEFAULT_OPTIONS = {
    classes: [ID, "tts-creacion"], tag: "form", window: { title: "TTS.Create.Title", resizable: true, icon: "fa-solid fa-passport" }, position: { width: 780, height: 860 },
    form: { submitOnChange: false, closeOnSubmit: false },
    actions: {
      plantilla(ev, el) { this.ponPlantilla(el.dataset.k); return this.render(); },
      async ideas() { const l = []; for (let i = 0; i < 3; i++) { const x = await tiraTabla("diseno", { chat: false }); if (x) l.push(x); } this.leeForm(); this.e.look = [this.e.look, ...l].filter(Boolean).join(", "); return this.render(); },
      async lugar() { const x = await tiraTabla("localizaciones", { chat: false }); this.leeForm(); if (x) this.e.met = [this.e.met, x].filter(Boolean).join(" · "); return this.render(); },
      async rasgo() { const x = await tiraTabla("rasgos", { chat: false }); this.leeForm(); if (x) this.e.personality = [this.e.personality, x].filter(Boolean).join(", "); return this.render(); },
      recalcula() { this.leeForm(); this.e.vit = R.vitalidad(this.e.skills.agility, Math.max(this.e.skills.melee, this.e.skills.ranged)); return this.render(); },
      terminar() { return this.terminar(); }
    }
  };
  static PARTS = { hoja: { template: `${RUTA}/templates/creacion.hbs`, scrollable: [""] } };
  constructor(actor, o = {}) { super(o); this.actor = actor; this.e = { tpl: "", skills: Object.fromEntries(SKILL_KEYS.map(k => [k, MIN])), tal: [], com: [], kits: ["", "", "", "", ""], firma: 0, firmaNota: "", hooks: [], vit: 4, lenguas: ["", "", "", "", ""], materna: "", look: "", met: "", personality: "", libre: false, name: actor.name, bio: { ...actor.system.bio } }; }
  get title() { return t("Create.TitleOf", { n: this.actor.name }); }
  async _datos() { this.P ??= { tpl: await todos("plantillas"), tal: (await todos("talentos")).sort((a, b) => a.name.localeCompare(b.name)), com: (await todos("complicaciones")).sort((a, b) => a.name.localeCompare(b.name)), kit: (await todosKits()).sort((a, b) => a.name.localeCompare(b.name)) }; return this.P; }
  get tpl() { return this.P?.tpl.find(x => x.system.key === this.e.tpl) ?? null; }
  /** Al elegir plantilla se fijan habilidades, Vitalidad y kits, y se limpian las elecciones (página 32). */
  ponPlantilla(k) {
    const e = this.e; e.tpl = k; const p = this.tpl; e.skills = Object.fromEntries(SKILL_KEYS.map(x => [x, p?.system.skills[x] ?? MIN])); e.tal = []; e.com = []; e.hooks = [];
    e.vit = p?.system.vitality ?? 4; e.kits = [...(p?.system.kits.map(a => a[0]) ?? ["", "", ""]), "", ""]; e.firma = 0; if (p && !e.bio.occupation) e.bio.occupation = p.name;
  }
  /** Guarda en el estado lo que hay escrito, para no perderlo al volver a pintar. */
  leeForm() {
    const f = this.element, e = this.e, v = n => f.querySelector(`[name="${n}"]`)?.value ?? "", marc = n => [...f.querySelectorAll(`[name="${n}"]:checked`)].map(x => x.value);
    for (const k of SKILL_KEYS) { const i = f.querySelector(`[name="sk.${k}"]`); if (i) e.skills[k] = Math.max(MIN, Math.min(MAX_INICIAL, Math.trunc(Number(i.value)) || MIN)); }
    e.tal = marc("tal"); const otro = v("talOtro"); if (otro && !e.tal.includes(otro)) e.tal.push(otro); const otro2 = v("talOtro2"); if (otro2 && !e.tal.includes(otro2)) e.tal.push(otro2);
    e.com = marc("com"); const co = v("comOtra"); if (co && !e.com.includes(co)) e.com.push(co);
    e.kits = [0, 1, 2, 3, 4].map(i => v(`kit${i}`)); e.firma = Number(f.querySelector('[name="firma"]:checked')?.value ?? 0); e.firmaNota = v("firmaNota"); e.hooks = marc("hook");
    e.vit = Math.max(1, Math.min(20, Math.trunc(Number(v("vit"))) || 4)); e.lenguas = [0, 1, 2, 3, 4].map(i => v(`len${i}`)); e.materna = v("materna"); e.look = v("look"); e.met = v("met"); e.personality = v("personality"); e.name = v("name") || this.actor.name; e.libre = !!f.querySelector('[name="libre"]')?.checked;
    for (const k of Object.keys(e.bio)) { const i = f.querySelector(`[name="bio.${k}"]`); if (i) e.bio[k] = i.value; }
  }
  /** Idiomas adicionales: por la habilidad, y uno más por Políglota y por Doble nacionalidad (páginas 34, 67 y 72). */
  idiomas() { return R.idiomasExtra(this.e.skills.languages) + (this.e.tal.includes("poliglota") ? 1 : 0); }
  /** Lo que falta o sobra, para decirlo antes de terminar. */
  faltas() {
    const e = this.e, P = this.P, f = [], suma = Object.values(e.skills).reduce((a, b) => a + b, 0), nivel2 = e.tal.map(k => P.tal.find(x => x.system.key === k)).filter(x => x && x.system.level >= 2);
    if (suma !== TOTAL) f.push(t("Create.FixSkills", { n: suma - TOTAL > 0 ? `+${suma - TOTAL}` : suma - TOTAL })); if (Object.values(e.skills).some(v => v > MAX_INICIAL)) f.push(t("Create.FixMax", { n: MAX_INICIAL }));
    const extra = e.com.length >= 2 ? 3 : 2; if (e.tal.length < 2 || e.tal.length > extra) f.push(t(e.tal.length > 2 ? "Create.FixTalents3" : "Create.FixTalents", { n: e.tal.length })); if (e.com.length < 1 || e.com.length > 2) f.push(t("Create.FixComplication"));
    for (const x of nivel2) if (!x.system.reqTalents.every(k => e.tal.includes(k))) f.push(t("Create.FixLevel2", { n: x.name, r: x.system.requires }));
    if (e.kits.filter(Boolean).length > 5) f.push(t("Create.FixKits")); if (e.hooks.length < 1 || e.hooks.length > 2) f.push(t("Create.FixHooks"));
    return f;
  }
  async _prepareContext() {
    const P = await this._datos(), e = this.e, p = this.tpl, suma = Object.values(e.skills).reduce((a, b) => a + b, 0), ajenos = new Map(); for (const a of jugadores()) if (a !== this.actor) for (const h of a.system.hooks) ajenos.set(h, a.name);
    const nom = (l, k) => l.find(x => x.system.key === k)?.name ?? k, formula = R.vitalidad(e.skills.agility, Math.max(e.skills.melee, e.skills.ranged)), nLen = this.idiomas();
    const talTpl = p ? p.system.talents : [], comTpl = p ? p.system.complications : [], tal = i => ({ k: i.system.key, name: i.name, nivel: i.system.level, req: i.system.requires, resumen: i.resumen, on: e.tal.includes(i.system.key) });
    return {
      e, gm: game.user.isGM, plantillas: [{ k: "", name: t("Create.NoTemplate"), resumen: t("Create.NoTemplateText"), on: !e.tpl }, ...P.tpl.map(x => ({ k: x.system.key, name: x.name, resumen: x.resumen, on: x.system.key === e.tpl, page: x.system.page }))],
      tipos: ["background", "social", "investigation", "action", "combat"].map(tp => ({ l: t(`SkillType.${tp}`), skills: SKILL_KEYS.filter(k => SKILLS[k] === tp).map(k => ({ k, l: nomSkill(k), v: e.skills[k], alta: e.skills[k] >= 65, media: e.skills[k] >= 45 })).sort((a, b) => a.l.localeCompare(b.l)) })),
      suma, total: TOTAL, resto: TOTAL - suma, cuadra: suma === TOTAL,
      talentos: talTpl.map(k => P.tal.find(x => x.system.key === k)).filter(Boolean).map(tal), talOtros: P.tal.filter(x => !talTpl.includes(x.system.key)).map(tal), talOtro: e.tal.filter(k => !talTpl.includes(k))[0] ?? "", talOtro2: e.tal.filter(k => !talTpl.includes(k))[1] ?? "", tercero: e.com.length >= 2,
      complicaciones: comTpl.map(k => P.com.find(x => x.system.key === k)).filter(Boolean).map(i => ({ k: i.system.key, name: i.name, resumen: i.resumen, on: e.com.includes(i.system.key) })), comOtras: P.com.filter(x => !comTpl.includes(x.system.key)).map(i => ({ k: i.system.key, name: i.name })), comOtra: e.com.filter(k => !comTpl.includes(k))[0] ?? "",
      vit: e.vit, formula, vitTpl: p?.system.vitality ?? null, vitDistinta: p && p.system.vitality !== formula,
      nLen, lenguas: Array.from({ length: nLen + (e.tal.includes("doble-nacionalidad") ? 1 : 0) }, (_, i) => ({ i, v: e.lenguas[i] ?? "", doble: i >= nLen })),
      kits: [0, 1, 2, 3, 4].map(i => ({ i, v: e.kits[i], firma: e.firma === i, deTpl: i < 3 && !!p, opciones: (i < 3 && p && p.system.kits[i] && !e.libre ? P.kit.filter(x => p.system.kits[i].includes(x.system.key)) : P.kit).map(x => ({ k: x.system.key, name: `${x.name} (${x.system.cost})`, sel: x.system.key === e.kits[i] })), faltan: i < 3 && p ? p.system.kits[i].filter(k => !P.kit.some(x => x.system.key === k)).map(k => k.replaceAll("-", " ")).join(", ") : "" })),
      hooks: HOOKS.map(k => ({ k, l: t(`Hook.${k}`), tip: t(`HookText.${k}`), on: e.hooks.includes(k), sugerido: p?.system.hooks.includes(k), de: ajenos.get(k) ?? "" })),
      faltas: this.P ? this.faltas() : [], bio: e.bio, resumen: { tal: e.tal.map(k => nom(P.tal, k)).join(", "), com: e.com.map(k => nom(P.com, k)).join(", ") }
    };
  }
  async _onRender(ctx, o) {
    await super._onRender(ctx, o); const el = this.element;
    // Cambiar cualquier cosa recalcula las cuentas sin perder lo escrito ni el sitio.
    el.querySelectorAll("input,select,textarea").forEach(i => i.addEventListener("change", () => { this.leeForm(); this.render(); }));
  }
  async terminar() {
    this.leeForm(); const e = this.e, P = await this._datos(), f = this.faltas(); if (f.length && !game.user.isGM) return void ui.notifications.warn(f[0]); if (this._creando) return; this._creando = true;
    try {
      const a = this.actor, copia = (l, k, extra = {}) => { const d = l.find(x => x.system.key === k)?.toObject(); if (!d) return null; delete d._id; delete d.folder; Object.assign(d.system, extra); return d; };
      const lenguas = [{ name: t("Lang.french"), marks: 0, known: true }, { name: t("Lang.english"), marks: 0, known: true }, ...[e.materna, ...e.lenguas].filter(Boolean).map(name => ({ name, marks: 0, known: true }))].filter((x, i, l) => l.findIndex(y => y.name.toLowerCase() === x.name.toLowerCase()) === i);
      const items = [...e.tal.map(k => copia(P.tal, k, { learned: true, marks: 0 })), ...e.com.map(k => copia(P.com, k)), ...e.kits.map((k, i) => (k ? copia(P.kit, k, { active: true, signature: i === e.firma, signatureNote: i === e.firma ? e.firmaNota : "" }) : null))].filter(Boolean);
      await a.deleteEmbeddedDocuments("Item", a.items.filter(i => ["talent", "complication", "kit"].includes(i.type)).map(i => i.id));
      await a.update({ name: e.name, "system.template": e.tpl, "system.created": true, "system.skills": Object.fromEntries(SKILL_KEYS.map(k => [k, { value: e.skills[k], mark: false }])), "system.vitality": { value: e.vit, max: e.vit }, "system.story": { value: PH.inicio, bonus: 0 }, "system.languages": lenguas, "system.hooks": e.hooks.slice(0, 2), "system.bio": { ...e.bio, look: e.look, met: e.met, personality: e.personality } });
      await a.createEmbeddedDocuments("Item", items); ui.notifications.info(t("Create.Done", { n: a.name })); return this.close();
    } finally { this._creando = false; }
  }
  async close(o) { abiertas.delete(this.actor.id); return super.close(o); }
}
/** Una sola ventana de creación por personaje. */
export function crearPersonaje(a) { if (!a?.isOwner || !a.esPJ) return; let w = abiertas.get(a.id); if (!w) { w = new Creacion(a); abiertas.set(a.id, w); } return w.render({ force: true }); }
