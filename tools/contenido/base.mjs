// Nombres del manual → claves del motor, y utilidades para escribir el contenido tal como viene en el libro.
export const HAB = {
  "Agilidad": "agility", "Alerta": "alertness", "Buscar": "search", "Ciencia": "science", "Combate a distancia": "ranged", "Contactos": "contacts", "Crédito": "credit", "Electrónica": "electronics",
  "Encanto": "charm", "Entretenimiento": "entertainment", "Estatus": "status", "Fuerza": "strength", "Fuerza de voluntad": "willpower", "Humanidades": "humanities", "Idiomas": "languages", "Ingeniería": "engineering",
  "Investigación": "investigation", "Maquinaria": "machinery", "Medicina": "medicine", "Prestidigitación": "prestidigitation", "Papeleo": "redTape", "Pelea": "melee", "Resistencia": "endurance", "Seguridad": "security",
  "Sigilo": "sneak", "Subterfugio": "subterfuge", "Supervivencia": "survival", "Vehículos": "vehicles"
};
export const GANCHO = { "Amigos en las alturas": "friends", "Archienemigo: Octopus": "octopus", "Buscando un caso": "case", "Buscando una aventura": "adventure", "Buscando en el pasado": "past", "Exilio": "exile", "Extranjero": "foreigner", "Querido por los medios": "media", "Protector": "protector", "Servicio secreto": "secret", "Te debo una": "owe" };
export const clave = s => s.normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");
const k = n => { if (!(n in HAB)) throw new Error(`habilidad desconocida: ${n}`); return HAB[n]; };
/** "Investigación 75, Encanto 65" → { investigation: 75, charm: 65 } */
export const habs = s => Object.fromEntries(s.split(",").map(x => { const m = x.trim().match(/^(.+?) (\d+)$/); return [k(m[1]), Number(m[2])]; }));
/** "Pelea o Fuerza" → ["melee", "strength"] */
export const lista = s => (s ? s.split(/,| o | y /).map(x => x.trim()).filter(Boolean).map(k) : []);
const TAG = {
  "Ruidosa": "loud", "Ruidoso": "loud", "Silenciosa": "silent", "Disparo único": "single", "Uso único": "single", "Arrojadiza": "thrown", "Arrojadizo": "thrown", "Lanzamiento": "thrown", "Precisa": "precise", "Cortante": "slashing", "Cercenadora": "severing", "Frágil": "fragile",
  "Aparatosa": "unwieldy", "Manejo difícil": "hardHandling", "Manos libres": "handsFree", "No letal": "nonLethal", "Ocultable": "concealable", "Paralizante": "paralyzing", "Apresadora": "grabbing", "Atrapador": "grabbing", "Barredora": "sweeping",
  "Largo alcance": "longReach", "Recarga rápida": "quickReload", "Contraataque": "counter", "Contrataque": "counter", "Inmovilizador": "immobilizing", "Inmovilizadora": "immobilizing", "Empuje": "push", "Terror": "terror", "Asfixiante": "choking", "Enorme": "huge"
};
/**
 * Un arma escrita como en el manual: "Pistola|CaD|5|Ruidosa, Corto alcance, Recarga (9-0)".
 * Para los personajes del Director: "Katana (2)|75|5|…" (veces por turno entre paréntesis, porcentaje en lugar de habilidad).
 */
export function arma(txt) {
  const [n0, h, d, e = "", nota = ""] = txt.split("|").map(x => x.trim()), veces = n0.match(/\((\d+)\)$/), name = n0.replace(/\s*\(\d+\)$/, "");
  const s = { skill: h === "CaD" ? "ranged" : h === "Pelea" ? "melee" : "", value: /^\d+$/.test(h) ? Number(h) : 0, damage: Number(d) || 0, uses: veces ? Number(veces[1]) : 1, tags: [], reload: "", short: 0, incendiary: "", charge: "", note: nota, empty: false, jammed: false };
  for (const x of e.split(",").map(y => y.trim()).filter(Boolean)) {
    let m; if ((m = x.match(/^Recarga \((.+)\)$/))) s.reload = m[1]; else if ((m = x.match(/^Corto alcance(?: \((\d+)\))?$/))) s.short = Number(m[1] ?? 1); else if ((m = x.match(/^Incendiaria \((.+)\)$/))) s.incendiary = m[1]; else if ((m = x.match(/^Carga \((.+)\)$/))) s.charge = m[1];
    else if (TAG[x]) s.tags.push(TAG[x]); else throw new Error(`etiqueta desconocida: ${x} (${txt})`);
  }
  return { name, ...s };
}
