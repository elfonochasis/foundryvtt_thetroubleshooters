/** Tras la aventura (páginas 126 a 131): marcas de experiencia, marcas gratuitas, idiomas, talentos, Vitalidad y tiempo de inactividad. */
import { ID, INACTIVIDAD, lee, MAX, nomSkill, PH, SKILLS, t } from "./config.mjs";
import * as R from "./reglas.mjs";
import { aviso, campo, casilla, delegar, deUuid, esc, fichas, GM, jugadores, lista, marca, pregunta, tira } from "./utiles.mjs";

/** ¿Cumple el personaje los requisitos de un talento? (página 61) */
export function cumple(a, tal) { const s = tal.system; return s.reqSkills.every(r => a.valor(r.skill) >= r.value) && s.reqTalents.every(k => a.items.some(i => i.type === "talent" && i.system.key === k && i.system.learned)); }
/** Destinos posibles de una marca: tirada de experiencia, un idioma que se aprende o un talento en desarrollo. */
function destinos(a, k) {
  const o = { exp: t("XpRoll") }; if (k === "languages") a.system.languages.forEach((l, i) => { if (!l.known && l.name) o[`lang.${i}`] = t("XpLanguage", { n: l.name, m: l.marks, c: a.system.langMax }); });
  for (const i of a.items) if (i.type === "talent" && !i.system.learned && (k === null || i.system.learn.includes(k))) o[`tal.${i.id}`] = t("XpTalent", { n: i.name, m: i.system.marks, c: i.system.cost });
  return o;
}
export async function trasLaAventura(a) {
  if (!a?.isOwner || !a.esPJ) return; const s = a.system, marcadas = Object.keys(SKILLS).filter(k => s.skills[k].mark), libres = s.free, puntos = lee("xpStyle") === "points";
  const todas = { "": "—", ...Object.fromEntries(Object.keys(SKILLS).map(k => [`exp.${k}`, `${nomSkill(k)} ${s.skills[k].value} %`]).sort((x, y) => x[1].localeCompare(y[1]))), ...Object.fromEntries(Object.entries(destinos(a, null)).filter(([k]) => k !== "exp")), ...Object.fromEntries(a.system.languages.map((l, i) => [l, i]).filter(([l]) => !l.known && l.name).map(([l, i]) => [`lang.${i}`, t("XpLanguage", { n: l.name, m: l.marks, c: s.langMax })])) };
  const c = `<p class="tts-pista">${t("AfterHint")}</p>
    ${marcadas.length ? `<fieldset class="tts-auto"><legend>${t("XpMarks")}</legend>${marcadas.map(k => campo(`${nomSkill(k)} ${s.skills[k].value} %`, lista(`m_${k}`, destinos(a, k), "exp"), "ancho")).join("")}</fieldset>` : `<p>${t("NoMarks")}</p>`}
    ${libres ? `<fieldset class="tts-auto"><legend>${t("FreeMarks", { n: libres })}</legend>${Array.from({ length: libres }, (_, i) => lista(`f_${i}`, todas, "")).join("")}<p class="tts-pista">${t("FreeHint")}</p></fieldset>` : ""}`;
  const r = await pregunta({ titulo: t("AfterAdventure"), contenido: c, ancho: 540, ok: t("AfterDo"), icono: "fa-solid fa-graduation-cap" }); if (!r) return;
  const usos = [...marcadas.map(k => ({ que: r[`m_${k}`], k, marca: true })), ...Array.from({ length: libres }, (_, i) => r[`f_${i}`]).filter(Boolean).map(que => ({ que: que.startsWith("exp.") ? "exp" : que, k: que.startsWith("exp.") ? que.slice(4) : null }))];
  // Una sola marca gratuita por habilidad, talento o idioma (página 127).
  const vistos = new Set(); for (const u of usos.filter(x => !x.marca)) { const id = u.que === "exp" ? u.k : u.que; if (vistos.has(id)) return void ui.notifications.warn(t("FreeRepeat")); vistos.add(id); }
  const L = [], cambio = {}, idiomas = s.toObject().languages, tal = new Map(); let gastadas = 0;
  for (const u of usos) {
    if (u.marca) cambio[`system.skills.${u.k}.mark`] = false; else gastadas++;
    if (u.que === "exp") {
      const v = cambio[`system.skills.${u.k}.value`] ?? s.skills[u.k].value, d = (await tira("1d100")).total;
      if (R.mejora(d, v)) { const d6 = (await tira("1d6")).total, sube = puntos ? R.subida(v, d6) : d6, n = Math.min(MAX, v + sube); cambio[`system.skills.${u.k}.value`] = n; L.push(t("XpUp", { k: nomSkill(u.k), d, v, n, s: n - v })); } else L.push(t("XpSame", { k: nomSkill(u.k), d, v }));
    } else if (u.que?.startsWith("lang.")) { const l = idiomas[Number(u.que.slice(5))]; if (!l) continue; l.marks = Math.min(5, l.marks + 1); if (l.marks >= s.langMax) { l.known = true; L.push(t("XpLangDone", { n: esc(l.name) })); } else L.push(t("XpLangMark", { n: esc(l.name), m: l.marks, c: s.langMax })); }
    else if (u.que?.startsWith("tal.")) { const i = a.items.get(u.que.slice(4)); if (!i) continue; if (!cumple(a, i)) { L.push(t("XpTalentReq", { n: esc(i.name), r: esc(i.system.requires) })); continue; } const m = (tal.get(i.id) ?? i.system.marks) + 1; tal.set(i.id, m); L.push(m >= i.system.cost ? t("XpTalentDone", { n: esc(i.name) }) : t("XpTalentMark", { n: esc(i.name), m, c: i.system.cost })); }
  }
  cambio["system.languages"] = idiomas; cambio["system.free"] = Math.max(0, libres - gastadas); await a.update(cambio);
  for (const [id, m] of tal) { const i = a.items.get(id); await i.update({ "system.marks": m, "system.learned": m >= i.system.cost }); }
  // Comprobar si la Vitalidad aumenta (página 129).
  const f = a.system.vitality.formula; if (f > a.system.vitality.max) { await a.update({ "system.vitality.max": f, "system.vitality.value": f }); L.push(t("VitalityUp", { n: f })); }
  return aviso(a, t("AfterAdventure"), L.length ? L : [t("AfterNothing")], { tono: "bien" });
}
/** Un periodo de inactividad (páginas 129 y 130). */
export async function inactividad(a) {
  if (!a?.isOwner || !a.esPJ) return; const r = await pregunta({ titulo: t("Downtime"), ancho: 520, contenido: `<p class="tts-pista">${t("DowntimeHint")}</p>${fichas("que", Object.fromEntries(INACTIVIDAD.map(k => [k, { html: `<b>${t(`Down.${k}`)}</b><small>${t(`DownText.${k}`)}</small>` }])), "training", { cls: "tts-opciones tts-largas" })}${campo(t("DowntimeNote"), `<input type="text" name="nota" value="">`, "ancho")}` });
  if (!r) return; const L = [t(`DownText.${r.que}`), esc(r.nota)];
  if (r.que === "healing") { if (a.has("wounded")) { await marca(a, "wounded", false); L.push(t("DownHealed")); } else L.push(t("DownNotWounded")); }
  if (["socializing", "travelling"].includes(r.que)) { await a.update({ "system.story.bonus": a.system.story.bonus + 2 }); L.push(t("DownBonus")); }
  if (r.que === "training") { await a.update({ "system.free": a.system.free + 1 }); L.push(t("DownTraining")); }
  return aviso(a, `${t("Downtime")}: ${t(`Down.${r.que}`)}`, L);
}
/** Sesión nueva: 4 Puntos de Historia, más los que se ganaron socializando o viajando (páginas 26 y 130). */
GM.sesion = async ({ conserva }) => {
  const L = []; for (const a of jugadores()) { const v = conserva ? a.system.story.value : Math.min(PH.max, PH.inicio + a.system.story.bonus); await a.update({ "system.story.value": v, "system.story.bonus": 0, "system.lessons": [] }); for (const i of a.items.filter(x => x.type === "talent" && x.system.used)) await i.update({ "system.used": false }); L.push(`<b>${esc(a.name)}</b>: ${v}`); }
  return aviso(null, t("NewSession"), [t("NewSessionText"), ...L], { tono: "bien" });
};
/** Marcas de mejora gratuitas al acabar la sesión (página 127). */
GM.gratuitas = async ({ n, ids }) => { n = Math.max(0, Math.min(9, Math.trunc(n) || 0)); const L = []; for (const a of (ids ?? []).map(deUuid).filter(x => x?.esPJ)) { await a.update({ "system.free": a.system.free + n }); L.push(esc(a.name)); } return aviso(null, t("FreeAward", { n }), [L.join(", "), t("FreeAwardText")], { tono: "bien" }); };
export async function repartir() {
  const pjs = jugadores(), C = ["present", "npcs", "players", "hooks", "bloodless"], r = await pregunta({ titulo: t("FreeMarksTitle"), ancho: 520, contenido: `<p class="tts-pista">${t("FreeMarksHint")}</p>${C.map(k => casilla(`c_${k}`, `${t(`Free.${k}`)} <b>+${k === "bloodless" ? 3 : 1}</b>`, k === "present")).join("")}<fieldset class="tts-auto"><legend>${t("FreeWho")}</legend>${pjs.map(a => casilla("ids", esc(a.name), true, `value="${a.uuid}"`)).join("")}</fieldset>` });
  if (!r) return; const n = C.reduce((x, k) => x + (r[`c_${k}`] ? (k === "bloodless" ? 3 : 1) : 0), 0); return delegar("gratuitas", { n, ids: r.ids ?? [] });
}
export const HACER = {};
