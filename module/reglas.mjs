/** Reglas puras: no tocan documentos ni tiran dados. Cada función cita su página. */
import { DESAFIO, MAX } from "./config.mjs";

/** Decenas y unidades de un d% (página 21). El 100 cuenta como decenas 10 y unidades 0. */
export const cifras = n => (n >= 100 ? { d: 10, u: 0 } : { d: Math.floor(n / 10), u: n % 10 });
/** Dar la vuelta (página 82): 73 pasa a 37. El 100 sigue siendo 100. */
export const voltear = n => (n >= 100 ? 100 : (n % 10) * 10 + Math.floor(n / 10) || 100);
/** ¿Dobles? 11, 22… y el 100, que son dos ceros (página 83). */
export const dobles = n => n >= 100 || (n >= 11 && n % 11 === 0);
export const limita = m => Math.max(-9, Math.min(9, Math.trunc(m) || 0));

/**
 * Tirada de acción (páginas 80 y 81). Con modificador, primero se miran las unidades: entre 1 y X fallan
 * (negativo) o aciertan (positivo) sin más. El 0 de las unidades nunca entra. Con `porcentaje`, la regla
 * opcional del valor de acción: cada punto son 5 % sobre la habilidad.
 */
export function evalua(n, valor, mod = 0, porcentaje = false) {
  mod = limita(mod); const { d, u } = cifras(n); let exito, por = null;
  if (porcentaje) exito = n <= valor + 5 * mod;
  else if (mod < 0 && u >= 1 && u <= -mod) { exito = false; por = "mod"; }
  else if (mod > 0 && u >= 1 && u <= mod) { exito = true; por = "mod"; }
  else exito = n <= valor;
  return { n, valor, mod, d, u, exito, por, karma: dobles(n) ? (exito ? "good" : "bad") : null };
}
/** Tirada enfrentada (página 82): 1 gana a, -1 gana b, 0 empate. */
export function enfrenta(a, b) {
  if (!a.exito && !b.exito) return 0; if (a.exito !== b.exito) return a.exito ? 1 : -1;
  return a.n === b.n ? 0 : a.n > b.n ? 1 : -1;
}
/** Iniciativa a partir de la tirada de Alerta (página 90). */
export function iniciativa(r, extra = 0) {
  if (r.karma === "bad") return 0;
  return Math.max(0, (r.exito ? r.d + r.u : r.u) + (r.karma === "good" ? 10 : 0) + extra);
}
/** Vitalidad máxima según Agilidad y la mejor habilidad de combate (páginas 34 y 129). */
export function vitalidad(agilidad, combate) {
  if (agilidad >= 65 && combate >= 65) return 7; if (agilidad >= 65 || combate >= 65) return 6;
  return agilidad >= 45 || combate >= 45 ? 5 : 4;
}
/** Idiomas adicionales según la habilidad (página 34). */
export const idiomasExtra = v => (v >= 65 ? 2 : v >= 45 ? 1 : 0);
/** Resultado de un Desafío (página 84). */
export const desafio = (tiradas, exitos) => DESAFIO[Math.max(3, Math.min(5, tiradas))][Math.max(0, Math.min(exitos, tiradas))];
/** Puntos de daño, absorción o recuperación: cada 4, 5 o 6 cuenta uno (página 22). */
export const puntos = caras => caras.filter(c => c >= 4).length;
/** Rango de una etiqueta como Recarga (9-0) o Carga (5-6): lista de cifras que la disparan. */
export function rango(x) {
  const s = String(x ?? "").trim(); if (!s) return [];
  const [a, b = a] = s.split("-").map(v => Number(v.trim())); if (!Number.isInteger(a) || !Number.isInteger(b)) return [];
  if (b === 0 && a !== 0) return [...Array.from({ length: 10 - a }, (_, i) => a + i), 0];
  return Array.from({ length: Math.max(0, b - a) + 1 }, (_, i) => a + i);
}
export const enRango = (x, cifra) => rango(x).includes(cifra);
/** Tirada de experiencia (página 127): mejora si el d% iguala o supera el valor. */
export const mejora = (n, valor) => n >= valor;
/** Sistema de puntos (página 130): cuánto sube una habilidad con un 1d6 ya tirado. */
export function subida(valor, d6) { return valor <= 65 ? d6 : valor <= 85 ? Math.ceil(d6 / 2) : valor <= 95 ? Math.ceil(d6 / 3) : 1; }
export const tope = v => Math.min(MAX, v);
/** Daño de una explosión por zonas (página 102): mitad en cada zona, mientras queden 5 dados tras reducir. */
export function explosion(dados) { const l = [dados]; let d = Math.floor(dados / 2); l.push(d); while (d >= 5) { d = Math.floor(d / 2); l.push(d); if (d < 5) break; } return l.filter(x => x > 0); }
/** Vitalidad máxima con Agotado: cada nivel la reduce a la mitad (página 100). */
export const conAgotado = (max, niveles) => { let v = max; for (let i = 0; i < niveles; i++) v = Math.max(1, Math.floor(v / 2)); return v; };
