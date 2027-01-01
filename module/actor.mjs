/** Documentos: personajes, personajes del Director y objetos. */
import { icono, ID, lee, PH, RUTA, t } from "./config.mjs";

export class TTSActor extends Actor {
  static getDefaultArtwork(d) { const pj = d.type !== "npc"; return { img: pj ? `${RUTA}/assets/arte/retrato.svg` : icono("tk-npc"), texture: { src: icono(pj ? "tk-character" : "tk-npc") } }; }
  async _preCreate(d, o, u) {
    if (await super._preCreate(d, o, u) === false) return false; const pj = this.type === "character";
    if (!d.prototypeToken) this.updateSource({ prototypeToken: { actorLink: pj, disposition: pj ? 1 : -1, sight: { enabled: pj }, displayName: 20, displayBars: pj ? 20 : 40, bar1: { attribute: "vitality" }, bar2: { attribute: null } } });
  }
  /** v14 pide los datos de tirada antes de calcular los derivados. */
  getRollData() { const k = this.system?.skills; return { ...super.getRollData(), ...(k && !Array.isArray(k) ? Object.fromEntries(Object.entries(k).map(([c, v]) => [c, v?.value ?? 0])) : {}) }; }
  get esPJ() { return this.type === "character"; }
  has(e) { return !!this.statuses?.has(e); }
  /** ¿Puede adquirir este estado en lugar de perder Vitalidad? (página 95) */
  puede(estado) { if (this.has(estado)) return false; if (this.esPJ) return true; return estado === "wounded" ? this.system.canWound : this.system.canMortal; }
  /** Valor de una habilidad: la del personaje o, en un personaje del Director, la suya, la de Especialista o la Básica. */
  valor(k) {
    const s = this.system; if (this.esPJ) return s.skills[k]?.value ?? 0;
    if (k === "basic") return s.basic; if (k === "specialist") return s.specialist || s.basic; if (k === "defense") return s.defense;
    const nombre = game.i18n.has(`TTS.Skill.${k}`) ? t(`Skill.${k}`) : k, h = s.skills.find(x => x.name.toLowerCase() === String(nombre).toLowerCase()); return h?.value ?? s.basic;
  }
  /** Gana o gasta Puntos de Historia dentro del límite (página 104). Devuelve lo que cambió de verdad. */
  async historia(n) { if (!this.esPJ || !n) return 0; const v = this.system.story.value, w = Math.max(0, Math.min(PH.max, v + n)); if (w !== v) await this.update({ "system.story.value": w }); return w - v; }
  /** La ficha del prototipo sigue al nombre del actor mientras nadie la haya rebautizado. */
  async _preUpdate(c, o, u) {
    if (await super._preUpdate(c, o, u) === false) return false;
    if (c.name && c.name !== this.name && this.prototypeToken?.name === this.name && c.prototypeToken?.name === undefined) foundry.utils.setProperty(c, "prototypeToken.name", c.name);
  }
  async _onUpdate(c, o, u) {
    super._onUpdate(c, o, u); if (game.user !== game.users.activeGM || !lee("automate")) return;
    if (c.system?.vitality?.value !== undefined) for (const x of game.combat?.combatants.filter(q => q.actor === this) ?? []) { const fuera = this.system.vitality.value <= 0 || this.has("out") || this.has("dead"); if (x.defeated !== fuera) await x.update({ defeated: fuera }); }
  }
}
export class TTSItem extends Item {
  static getDefaultArtwork(d) { return { img: icono(`it-${d.type}`) }; }
  get resumen() { return String(this.system.description ?? "").replace(/<[^>]+>/g, " ").replace(/\s+/g, " ").trim(); }
  /** Un kit nuevo en un personaje solo queda activo si hay hueco (cinco kits, página 109). */
  async _preCreate(d, o, u) {
    if (await super._preCreate(d, o, u) === false) return false; const a = this.parent;
    if (a?.type === "character" && this.type === "kit" && this.system.active && a.items.filter(i => i.type === "kit" && i.system.active).length >= 5) { this.updateSource({ "system.active": false }); ui.notifications.info(t("KitStored", { n: this.name })); }
    if (a?.type === "npc" && this.type === "kit") this.updateSource({ "system.active": true });
  }
}
export { ID, RUTA };
