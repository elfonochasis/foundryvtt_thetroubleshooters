/** La tirada de acción (páginas 80 a 83): modificadores por unidades, Karma, dar la vuelta, repetir y tiradas enfrentadas. */
import { DIFS, GANAR, GASTAR, ID, lee, nomSkill, SKILLS, t } from "./config.mjs";
import * as R from "./reglas.mjs";
import { boton, campo, casilla, delegar, deUuid, esc, estado, fichas, GM, lista, manda, marca, mio, numero, pintar, pregunta, publica, repinta, retrato, signo, tira } from "./utiles.mjs";

/** Lo que cada tipo de tirada hace cuando cambia su resultado: lo rellenan pelea, combate y escena. */
export const TRAS = {};
/** Penalizadores que los estados imponen a una tirada (páginas 100 y 101). `ctx` dice qué se está tirando. */
export function penas(a, k, ctx) {
  const l = [], s = a.system, ataque = ctx === "ataque", defensa = ctx === "defensa", pon = (id, v) => l.push({ id, l: t(`State.${id}`), v });
  if (a.has("wounded") && !a.inCombat && !s.woundTreated) pon("wounded", -2);
  if (s.stacks?.intoxicated) pon("intoxicated", -2 * s.stacks.intoxicated);
  if (a.has("terrified")) pon("terrified", -2); else if (a.has("frightened") && ataque) pon("frightened", -2);
  if (a.has("stunned")) pon("stunned", ataque ? -5 : -2);
  if (a.has("blinded") && (ataque || defensa || ["search", "investigation"].includes(k))) pon("blinded", -5);
  if (a.has("prone") && defensa) pon("prone", -2);
  if (a.has("encumbered") && ataque) pon("encumbered", -2);
  const kar = a.getFlag(ID, "karma"); if (kar) l.push({ id: "karma", l: t(kar > 0 ? "KarmaNextGood" : "KarmaNextBad"), v: kar });
  return l;
}
const kitsCon = a => a.items.filter(i => i.type === "kit" && i.system.active && i.system.bonus);
/** Talentos aprendidos que dejan dar la vuelta o repetir esta tirada. */
export function talentos(a, k, ctx, campo_ = "flips") {
  const claves = [k, "any", ctx === "ataque" ? "attack" : ctx === "defensa" ? "defense" : ""].filter(Boolean);
  return a.items.filter(i => i.type === "talent" && i.system.learned && i.system[campo_].some(x => claves.includes(x)));
}
async function dialogo(a, titulo, valor, k, o) {
  const p = penas(a, k, o.ctx), kits = kitsCon(a), pre = o.pre ?? [], porc = lee("modStyle") === "percent";
  const c = `<p class="tts-valor"><strong>${esc(titulo)}</strong> <span>${valor} %</span></p>${o.intro ?? ""}
  ${campo(t("Difficulty"), fichas("dif", Object.fromEntries(Object.entries(DIFS).map(([d, v]) => [d, { l: `${t(`Dif.${d}`)}${v ? ` ${signo(v)}` : ""}` }])), o.dif ?? "challenging"), "ancho")}
  <div class="tts-dos">${campo(t("Circumstances"), numero("circ", o.circ ?? 0, { min: -9, max: 9 }))}${campo(t("TalentMod"), numero("tal", 0, { min: -9, max: 9 }))}</div>
  ${kits.length ? campo(t("KitMod"), lista("kit", { "": t("NoKit"), ...Object.fromEntries(kits.map(i => [i.id, `${i.name} ${signo(i.system.bonus)} · ${i.system.tags}`])) }, ""), "ancho") : ""}
  ${pre.length || p.length ? `<fieldset class="tts-auto"><legend>${t("AutoMods")}</legend>${pre.map((x, i) => casilla(`pre${i}`, `${esc(x.l)} <b>${signo(x.v)}</b>`, x.on !== false)).join("")}${p.map(x => casilla(`st_${x.id}`, `${esc(x.l)} <b>${signo(x.v)}</b>`, true)).join("")}</fieldset>` : ""}
  ${a.esPJ && k in SKILLS && !a.system.skills[k].mark ? casilla("marca", t("MarkXpAsk"), lee("markXp")) : ""}
  <p class="tts-pista">${t(porc ? "ModHintPercent" : "ModHint")}</p>${o.extra ?? ""}`;
  const r = await pregunta({ titulo: t("RollOf", { n: titulo }), contenido: c, ok: t("Roll"), icono: "fa-solid fa-dice", ancho: 520, render: o.render });
  if (!r) return null; const partes = [];
  if (DIFS[r.dif]) partes.push({ l: t(`Dif.${r.dif}`), v: DIFS[r.dif] }); if (r.circ) partes.push({ l: t("Circumstances"), v: r.circ }); if (r.tal) partes.push({ l: t("TalentMod"), v: r.tal });
  const kit = a.items.get(r.kit); if (kit) partes.push({ l: kit.name, v: kit.system.bonus });
  pre.forEach((x, i) => { if (r[`pre${i}`]) partes.push({ l: x.l, v: x.v }); }); partes.push(...(o.partesExtra?.(r) ?? [])); for (const x of p) if (r[`st_${x.id}`]) partes.push({ l: x.l, v: x.v });
  return { ...r, partes, karmaUsado: !!r.st_karma };
}
/** Datos para pintar la tarjeta a partir de su estado. */
function vista(s, m) {
  const a = deUuid(s.a), ev = R.evalua(s.n, s.valor, s.mod, s.porc), ab = !s.cerrado, B = [];
  if (ab && a) {
    const volteada = R.voltear(s.n), cambia = volteada !== s.n, sirve = R.evalua(volteada, s.valor, s.mod, s.porc).exito;
    // Solo se ofrece si la tirada volteada acierta: voltear a un fallo no ayuda a nadie (el Gafe va aparte).
    if (!s.volteo && cambia && sirve && !s.sinVuelta) {
      if (a.esPJ) { for (const i of talentos(a, s.k, s.ctx)) B.push({ do: "voltear", por: i.id, icon: "fa-solid fa-rotate", l: t("FlipTalent", { n: i.name, r: volteada }), tip: t("FlipTalentTip") }); B.push({ do: "voltear", por: "ph", icon: "fa-solid fa-rotate", l: t("FlipPH", { r: volteada, c: GASTAR.flip }) }); if (a.has("mortal") && s.ctx === "ataque") B.push({ do: "voltear", por: "mortal", icon: "fa-solid fa-skull", l: t("FlipMortal", { r: volteada }) }); }
      else if (a.system.flips?.value > 0) B.push({ do: "voltear", por: "npc", icon: "fa-solid fa-rotate", l: t("FlipNPC", { r: volteada, n: a.system.flips.value }), for: "gm" });
    }
    if (a.esPJ && !s.repetida) for (const i of talentos(a, s.k, s.ctx, "rerolls")) B.push({ do: "repetir", por: i.id, icon: "fa-solid fa-dice", l: t("RerollTalent", { n: i.name }) });
    if (a.esPJ && ev.exito && s.ctx !== "iniciativa" && !s.fallada) B.push({ do: "fallar", icon: "fa-solid fa-face-grimace", l: t("FailOnPurpose", { n: GANAR.fail }), tip: t("FailOnPurposeTip") });
    if (a.esPJ && !s.volteo && cambia && a.items.some(i => i.type === "complication" && i.system.key === "gafe")) B.push({ do: "voltear", por: "gafe", icon: "fa-solid fa-cat", l: t("Jinx", { r: volteada }), for: "gm" });
    if (s.ctx === "accion") B.push({ do: "oponer", icon: "fa-solid fa-people-arrows", l: t("Oppose"), for: "todos", tip: t("OpposeTip") });
    if (ev.karma && s.ctx === "accion") B.push({ do: "karma", v: ev.karma === "good" ? 2 : -2, icon: "fa-solid fa-yin-yang", l: t(ev.karma === "good" ? "KarmaGoodNext" : "KarmaBadNext"), tip: t("KarmaTip") });
  }
  return {
    actor: s.nombre, img: retrato(a), titulo: s.titulo, valor: s.valor, n: s.n, previa: s.n0 !== s.n ? s.n0 : null, exito: s.fallada ? false : ev.exito, fallada: s.fallada, porMod: ev.por === "mod", mod: s.mod, modTxt: signo(s.mod), partes: s.partes.map(x => ({ l: x.l, v: signo(x.v) })),
    karma: ev.karma, onom: ev.karma === "good" ? t("OnomGood") : ev.karma === "bad" ? t("OnomBad") : "", volteo: s.volteoTxt, notas: s.notas ?? [], cuerpo: s.cuerpo ?? "", marca: s.marcada, botones: [...B, ...(s.botones ?? [])].map(boton), ctx: s.ctx, cerrado: s.cerrado, porc: s.porc
  };
}
export const cuerpo = async (s, m) => pintar("chat-tirada", vista(s, m));
export const resultado = s => { const ev = R.evalua(s.n, s.valor, s.mod, s.porc); return s.fallada ? { ...ev, exito: false, karma: null } : ev; };
/** Vuelve a pintar una tarjeta de tirada y avisa a quien dependa de ella. */
export async function refresca(m, s) { await repinta(m, s, await cuerpo(s, m)); await TRAS[s.ctx]?.(m, s); return m; }
/** Karma: un Punto de Historia cada vez, sea bueno o malo (página 83). */
async function karma(a, s) { const ev = resultado(s); if (!ev.karma || !a?.esPJ || !lee("automate")) return; const g = await a.historia(GANAR.karma); s.notas = [...(s.notas ?? []), t(g ? "KarmaPoint" : "KarmaPointFull")]; }

/**
 * Tira una acción. `k` es la clave de una habilidad o, en un personaje del Director, "basic", "specialist", "defense" o el nombre de una suya.
 * Opciones: rapido (sin diálogo), ctx, ref, datos, valor y titulo (para imponerlos), pre (modificadores ya sabidos), extra e intro (HTML del diálogo), dif.
 */
export async function tirar(a, k, o = {}) {
  if (!a?.isOwner) return null; const ctx = o.ctx ?? "accion", valor = o.valor ?? a.valor(k), titulo = o.titulo ?? nomSkill(k === "basic" ? "basic" : k);
  let d; if (o.rapido) { const p = [...(o.pre ?? []).filter(x => x.on !== false), ...penas(a, k, ctx)]; d = { partes: p.map(x => ({ l: x.l, v: x.v })), marca: lee("markXp"), karmaUsado: p.some(x => x.id === "karma") }; }
  else d = await dialogo(a, titulo, valor, k, { ...o, ctx }); if (!d) return null;
  const mod = R.limita(d.partes.reduce((x, p) => x + p.v, 0)), r = await tira("1d100");
  const s = { tipo: "tirada", a: a.uuid, nombre: a.name, k, titulo, valor, mod, partes: d.partes, n: r.total, n0: r.total, ctx, ref: o.ref ?? "", datos: { ...(o.datos ?? {}), form: d }, porc: lee("modStyle") === "percent", notas: [], botones: o.botones ?? [] };
  if (d.karmaUsado) await a.unsetFlag(ID, "karma");
  if (a.esPJ && k in SKILLS && d.marca && !a.system.skills[k].mark && ctx !== "iniciativa") { await a.update({ [`system.skills.${k}.mark`]: true }); s.marcada = true; }
  await karma(a, s); await o.antes?.(s);
  const m = await publica(a, await cuerpo(s), { s }, { rolls: [r] }); await TRAS[ctx]?.(m, s); return { m, s, ev: resultado(s) };
}
/** Tirada de habilidad de un personaje del Director con nombre libre. */
export const tirarLibre = (a, nombre, valor, o = {}) => tirar(a, nombre, { ...o, valor, titulo: nombre });

GM.karmaFlag = async ({ a, v }, user) => { const x = deUuid(a); if (x && manda(user, x) && [2, -2].includes(v)) await x.setFlag(ID, "karma", v); };
export const HACER = {
  /** Dar la vuelta: 2 Puntos de Historia, 1 con un talento, gratis En peligro de muerte o por Gafe (el Director, y el personaje gana 3). */
  async voltear({ por }, m) {
    const s = estado(m), a = deUuid(s?.a); if (!a || s.volteo || s.cerrado) return; let txt;
    if (por === "ph") { if (a.system.story.value < GASTAR.flip) return void ui.notifications.warn(t("NoPH")); await a.historia(-GASTAR.flip); txt = t("FlippedPH", { c: GASTAR.flip }); }
    else if (por === "mortal") txt = t("FlippedMortal");
    else if (por === "npc") { await a.update({ "system.flips.value": Math.max(0, a.system.flips.value - 1) }); txt = t("FlippedNPC"); }
    else if (por === "gafe") { if (!game.user.isGM) return; await a.historia(GANAR.complication3); txt = t("FlippedJinx", { n: GANAR.complication3 }); }
    else { const i = a.items.get(por); if (!i) return; if (a.system.story.value < 1) return void ui.notifications.warn(t("NoPH")); await a.historia(-1); txt = t("FlippedTalent", { n: i.name }); }
    Object.assign(s, { n: R.voltear(s.n), volteo: por, volteoTxt: txt }); return refresca(m, s);
  },
  /** Repetir con un talento: 2 Puntos de Historia, y te quedas con la nueva. */
  async repetir({ por }, m) {
    const s = estado(m), a = deUuid(s?.a), i = a?.items.get(por); if (!i || s.repetida || s.cerrado) return; if (a.system.story.value < 2) return void ui.notifications.warn(t("NoPH"));
    await a.historia(-2); const r = await tira("1d100"); Object.assign(s, { n: r.total, n0: r.total, repetida: true, volteo: "", volteoTxt: t("Rerolled", { n: i.name }), fallada: false }); await karma(a, s);
    await repinta(m, s, await cuerpo(s, m), { rolls: [...m.rolls, r].map(x => x.toJSON?.() ?? x) }); return TRAS[s.ctx]?.(m, s);
  },
  /** Cambiar un éxito por un fallo que te meta en problemas: 2 Puntos de Historia (página 105). */
  async fallar(d, m) { const s = estado(m), a = deUuid(s?.a); if (!a || s.fallada || s.cerrado || !resultado(s).exito) return; const g = await a.historia(GANAR.fail); Object.assign(s, { fallada: true, notas: [...(s.notas ?? []), t("FailedOnPurpose", { n: g })] }); return refresca(m, s); },
  /** Sugerencia del manual para el Karma: +2 o -2 a la siguiente tirada (página 83). La mesa decide si la usa. */
  async karma({ v }, m) { const s = estado(m); await delegar("karmaFlag", { a: s.a, v }); ui.notifications.info(t(v > 0 ? "KarmaNextGood" : "KarmaNextBad")); },
  /** Tirada enfrentada (página 82): quien pulsa tira contra esta. */
  async oponer(d, m) {
    const s = estado(m), a = mio(); if (!a) return void ui.notifications.warn(t("SelectActor")); if (a.uuid === s.a) return void ui.notifications.warn(t("OpposeSelf"));
    let k; if (a.esPJ) { const r = await pregunta({ titulo: t("Oppose"), contenido: campo(t("SkillLabel"), lista("k", Object.fromEntries(Object.keys(SKILLS).map(x => [x, `${nomSkill(x)} ${a.valor(x)} %`]).sort((x, y) => x[1].localeCompare(y[1]))), s.k in SKILLS ? s.k : "alertness"), "ancho") }); if (!r) return; k = r.k; }
    else { const op = { basic: `${t("Skill.basic")} ${a.system.basic} %`, ...(a.system.specialist ? { specialist: `${t("Skill.specialist")} ${a.system.specialist} %` } : {}), ...Object.fromEntries(a.system.skills.map(x => [x.name, `${x.name} ${x.value} %`])) }, r = await pregunta({ titulo: t("Oppose"), contenido: campo(t("SkillLabel"), lista("k", op, "basic"), "ancho") }); if (!r) return; k = r.k; }
    return tirar(a, k, { ctx: "opuesta", ref: m.id, titulo: k in SKILLS || ["basic", "specialist"].includes(k) ? nomSkill(k) : k });
  }
};
/** Al cambiar una tirada enfrentada, escribe quién gana frente a la original. */
TRAS.opuesta = async (m, s) => {
  const o = game.messages.get(s.ref), so = estado(o); if (!so) return; const g = R.enfrenta(resultado(s), resultado(so)), txt = g === 0 ? t("OpposedTie") : t("OpposedWin", { n: esc(g > 0 ? s.nombre : so.nombre) });
  const linea = `<p class="tts-vs">${t("OpposedVs", { a: esc(so.nombre), n: so.n, r: t(resultado(so).exito ? "Success" : "Failure") })}<br><strong>${txt}</strong></p>`; if (s.cuerpo === linea) return; s.cuerpo = linea; await repinta(m, s, await cuerpo(s, m));
};
