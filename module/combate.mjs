/** El combate de The Troubleshooters: iniciativa por tirada de Alerta, empates a favor de los protagonistas y turnos con sus acciones (páginas 90 a 92). */
import { ID, lee, t } from "./config.mjs";
import * as R from "./reglas.mjs";
import { aviso, delegar, deUuid, esc, estado, repinta } from "./utiles.mjs";
import { armas, danar } from "./pelea.mjs";
import { cuerpo, resultado, tirar, TRAS } from "./tirada.mjs";

const libre = { move: false, free: false, main: false, extra: false };
export class TTSCombat extends Combat {
  /** De mayor a menor; en los empates van antes los personajes de los jugadores (página 90). */
  _sortCombatants(a, b) {
    const ia = Number.isNumeric(a.initiative) ? a.initiative : -Infinity, ib = Number.isNumeric(b.initiative) ? b.initiative : -Infinity; if (ia !== ib) return ib - ia;
    const pa = a.actor?.type === "character" ? 0 : 1, pb = b.actor?.type === "character" ? 0 : 1; return pa - pb || (a.name ?? "").localeCompare(b.name ?? "");
  }
  /** La iniciativa es una tirada de acción de Alerta, o la Básica; muchos personajes del Director la tienen fija. */
  async rollInitiative(ids) {
    for (const id of [].concat(ids)) {
      const c = this.combatants.get(id), a = c?.actor; if (!a?.isOwner) continue;
      if (!a.esPJ && !a.system.rollsInit) { await c.update({ initiative: a.system.initiative }); continue; }
      await tiraIniciativa(a, c);
    }
    return this;
  }
  async _onStartTurn(c, x) { await super._onStartTurn?.(c, x); if (game.user !== game.users.activeGM) return; const a = c?.actor; if (!a) return; await a.update({ "system.turn": libre }); if (!lee("automate")) return; return alEmpezar(a); }
  async _onEndTurn(c, x) { await super._onEndTurn?.(c, x); if (game.user !== game.users.activeGM || !lee("automate")) return; const a = c?.actor; if (a?.has("surprised")) await a.toggleStatusEffect("surprised", { active: false }); }
}
/** Tira la iniciativa de un personaje (página 90). Largo alcance suma 2 (página 115). */
export async function tiraIniciativa(a, c = game.combat?.combatants.find(x => x.actor === a)) {
  const largo = armas(a).some(w => w.tags.includes("longReach"));
  return tirar(a, a.esPJ ? "alertness" : a.system.skills.some(x => /^alerta$/i.test(x.name)) ? "Alerta" : "basic", { rapido: true, ctx: "iniciativa", titulo: t("Initiative"), datos: { c: c?.id ?? "", largo } });
}
TRAS.iniciativa = async (m, s) => {
  const v = R.iniciativa(resultado(s), s.datos.largo ? 2 : 0), txt = `<p class="tts-ini">${t("InitiativeIs")} <strong>${v}</strong>${s.datos.largo ? ` <small>${t("LongReachIni")}</small>` : ""}</p>`;
  if (s.cuerpo !== txt) { s.cuerpo = txt; await repinta(m, s, await cuerpo(s, m)); }
  if (s.datos.c && game.combat?.combatants.get(s.datos.c)) await delegar("iniciativa", { c: s.datos.c, v });
};
/** Lo que pasa al comienzo del turno (páginas 100 y 101). */
async function alEmpezar(a) {
  const L = [];
  if (a.has("burning")) { L.push(t("TurnBurning")); await danar(null, a.uuid, 1, { titulo: t("State.burning") }); }
  if (a.has("surprised")) L.push(t("TurnSurprised")); if (a.has("terrified")) L.push(t("TurnTerrified")); if (a.has("paralyzed")) L.push(t("TurnParalyzed")); if (a.has("stunned")) L.push(t("TurnStunned")); if (a.has("pinned")) L.push(t("TurnPinned"));
  if (L.length) return aviso(a, t("YourTurn"), L, { whisper: game.users.filter(u => a.testUserPermission(u, "OWNER")).map(u => u.id) });
}
export const HACER = {};
