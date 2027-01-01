/**
 * Dos fallos que solo se ven jugando de verdad: el doble clic que repite una acción y dos cambios a la vez que se pisan.
 */
const colas = new Map(), enMarcha = new Set();

/**
 * Pone en fila los cambios sobre un mismo dato. Lee el valor DENTRO de la función, nunca antes de llamarla.
 *   enCola("reserva", async () => { const l = [...leer()]; l.push(x); await guardar(l); })
 * Solo ordena los cambios de este navegador: los de varios jugadores tienen que pasar todos por el director activo.
 */
export function enCola(clave, f) {
  const p = (colas.get(clave) ?? Promise.resolve()).catch(() => {}).then(f);
  colas.set(clave, p);
  const limpia = () => { if (colas.get(clave) === p) colas.delete(clave); };
  p.then(limpia, limpia);
  return p;
}

/** Ignora la acción si ya hay una igual a medias, también mientras su diálogo está abierto. */
export async function unaVez(clave, f) {
  if (enMarcha.has(clave)) return;
  enMarcha.add(clave);
  try { return await f(); } finally { enMarcha.delete(clave); }
}

/**
 * Lo mismo para todas las acciones de una ventana:  actions: unaVezCada({ comprar(ev, el) { return comprar(…); } })
 * Cada acción tiene que DEVOLVER su promesa; las que no lo hacen, como sumar o restar uno, no se frenan.
 */
export const unaVezCada = acciones => Object.fromEntries(Object.entries(acciones).map(([k, f]) => [k, function (ev, el) {
  const fila = el?.closest?.("[data-item-id],[data-uuid]")?.dataset;
  return unaVez([this.id, k, JSON.stringify(el?.dataset ?? {}), fila?.itemId ?? fila?.uuid].join("|"), () => f.call(this, ev, el));
}]));
