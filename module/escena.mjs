/** Desafíos y duelos (páginas 84 a 86), Puntos de Historia (páginas 104 a 107) y tiradas pedidas a la mesa. */
import { DIFS, GANAR, GASTAR, ID, nomSkill, PH, SKILLS, t } from "./config.mjs";
import * as R from "./reglas.mjs";
import { aviso, boton, campo, casilla, delegar, deUuid, entero, esc, estado, fichas, GM, lista, manda, mio, numero, pintar, pregunta, publica, repinta, signo } from "./utiles.mjs";
import { resultado, tirar, TRAS } from "./tirada.mjs";

const habs = (a = null) => Object.fromEntries(Object.keys(SKILLS).map(k => [k, a?.esPJ ? `${nomSkill(k)} ${a.valor(k)} %` : nomSkill(k)]).sort((x, y) => x[1].localeCompare(y[1])));
const difs = () => Object.fromEntries(Object.entries(DIFS).map(([d, v]) => [v, `${t(`Dif.${d}`)}${v ? ` ${signo(v)}` : ""}`]));
/** Quien pulsa elige con qué personaje tira; un personaje del Director usa la habilidad que tenga o la Básica. */
const claveDe = (a, k) => (a.esPJ ? k : a.system.skills.find(x => x.name.toLowerCase() === nomSkill(k).toLowerCase())?.name ?? "basic");

/* ------------------------------------------------ Desafíos ------------------------------------------------ */
export async function desafio() {
  const fila = i => `<div class="tts-fila">${lista(`k${i}`, { "": "—", ...habs() }, ["alertness", "investigation", "search", "", ""][i])}${lista(`m${i}`, difs(), 0)}</div>`;
  const r = await pregunta({ titulo: t("Challenge"), ancho: 520, contenido: `${campo(t("ChallengeName"), `<input type="text" name="titulo" value="">`, "ancho")}<p class="tts-pista">${t("ChallengeHint")}</p>${[0, 1, 2, 3, 4].map(fila).join("")}` });
  if (!r) return; const tiradas = [0, 1, 2, 3, 4].filter(i => r[`k${i}`]).map(i => ({ k: r[`k${i}`], mod: Number(r[`m${i}`]) || 0, hecho: null }));
  if (tiradas.length < 3) return void ui.notifications.warn(t("ChallengeMin"));
  const s = { tipo: "desafio", titulo: r.titulo || t("Challenge"), tiradas }; return publica(null, await pintaDesafio(s), { s });
}
async function pintaDesafio(s) {
  const hechas = s.tiradas.filter(x => x.hecho), ok = hechas.filter(x => x.hecho.exito).length, fin = hechas.length === s.tiradas.length, res = fin ? R.desafio(s.tiradas.length, ok) : null;
  return pintar("chat-desafio", { titulo: s.titulo, tiradas: s.tiradas.map((x, i) => ({ l: nomSkill(x.k), mod: x.mod ? signo(x.mod) : "", hecho: x.hecho, i })), ok, total: s.tiradas.length, fin, res: res ? t(`Result.${res}`) : "", resTxt: res ? t(`ResultText.${res}`) : "", clase: res ?? "", botones: s.tiradas.map((x, i) => (x.hecho ? null : boton({ do: "tiraDesafio", i, icon: "fa-solid fa-dice", l: `${nomSkill(x.k)}${x.mod ? ` ${signo(x.mod)}` : ""}`, for: "todos" }))).filter(Boolean) });
}
TRAS.desafio = (m, s) => delegar("enlazaDesafio", { desafio: s.ref, tirada: m.id });
GM.enlazaDesafio = async ({ desafio: id, tirada }) => {
  const m = game.messages.get(id), d = game.messages.get(tirada), s = estado(m), st = estado(d); if (s?.tipo !== "desafio" || st?.ctx !== "desafio" || st.ref !== id) return;
  const x = s.tiradas[st.datos.i]; if (!x || (x.hecho && x.hecho.msg !== tirada)) return; x.hecho = { nombre: st.nombre, n: st.n, exito: resultado(st).exito, msg: tirada }; return repinta(m, s, await pintaDesafio(s));
};

/* ------------------------------------------------ Duelos ------------------------------------------------ */
export async function duelo() {
  const a = mio(), rival = [...(game.user.targets ?? [])].find(x => x.actor && x.actor !== a)?.actor;
  const r = await pregunta({ titulo: t("Duel"), contenido: `${campo(t("DuelName"), `<input type="text" name="titulo" value="">`, "ancho")}<div class="tts-dos">${campo(t("DuelSideA"), `<input type="text" name="a" value="${esc(a?.name ?? "")}">`)}${campo(t("DuelSideB"), `<input type="text" name="b" value="${esc(rival?.name ?? "")}">`)}</div>${campo(t("DuelTarget"), numero("meta", 3, { min: 1, max: 9 }))}<p class="tts-pista">${t("DuelHint")}</p>` });
  if (!r) return; const s = { tipo: "duelo", titulo: r.titulo || t("Duel"), meta: entero(r.meta, 1, 9), lados: [{ nombre: r.a || t("DuelSideA"), v: 0, usadas: {} }, { nombre: r.b || t("DuelSideB"), v: 0, usadas: {} }], turno: 0, rondas: [], pend: null };
  return publica(null, await pintaDuelo(s), { s });
}
async function pintaDuelo(s) {
  const gana = s.lados.findIndex(l => l.v >= s.meta), B = [];
  if (gana < 0) { if (!s.pend) B.push({ do: "pideDuelo", icon: "fa-solid fa-dice", l: t("DuelCall", { n: s.lados[s.turno].nombre }), for: "todos" }); else if (!s.pend.b) B.push({ do: "respondeDuelo", icon: "fa-solid fa-reply", l: t("DuelAnswer", { n: s.lados[1 - s.pend.lado].nombre }), for: "todos" }); }
  return pintar("chat-duelo", { titulo: s.titulo, meta: s.meta, lados: s.lados.map((l, i) => ({ ...l, marcas: Array.from({ length: Math.min(200, s.meta) }, (_, n) => n < l.v), turno: gana < 0 && i === s.turno, gana: i === gana })), rondas: s.rondas.map(r => ({ ...r, l: r.ka === r.kb ? nomSkill(r.ka) : `${nomSkill(r.ka)} / ${nomSkill(r.kb)}`, txt: r.gana < 0 ? t("DuelTie") : t("DuelRound", { n: s.lados[r.gana].nombre }) })), pend: s.pend ? t("DuelPending", { n: s.lados[s.pend.lado].nombre, k: nomSkill(s.pend.k), r: s.pend.a.n }) : "", fin: gana >= 0 ? t("DuelWon", { n: s.lados[gana].nombre }) : "", botones: B.map(boton) });
}
TRAS.duelo = (m, s) => delegar("enlazaDuelo", { duelo: s.ref, tirada: m.id });
GM.enlazaDuelo = async ({ duelo: id, tirada }) => {
  const m = game.messages.get(id), d = game.messages.get(tirada), s = estado(m), st = estado(d); if (s?.tipo !== "duelo" || st?.ctx !== "duelo" || st.ref !== id) return;
  const ev = resultado(st), dato = { n: st.n, exito: ev.exito, msg: tirada, nombre: st.nombre }, D = st.datos; s.cerradas ??= []; if (s.cerradas.includes(tirada)) return;
  if (!D.responde) { if (s.pend && s.pend.a.msg !== tirada) return; if (!s.pend) { const l = s.lados[D.lado]; l.usadas[st.k] = (l.usadas[st.k] ?? 0) + 1; } s.pend = { lado: D.lado, k: st.k, a: dato, b: s.pend?.b ?? null }; }
  else { if (!s.pend || (s.pend.b && s.pend.b.msg !== tirada)) return; s.pend.b = dato; s.pend.kb = st.k; }
  if (s.pend?.b) {
    // Gana la ronda quien gana la tirada enfrentada; si nadie gana, el marcador se queda como está (página 85).
    const g = R.enfrenta({ exito: s.pend.a.exito, n: s.pend.a.n }, { exito: s.pend.b.exito, n: s.pend.b.n }), gana = g === 0 ? -1 : g > 0 ? s.pend.lado : 1 - s.pend.lado;
    if (gana >= 0) s.lados[gana].v++; s.rondas.push({ ka: s.pend.k, kb: s.pend.kb, a: s.pend.a.n, b: s.pend.b.n, na: s.lados[s.pend.lado].nombre, nb: s.lados[1 - s.pend.lado].nombre, gana }); s.turno = 1 - s.pend.lado; s.cerradas.push(s.pend.a.msg, s.pend.b.msg); s.pend = null;
  }
  return repinta(m, s, await pintaDuelo(s));
};

/* ------------------------------------------------ Puntos de Historia ------------------------------------------------ */
GM.historia = async ({ a, n, motivo }, user) => { const x = deUuid(a); if (!x?.esPJ) return 0; n = entero(n, -PH.max, PH.max); if (n < 0 && !manda(user, x)) return 0; if (n > 0 && !manda(user, x) && !user?.isGM) return 0; return x.historia(n); };
/** Gana puntos por un motivo del manual y lo cuenta en el chat; el Director puede devolverlos o retirarlos. */
export async function gana(a, n, motivo) { const g = await a.historia(n); return aviso(a, t("StoryGain", { n: g }), [esc(motivo), g < n ? t("StoryCap", { m: PH.max }) : ""], { tono: "bien", botones: g ? [{ do: "retira", n: g, icon: "fa-solid fa-rotate-left", l: t("StoryTakeBack"), for: "gm" }] : [] }); }
export async function gasta(a, n, motivo) { if (a.system.story.value < n) return void ui.notifications.warn(t("NoPH")); await a.historia(-n); return aviso(a, t("StorySpend", { n }), [esc(motivo)], { botones: [{ do: "devuelve", n, icon: "fa-solid fa-rotate-left", l: t("StoryRefund"), for: "gm", tip: t("StoryRefundTip") }] }); }
export async function menuHistoria(a) {
  if (!a?.isOwner) return; const G = { captured: GANAR.captured, signature: GANAR.signature, entertain: GANAR.entertain }, S = { minor: GASTAR.minor, major: GASTAR.major };
  const r = await pregunta({ titulo: t("StoryPoints"), ancho: 520, contenido: `<p class="tts-valor"><strong>${esc(a.name)}</strong> <span>${a.system.story.value} / ${PH.max}</span></p>
    <fieldset class="tts-auto"><legend>${t("StoryEarn")}</legend>${fichas("que", { ...Object.fromEntries(Object.entries(G).map(([k, v]) => [`g.${k}.${v}`, { l: `${t(`Earn.${k}`)} +${v}` }])), ...Object.fromEntries(Object.entries(S).map(([k, v]) => [`s.${k}.${v}`, { l: `${t(`Spend.${k}`)} −${v}` }])), "s.clue.0": { l: t("Spend.clue") }, "s.kit.0": { l: t("Spend.kit") }, "s.talent.0": { l: t("Spend.talent") }, "x.other.0": { l: t("Spend.other") } }, "s.clue.0", { cls: "tts-opciones" })}</fieldset>
    <div class="tts-dos">${campo(t("StoryAmount"), numero("n", 1, { min: -12, max: 12 }))}${campo(t("StoryWhy"), `<input type="text" name="nota" value="">`)}</div><p class="tts-pista">${t("StoryHint")}</p>` });
  if (!r) return; const [tipo, k, fijo] = r.que.split("."), n = Number(fijo) || Math.abs(r.n) || 1, motivo = [t(`${tipo === "g" ? "Earn" : "Spend"}.${k}`), r.nota].filter(Boolean).join(" · ");
  if (tipo === "g" || (tipo === "x" && r.n > 0)) return gana(a, n, motivo); return gasta(a, n, motivo);
}
/** Activa una complicación: 3 o 6 Puntos de Historia (página 75). */
export const complica = (a, item, i) => { const o = item.system.options[i]; return o ? gana(a, o.ph, `${item.name}: ${o.text}`) : null; };

/* ------------------------------------------------ Pedir una tirada ------------------------------------------------ */
export async function pedir() {
  const r = await pregunta({ titulo: t("AskRoll"), contenido: `${campo(t("SkillLabel"), lista("k", habs(), "alertness"), "ancho")}${campo(t("Difficulty"), lista("mod", difs(), 0), "ancho")}${campo(t("AskWhy"), `<input type="text" name="nota" value="">`, "ancho")}` });
  if (!r) return; const mod = Number(r.mod) || 0; return aviso(null, t("AskRollTitle", { n: nomSkill(r.k) }), [esc(r.nota), mod ? t("AskRollMod", { n: signo(mod) }) : ""], { botones: [{ do: "tiraPedida", k: r.k, mod, icon: "fa-solid fa-dice", l: t("RollSkill", { n: nomSkill(r.k) }), for: "todos" }] });
}
export const HACER = {
  async tiraDesafio({ i }, m) { const s = estado(m), x = s.tiradas[i], a = mio(); if (!a) return void ui.notifications.warn(t("SelectActor")); if (x.hecho) return; return tirar(a, claveDe(a, x.k), { ctx: "desafio", ref: m.id, datos: { i }, titulo: a.esPJ ? undefined : nomSkill(x.k), pre: x.mod ? [{ l: s.titulo, v: x.mod }] : [] }); },
  async pideDuelo(d, m) {
    const s = estado(m), a = mio(); if (!a) return void ui.notifications.warn(t("SelectActor")); if (s.pend) return; const lado = s.turno, us = s.lados[lado].usadas;
    const r = await pregunta({ titulo: t("DuelCall", { n: s.lados[lado].nombre }), contenido: `${campo(t("SkillLabel"), lista("k", habs(a), "vehicles"), "ancho")}<p class="tts-pista">${t("DuelRepeatHint")}</p>` }); if (!r) return; const v = us[r.k] ?? 0;
    return tirar(a, claveDe(a, r.k), { ctx: "duelo", ref: m.id, titulo: a.esPJ ? undefined : nomSkill(r.k), datos: { lado }, pre: v ? [{ l: t("DuelRepeat", { n: v }), v: -2 * v }] : [], antes: st => { st.k = r.k; } });
  },
  async respondeDuelo(d, m) {
    const s = estado(m), a = mio(); if (!a) return void ui.notifications.warn(t("SelectActor")); if (!s.pend || s.pend.b) return;
    const r = await pregunta({ titulo: t("DuelAnswer", { n: s.lados[1 - s.pend.lado].nombre }), contenido: `${campo(t("SkillLabel"), lista("k", habs(a), s.pend.k), "ancho")}<p class="tts-pista">${t("DuelAnswerHint", { r: s.pend.a.n })}</p>` }); if (!r) return;
    return tirar(a, claveDe(a, r.k), { ctx: "duelo", ref: m.id, titulo: a.esPJ ? undefined : nomSkill(r.k), datos: { lado: 1 - s.pend.lado, responde: true }, antes: st => { st.k = r.k; } });
  },
  async tiraPedida({ k, mod }) { const a = mio(); if (!a) return void ui.notifications.warn(t("SelectActor")); return tirar(a, claveDe(a, k), { titulo: a.esPJ ? undefined : nomSkill(k), pre: mod ? [{ l: t("AskedMod"), v: mod }] : [] }); },
  async devuelve({ n }, m) { if (!game.user.isGM) return; const a = game.actors.get(m.speaker.actor) ?? deUuid(m.getFlag(ID, "a")); if (!a) return; await a.historia(n); return m.update({ content: m.content.replace(/<div class="tts-botones">[\s\S]*?<\/div>/, `<p class="tts-hecho">${t("StoryRefunded", { n })}</p>`) }); },
  async retira({ n }, m) { if (!game.user.isGM) return; const a = game.actors.get(m.speaker.actor); if (!a) return; await a.historia(-n); return m.update({ content: m.content.replace(/<div class="tts-botones">[\s\S]*?<\/div>/, `<p class="tts-hecho">${t("StoryTaken", { n })}</p>`) }); }
};
