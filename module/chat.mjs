/** Los botones de las tarjetas: quién los ve y qué hacen. */
import { ID } from "./config.mjs";
import * as Ti from "./tirada.mjs";
import * as Pe from "./pelea.mjs";
import * as Es from "./escena.mjs";
import { deUuid } from "./utiles.mjs";
export const HACER = Object.assign({}, ...[Ti, Pe, Es].map(m => m.HACER));
/** El blanco de un botón: el de su índice en un ataque o el de una tarjeta de daño. */
const blancoDe = (d, s) => deUuid(s?.tipo === "dano" ? s.b : s?.datos?.blancos?.[d.i]?.uuid);
const VE = {
  todos: () => true, gm: () => game.user.isGM, owner: (d, s, m) => game.user.isGM || (s?.a ? !!deUuid(s.a)?.isOwner : m.isAuthor), author: (d, s, m) => m.isAuthor,
  target: (d, s) => game.user.isGM || !!blancoDe(d, s)?.isOwner
};
export function alPintar(m, el) {
  if (!m.flags?.[ID]) return; el.classList.add("tts-chat"); const s = m.getFlag(ID, "s");
  for (const b of el.querySelectorAll("[data-do]")) {
    const d = JSON.parse(b.dataset.datos || "{}"); if (!(VE[b.dataset.for] ?? VE.owner)(d, s, m)) { b.remove(); continue; }
    b.addEventListener("click", async e => { e.preventDefault(); if (b.disabled) return; b.disabled = true; try { await HACER[b.dataset.do]?.(d, m, e); } catch (err) { console.error("The Troubleshooters |", err); ui.notifications.error(err.message); } finally { b.disabled = false; } });
  }
  for (const g of el.querySelectorAll(".tts-botones")) if (!g.querySelector("button")) g.remove();
}
