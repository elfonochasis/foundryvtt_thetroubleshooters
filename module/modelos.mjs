/** Esquemas de datos de personajes, personajes del Director y objetos. */
import { CATS, ESTADOS, HOOKS, MAX, NIVELES, PH, SKILL_KEYS, TAGS } from "./config.mjs";
import * as R from "./reglas.mjs";
const f = foundry.data.fields;
const n = (initial = 0, o = {}) => new f.NumberField({ required: true, nullable: false, integer: true, initial, ...o });
const s = (initial = "", o = {}) => new f.StringField({ required: true, blank: true, initial, ...o });
const b = (initial = false) => new f.BooleanField({ required: true, initial });
const h = () => new f.HTMLField({ required: true, blank: true, initial: "" });
const e = o => new f.SchemaField(o);
const l = (x, o = {}) => new f.ArrayField(x, o);
const mapa = (claves, hace) => e(Object.fromEntries(claves.map(k => [k, hace(k)])));
/** Un arma o un ataque: sirve suelta, dentro de un kit y en un personaje del Director. */
export const arma = () => ({
  skill: s("melee", { choices: () => ["melee", "ranged"] }), value: n(0, { min: 0, max: 200 }), damage: n(2, { min: 0, max: 30 }), uses: n(1, { min: 1 }), tags: l(s("", { choices: () => TAGS })), reload: s(), short: n(0, { min: 0 }),
  incendiary: s(), charge: s(), note: s(), empty: b(), jammed: b()
});
const estados = () => mapa(Object.keys(ESTADOS).filter(k => ESTADOS[k].n), () => n(0, { min: 0 }));
const turno = () => e({ move: b(), free: b(), main: b(), extra: b() });

class Personaje extends foundry.abstract.TypeDataModel {
  static defineSchema() {
    return {
      template: s(), created: b(),
      bio: mapa(["occupation", "nationality", "birthplace", "birthdate", "residence", "height", "weight", "eyes", "hair", "look", "personality", "met", "title"], () => s()),
      skills: mapa(SKILL_KEYS, () => e({ value: n(15, { min: 0, max: MAX }), mark: b() })),
      vitality: e({ value: n(4, { min: 0 }), max: n(4, { min: 1, max: 20 }) }), story: e({ value: n(PH.inicio, { min: 0, max: PH.max }), bonus: n(0, { min: 0 }) }),
      languages: l(e({ name: s(), marks: n(0, { min: 0, max: 5 }), known: b(true) })), hooks: l(s("", { choices: () => HOOKS })), stacks: estados(), turn: turno(),
      free: n(0, { min: 0 }), xp: n(0, { min: 0 }), woundTreated: b(), lessons: l(s()), notes: h(), biography: h()
    };
  }
  prepareDerivedData() {
    const k = this.skills, it = this.parent?.items ?? [];
    this.combat = Math.max(k.melee.value, k.ranged.value); this.vitality.formula = R.vitalidad(k.agility.value, this.combat);
    // Si alguien quita o pone Agotado o Intoxicado desde la ficha del tablero, la cuenta le sigue.
    const st = this.parent?.statuses; if (st) for (const k of ["exhausted", "intoxicated"]) { if (!st.has(k)) this.stacks[k] = 0; else if (!this.stacks[k]) this.stacks[k] = 1; } 
    this.vitality.now = R.conAgotado(this.vitality.max, this.stacks.exhausted); if (this.vitality.value > this.vitality.now) this.vitality.value = this.vitality.now;
    this.slots = it.filter(i => i.type === "kit" && i.system.active).length; this.protection = it.filter(i => i.type === "kit" && i.system.active && i.system.protection > 0).reduce((a, i) => a + i.system.protection, 0) + (this.stacks.intoxicated > 0 ? 1 : 0);
    this.langMax = it.some(i => i.type === "talent" && i.system.key === "poliglota" && i.system.learned) ? 4 : 5;
  }
}
class Amenaza extends foundry.abstract.TypeDataModel {
  static defineSchema() {
    return {
      tier: s("", { choices: () => NIVELES }), tags: s(), beast: b(), flips: e({ value: n(0, { min: 0 }), max: n(0, { min: 0 }) }), multi: n(0, { min: 0 }), leader: n(0, { min: 0 }), huge: s(), fear: s("", { choices: () => ["", "frightened", "terrified"] }),
      counter: b(), rollsInit: b(), initiative: n(5, { min: 0 }), vitality: e({ value: n(4, { min: 0 }), max: n(4, { min: 0 }) }), defense: n(0, { min: 0, max: 200 }), protection: e({ dice: n(0, { min: 0 }), label: s() }),
      basic: n(35, { min: 0, max: 200 }), specialist: n(0, { min: 0, max: 200 }), skills: l(e({ name: s(), value: n(45, { min: 0, max: 200 }) })), stacks: estados(), turn: turno(), page: n(0, { min: 0 }), description: h(), notes: h()
    };
  }
  prepareDerivedData() { const st = this.parent?.statuses; if (st) for (const k of ["exhausted", "intoxicated"]) { if (!st.has(k)) this.stacks[k] = 0; else if (!this.stacks[k]) this.stacks[k] = 1; } this.vitality.now = R.conAgotado(this.vitality.max, this.stacks.exhausted); this.canWound = ["boss", "lieutenant"].includes(this.tier); this.canMortal = this.tier === "boss"; this.fragile = ["underling", "mook"].includes(this.tier); }
}
export const ACTORS = { character: Personaje, npc: Amenaza };

const M = campos => class extends foundry.abstract.TypeDataModel { static defineSchema() { return { key: s(), page: n(0, { min: 0 }), description: h(), ...campos() }; } };
export const ITEMS = {
  talent: M(() => ({ level: n(0, { min: 0, max: 5 }), requires: s(), reqSkills: l(e({ skill: s(), value: n(0) })), reqTalents: l(s()), learn: l(s()), cost: n(5, { min: 0 }), marks: n(0, { min: 0 }), learned: b(true), flips: l(s()), rerolls: l(s()), note: s(), used: b() })),
  complication: M(() => ({ options: l(e({ ph: n(3, { min: 0 }), text: s() })), note: s() })),
  kit: M(() => ({ cost: n(1, { min: 0 }), contents: s(), tags: s(), bonus: n(0), requires: s(), category: s("gear", { choices: () => CATS }), weird: b(), signature: b(), signatureNote: s(), active: b(true), protection: n(0, { min: 0 }), weapons: l(e({ name: s(), ...arma() })) })),
  weapon: M(() => ({ ...arma(), equipped: b(true) })),
  template: M(() => ({ skills: new f.ObjectField(), talents: l(s()), complications: l(s()), vitality: n(5, { min: 1 }), languages: n(0, { min: 0 }), kits: l(l(s())), hooks: l(s()) }))
};
