/** Identificadores y tablas cortas del motor. Los textos viven en lang/. Las páginas son las del manual en español. */
export const ID = "thetroubleshooters";
export const RUTA = `systems/${ID}`;
export const t = (k, d) => (d ? game.i18n.format(`TTS.${k}`, d) : game.i18n.localize(`TTS.${k}`));
export const hay = k => !!game.i18n.has?.(`TTS.${k}`);
export const lee = k => game.settings.get(ID, k);
export const icono = n => `${RUTA}/assets/iconos/${n}.svg`;

/** Las 28 habilidades y su tipo (página 52). */
export const SKILLS = {
  agility: "background", alertness: "background", search: "investigation", science: "investigation", ranged: "combat", contacts: "social", credit: "background",
  electronics: "investigation", charm: "social", entertainment: "social", status: "social", strength: "background", willpower: "background", humanities: "investigation",
  languages: "social", engineering: "investigation", investigation: "investigation", machinery: "action", medicine: "investigation", prestidigitation: "background",
  redTape: "investigation", melee: "combat", endurance: "background", security: "action", sneak: "action", subterfuge: "social", survival: "action", vehicles: "action"
};
export const SKILL_KEYS = Object.keys(SKILLS);
export const SKILL_TYPES = ["background", "social", "investigation", "action", "combat"];
export const nomSkill = k => (k in SKILLS ? t(`Skill.${k}`) : k);
/** Valores de habilidad: mínimo, inicial máximo y tope (página 25). */
export const MIN = 15, MAX_INICIAL = 85, MAX = 106;
/** Reparto de una plantilla (página 39). */
export const REPARTO = [75, 65, 65, 65, 65, 45, 45, 45, 45, 45, 45];
/** Niveles de dificultad en puntos (página 80). */
export const DIFS = { veryEasy: 5, easy: 2, challenging: 0, hard: -2, veryHard: -5 };
/** Los 11 Ganchos de trama (página 47). */
export const HOOKS = ["friends", "octopus", "case", "adventure", "past", "exile", "foreigner", "media", "protector", "secret", "owe"];
/** Puntos de Historia (páginas 26 y 104 a 107). */
export const PH = { inicio: 4, max: 12 };
export const GANAR = { karma: 1, complication3: 3, complication6: 6, captured: 9, fail: 2, entertain: 1, signature: 3 };
export const GASTAR = { flip: 2, clue: 1, minor: 2, major: 6, kit: 1 };
/** Estados (páginas 100 y 101). `n` marca los acumulables. */
export const ESTADOS = {
  exhausted: { n: 99 }, frightened: {}, terrified: {}, stunned: {}, blinded: {}, burning: {}, mortal: {}, out: {}, wounded: {}, pinned: {}, intoxicated: { n: 3 },
  paralyzed: {}, prone: {}, encumbered: {}, deaf: {}, surprised: {}, cover: {}, dead: {}
};
/** Resultado de un Desafío según tiradas y éxitos (página 84). */
export const DESAFIO = { 3: ["abysmal", "limited", "good", "great"], 4: ["abysmal", "bad", "limited", "good", "great"], 5: ["abysmal", "bad", "limited", "limited", "good", "great"] };
/** Niveles de los personajes del Director (páginas 208 y 209). */
export const NIVELES = ["", "boss", "lieutenant", "underling", "mook"];
/** Etiquetas de arma con efecto propio en las reglas (páginas 114, 115 y 207). */
export const TAGS = ["loud", "silent", "single", "thrown", "precise", "slashing", "severing", "fragile", "unwieldy", "hardHandling", "handsFree", "nonLethal", "concealable", "paralyzing", "grabbing", "sweeping", "longReach", "quickReload", "counter", "immobilizing", "push", "terror", "choking", "huge"];
/** Opciones de ataque (páginas 93 y 94). */
export const OPCIONES = ["basic", "zas", "pam", "ratatata"];
/** Explosivos (página 102): dados de daño. */
export const EXPLOSIVOS = { grenade: 6, dynamite: 8, trap: 8, rpg: 9, timeBomb: 8 };
/** Venenos (página 103): potencia. */
export const VENENOS = { sleepGas: 75, paralyzing: 75, deadly: 65, hallucinogen: 50 };
/** Periodos de inactividad (página 129). */
export const INACTIVIDAD = ["crafting", "healing", "shopping", "socializing", "training", "travelling"];
/** Categorías de kit, para el icono. */
export const CATS = ["gear", "vehicle", "aircraft", "weapon", "tool", "clothes", "outdoor", "media", "animal", "weird", "protection"];
