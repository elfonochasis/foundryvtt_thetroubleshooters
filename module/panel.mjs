/** La mesa del Director: el grupo de un vistazo, la hoja de pistas (página 186) y las herramientas de la sesión. */
import { HOOKS, ID, lee, nomSkill, PH, RUTA, SKILL_KEYS, SKILL_TYPES, SKILLS, t } from "./config.mjs";
import { confirma, delegar, deUuid, entero, esc, GM, jugadores, pregunta, casilla } from "./utiles.mjs";
import { desafio, duelo, pedir } from "./escena.mjs";
import { enEscena, peligro } from "./pelea.mjs";
import { repartir } from "./avance.mjs";
import { abrirPack, tiraTabla, todos } from "./packs.mjs";
const { HandlebarsApplicationMixin, ApplicationV2 } = foundry.applications.api;

/** Un solo cambio a la vez sobre la hoja de pistas: se lee dentro de la cola. */
GM.pista = async ({ fila, col, v }) => { const h = foundry.utils.deepClone(lee("clues") ?? {}); const k = `${String(fila).slice(0, 40)}|${String(col).slice(0, 40)}`; if (v) h[k] = String(v).slice(0, 300); else delete h[k]; await game.settings.set(ID, "clues", h); };
GM.limpiaPistas = async () => game.settings.set(ID, "clues", {});
GM.ph = async ({ a, n }) => deUuid(a)?.historia?.(entero(n, -PH.max, PH.max));

let panel = null;
export class Mesa extends HandlebarsApplicationMixin(ApplicationV2) {
  static DEFAULT_OPTIONS = {
    id: `${ID}-mesa`, classes: [ID, "tts-mesa"], window: { title: "TTS.Panel.Title", resizable: true, icon: "fa-solid fa-clapperboard" }, position: { width: 900, height: 720 },
    actions: {
      vista(ev, el) { this.pestana = el.dataset.k; return this.render(); }, hoja(ev, el) { return deUuid(el.dataset.uuid)?.sheet.render({ force: true }); }, ph(ev, el) { return delegar("ph", { a: el.dataset.uuid, n: Number(el.dataset.n) }); },
      async sesion() { const r = await pregunta({ titulo: t("NewSession"), contenido: `<p>${t("NewSessionAsk")}</p>${casilla("conserva", t("NewSessionKeep"), false)}` }); if (r) return delegar("sesion", { conserva: r.conserva }); },
      gratuitas() { return repartir(); }, pedir() { return pedir(); }, desafio() { return desafio(); }, duelo() { return duelo(); }, peligro() { return peligro(); },
      async finPelea() { if (await confirma(t("FightOver"), t("FightOverAsk"))) { await delegar("finPelea", { ids: enEscena() }); if (game.combat) await game.combat.delete(); } },
      escena() { return delegar("escenaNueva", { ids: enEscena() }); }, tabla(ev, el) { return tiraTabla(el.dataset.k); }, pack(ev, el) { return abrirPack(el.dataset.k); },
      async improvisa(ev, el) { const d = (await todos("amenazas")).find(x => x.name.slugify({ strict: true }) === el.dataset.k); if (!d) return void ui.notifications.warn(t("NotInPack")); const o = d.toObject(); delete o._id; delete o.folder; const a = await Actor.implementation.create(o); return a?.sheet.render({ force: true }); },
      async limpia() { if (await confirma(t("Panel.ClearClues"), t("Panel.ClearCluesAsk"))) return delegar("limpiaPistas", {}); }
    }
  };
  static PARTS = { hoja: { template: `${RUTA}/templates/panel.hbs`, scrollable: [""] } };
  pestana = "grupo";
  async _prepareContext() {
    const pjs = jugadores(), pistas = lee("clues") ?? {}, celda = (fila, a) => pistas[`${fila}|${a.id}`] ?? "", de = (a, tipo) => a.items.filter(i => i.type === tipo && (tipo !== "talent" || i.system.learned)).map(i => i.name).join(", ");
    const fila = (id, l, f) => ({ id, l, celdas: pjs.map(a => ({ col: a.id, auto: f(a), v: celda(id, a) })) });
    return {
      pestana: this.pestana, vacio: !pjs.length,
      pjs: pjs.map(a => ({ uuid: a.uuid, id: a.id, name: a.name, img: a.img, vit: a.system.vitality, ph: a.system.story.value, phMax: PH.max, huecos: a.system.slots, libres: a.system.free, marcas: SKILL_KEYS.filter(k => a.system.skills[k].mark).length, estados: [...a.statuses].map(e => game.i18n.has(`TTS.State.${e}`) ? t(`State.${e}`) : e).join(", "), ganchos: a.system.hooks.map(h => t(`Hook.${h}`)).join(", "), complicaciones: de(a, "complication"), talentos: de(a, "talent"), mejores: SKILL_KEYS.map(k => [k, a.system.skills[k].value]).sort((x, y) => y[1] - x[1]).slice(0, 5).map(([k, v]) => `${nomSkill(k)} ${v}`).join(", ") })),
      grupos: [...SKILL_TYPES.map(tp => ({ l: t(`SkillType.${tp}`), filas: SKILL_KEYS.filter(k => SKILLS[k] === tp).sort((a, b) => nomSkill(a).localeCompare(nomSkill(b))).map(k => fila(k, nomSkill(k), a => a.system.skills[k].value)) })), { l: t("Panel.Story"), filas: [fila("talentos", t("Talents"), a => de(a, "talent")), fila("ganchos", t("Hooks"), a => a.system.hooks.map(h => t(`Hook.${h}`)).join(", ")), fila("complicaciones", t("Complications"), a => de(a, "complication"))] }],
      genericos: ["esbirro-generico", "subalterno-generico", "teniente-generico", "jefe-generico", "especialista-subgenerico"].map(k => ({ k, l: t(`Panel.Gen.${k}`) })), ganchosTodos: HOOKS.map(h => ({ l: t(`Hook.${h}`), de: pjs.filter(a => a.system.hooks.includes(h)).map(a => a.name).join(", ") }))
    };
  }
  async _onRender(ctx, o) { await super._onRender(ctx, o); this.element.querySelectorAll("[data-pista]").forEach(i => i.addEventListener("change", () => delegar("pista", { fila: i.dataset.fila, col: i.dataset.col, v: i.value.trim() }))); }
  async close(o) { panel = null; return super.close(o); }
}
export function abrirPanel() { if (!game.user.isGM) return; panel ??= new Mesa(); return panel.render({ force: true }); }
export const refresca = foundry.utils.debounce(() => { if (panel?.rendered) panel.render(); }, 150);
export const HACER = {};
