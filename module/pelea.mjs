/** Peleas (páginas 88 a 103): ataques y sus opciones, defensa, daño, absorción, estados, recuperación y otros peligros. */
import { ESTADOS, ID, lee, nomSkill, t, VENENOS } from "./config.mjs";
import * as R from "./reglas.mjs";
import { aviso, blancos, boton, campo, caras, casilla, delegar, deUuid, entero, esc, estado, fichas, GM, manda, marca, mio, numero, pintar, pregunta, publica, repinta, retrato, tira } from "./utiles.mjs";
import { cuerpo, resultado, tirar, TRAS } from "./tirada.mjs";

const tiene = (a, k) => a.items.some(i => i.type === "talent" && i.system.key === k && i.system.learned);
/* ------------------------------------------------ Armas ------------------------------------------------ */
/** Las armas que un personaje puede usar ahora: sin armas, armas sueltas y las de sus kits activos. */
export function armas(a) {
  const l = [], pj = a.esPJ;
  if (pj) l.push({ ref: "u", name: t("Unarmed"), img: "", skill: "melee", value: 0, damage: 2, uses: 1, tags: [], reload: "", short: 0, note: "", empty: false, jammed: false, unarmed: true });
  for (const i of a.items) {
    if (i.type === "weapon" && (i.system.equipped || !pj)) l.push({ ...i.system.toObject(), ref: `w.${i.id}`, name: i.name, img: i.img });
    if (i.type === "kit" && i.system.active) i.system.toObject().weapons.forEach((w, n) => l.push({ ...w, ref: `k.${i.id}.${n}`, img: i.img, kit: i.name, firma: i.system.signature }));
  }
  return l.map(w => ({ ...w, unarmed: w.unarmed || /sin armas/i.test(w.note ?? ""), pct: pj ? a.valor(w.skill) : w.value || a.valor("specialist"), ranged: w.skill === "ranged" || w.tags.includes("thrown") }));
}
export const armaDe = (a, ref) => armas(a).find(w => w.ref === ref) ?? null;
/** Cambia el estado de un arma (vacía, atascada), esté suelta o dentro de un kit. */
export async function ponArma(a, ref, cambio) {
  const [q, id, n] = String(ref).split("."), i = a.items.get(id); if (!i) return;
  if (q === "w") return i.update(Object.fromEntries(Object.entries(cambio).map(([k, v]) => [`system.${k}`, v])));
  const l = i.system.toObject().weapons; Object.assign(l[Number(n)], cambio); return i.update({ "system.weapons": l });
}
export async function recargar(a, ref) { const w = armaDe(a, ref); if (!w) return; if (w.jammed) return void ui.notifications.warn(t("Jammed", { n: w.name })); await ponArma(a, ref, { empty: false }); await gasta(a, w.tags.includes("quickReload") ? "free" : "main"); return aviso(a, t("Reload"), [t("Reloaded", { n: esc(w.name) })]); }
/** Apunta una acción del turno como hecha. */
export async function gasta(a, cual) { if (a.inCombat && !a.system.turn[cual]) await a.update({ [`system.turn.${cual}`]: true }); }
const etiquetas = w => [...w.tags.map(x => t(`Tag.${x}`)), w.reload ? t("TagReload", { x: w.reload }) : "", w.short ? t(w.short > 1 ? "TagShortN" : "TagShort", { n: w.short }) : "", w.incendiary ? t("TagIncendiary", { x: w.incendiary }) : "", w.charge ? t("TagCharge", { x: w.charge }) : ""].filter(Boolean);
export const textoArma = w => etiquetas(w).join(", ");

/* ------------------------------------------------ Ataque ------------------------------------------------ */
const opcionesDe = (w, c) => ["basic", ...(w.skill === "melee" && !w.ranged ? ["zas"] : []), ...(w.ranged && (c?.initiative ?? 1) >= 1 ? ["pam"] : []), ...(w.reload && !w.tags.includes("single") && !w.empty ? ["ratatata"] : [])];
const combatienteDe = a => game.combat?.combatants.find(c => c.actor === a) ?? null;
export async function atacar(a, ref, { rapido = false } = {}) {
  if (!a?.isOwner) return; const w = armaDe(a, ref); if (!w) return;
  if (w.jammed) return void ui.notifications.warn(t("Jammed", { n: w.name })); if (w.empty) return void ui.notifications.warn(t("Empty", { n: w.name }));
  const c = combatienteDe(a), ops = opcionesDe(w, c), bl = blancos().filter(b => b.uuid !== a.uuid);
  const extra = `<fieldset class="tts-auto"><legend>${esc(w.name)} · ${w.damage}dX${textoArma(w) ? ` · ${esc(textoArma(w))}` : ""}</legend>
    ${fichas("op", Object.fromEntries(ops.map(o => [o, { html: `<b>${t(`Option.${o}`)}</b>`, tip: t(`OptionTip.${o}`) }])), "basic", { cls: "tts-opciones" })}
    ${ops.includes("ratatata") ? casilla("zona", t("WholeZone"), false) : ""}
    ${w.ranged ? `<div class="tts-dos">${campo(t("Obstructed"), numero("obst", 0, { min: 0, max: 4 }))}${w.short ? casilla("lejos", t("BeyondShort"), false) : ""}</div>${casilla("tumbado", t("TargetProneFar"), false)}` : ""}
    ${!a.esPJ && /manada/i.test(a.system.tags) ? campo(t("PackMates"), numero("manada", 0, { min: 0, max: 9 })) : ""}
    <p class="tts-pista">${bl.length ? t("Targets", { n: esc(bl.map(b => b.name).join(", ")) }) : t("NoTargets")}</p></fieldset>`;
  const pre = w.tags.includes("hardHandling") ? [{ l: t("Tag.hardHandling"), v: -2, on: false }] : [];
  const partesExtra = r => { const p = []; if (r.op === "pam") p.push({ l: t("Option.pam"), v: 2 }); if (r.op === "zas" && w.tags.includes("sweeping")) p.push({ l: t("Tag.sweeping"), v: 2 }); if (r.obst) p.push({ l: t("Obstructed"), v: -2 * r.obst }); if (r.lejos) p.push({ l: t("BeyondShort"), v: -2 }); if (r.tumbado) p.push({ l: t("TargetProneFar"), v: -2 }); if (r.manada) p.push({ l: t("PackMates"), v: 2 * r.manada }); return p; };
  const antes = async s => {
    const op = s.datos.form?.op ?? "basic", u = R.cifras(s.n0).u, ev = resultado(s), notas = [];
    // Munición y roturas (páginas 93 y 115).
    if (op === "ratatata") { await ponArma(a, ref, { empty: true }); notas.push(t("EmptiedNote")); }
    else if (w.tags.includes("single")) { await ponArma(a, ref, { empty: true }); notas.push(t("SingleNote")); }
    else if (w.reload && op !== "pam" && R.enRango(w.reload, u)) { const atasca = ev.karma === "bad"; await ponArma(a, ref, atasca ? { empty: true, jammed: true } : { empty: true }); notas.push(t(atasca ? "JamNote" : "ReloadNote")); }
    if (w.tags.includes("fragile") && ev.karma) { await ponArma(a, ref, { jammed: true }); notas.push(t("BrokenNote")); }
    if (w.tags.includes("thrown")) notas.push(t("ThrownNote"));
    if (op === "pam" && c && game.combat) { await delegar("iniciativa", { c: c.id, v: Math.max(0, (c.initiative ?? 0) - 2) }); notas.push(t("PamNote")); }
    if (ev.karma === "bad" && lee("automate")) { await a.setFlag(ID, "karma", -2); notas.push(t("BadKarmaNext")); }
    await gasta(a, "main"); s.datos.op = op; s.datos.zona = !!s.datos.form?.zona; s.notas = [...(s.notas ?? []), ...notas];
  };
  return tirar(a, a.esPJ ? w.skill : "ataque", { rapido, ctx: "ataque", titulo: a.esPJ ? `${nomSkill(w.skill)} · ${w.name}` : w.name, valor: w.pct, pre, extra, partesExtra, antes, datos: { arma: w, blancos: bl.map(b => { const x = deUuid(b.uuid); return { ...b, def: null, sin: !!x && !x.esPJ && !x.system.defense, res: null }; }) } });
}
/** El resultado del ataque contra cada blanco (página 94): acierta si tiene éxito y supera a la defensa; el empate falla. */
function resuelve(s) {
  const ev = resultado(s);
  for (const b of s.datos.blancos) b.res = !ev.exito ? "miss" : b.def ? (b.def.exito && b.def.n >= s.n ? "miss" : "hit") : b.sin ? "hit" : null;
  return ev;
}
TRAS.ataque = async (m, s) => {
  const ev = resuelve(s), D = s.datos, w = D.arma, B = [], lineas = [];
  const onom = { zas: t("Option.zas"), pam: t("Option.pam"), ratatata: t("Option.ratatata") }[D.op] ?? "";
  if (!D.blancos.length) { if (ev.exito) B.push({ do: "dano", i: -1, icon: "fa-solid fa-burst", l: t("RollDamage") }); }
  D.blancos.forEach((b, i) => {
    const x = deUuid(b.uuid), frag = x && !x.esPJ && x.system.fragile;
    lineas.push(`<li class="${b.res ?? "espera"}"><b>${esc(b.name)}</b> <span>${b.res === "hit" ? t("Hit") : b.res === "miss" ? (ev.exito ? t("Defended", { n: b.def?.n ?? "" }) : t("Miss")) : t("AwaitDefense")}</span></li>`);
    if (ev.exito && !b.res) { B.push({ do: "defender", i, icon: "fa-solid fa-shield-halved", l: t("DefendAs", { n: b.name }), for: "target" }); B.push({ do: "sinDefensa", i, icon: "fa-solid fa-xmark", l: t("NoDefense", { n: b.name }), for: "target" }); }
    if (b.res === "hit" && !b.hecho) {
      if (ev.karma === "good" && frag) B.push({ do: "tumbar", i, icon: "fa-solid fa-star", l: t("KarmaKO", { n: b.name }) });
      else if (D.op === "zas") B.push({ do: "zas", i, icon: "fa-solid fa-hand-fist", l: t("ZasChoose", { n: b.name }) });
      else B.push({ do: "dano", i, icon: "fa-solid fa-burst", l: t("DamageTo", { n: b.name }) });
    }
  });
  s.cuerpo = `<p class="tts-arma">${onom ? `<em class="tts-onom">${onom}</em> ` : ""}<b>${esc(w.name)}</b> · ${w.damage}dX${textoArma(w) ? ` · ${esc(textoArma(w))}` : ""}${w.note ? ` · ${esc(w.note)}` : ""}</p>${lineas.length ? `<ul class="tts-blancos">${lineas.join("")}</ul>` : ""}`;
  s.botones = B; return repinta(m, s, await cuerpo(s, m));
};
GM.iniciativa = async ({ c, v }) => game.combat?.combatants.get(c)?.update({ initiative: entero(v, 0, 99) });
/** Enlaza una defensa con su ataque: lo hace el director, leyendo las dos tarjetas. */
GM.enlazaDefensa = async ({ ataque, defensa }) => {
  const m = game.messages.get(ataque), d = game.messages.get(defensa), s = estado(m), sd = estado(d); if (s?.ctx !== "ataque" || sd?.ctx !== "defensa" || sd.ref !== ataque) return;
  const b = s.datos.blancos[sd.datos.i]; if (!b || b.uuid !== sd.a || b.hecho) return; const ev = resultado(sd); b.def = { n: sd.n, exito: ev.exito, msg: defensa }; return TRAS.ataque(m, s);
};
GM.sinDefensa = async ({ ataque, i }, user) => { const m = game.messages.get(ataque), s = estado(m), b = s?.datos.blancos[i]; if (!b || b.def || b.res || !manda(user, deUuid(b.uuid))) return; b.sin = true; return TRAS.ataque(m, s); };
GM.hecho = async ({ ataque, i }) => { const m = game.messages.get(ataque), s = estado(m), b = s?.datos.blancos[i]; if (!b) return; b.hecho = true; return TRAS.ataque(m, s); };
TRAS.defensa = async (m, s) => {
  const ev = resultado(s), a = deUuid(s.a), B = [];
  if (ev.karma === "good") B.push({ do: "recuperar", n: s.datos.sinArmas && a && tiene(a, "boxeador") ? 2 : 1, icon: "fa-solid fa-heart-pulse", l: t("KarmaRecover", { n: s.datos.sinArmas && a && tiene(a, "boxeador") ? 2 : 1 }) });
  if (ev.karma === "bad" && a && lee("automate") && !a.has("prone")) { await marca(a, "prone", true); s.notas = [...new Set([...(s.notas ?? []), t("KarmaProne")])]; }
  s.botones = B; await repinta(m, s, await cuerpo(s, m)); return delegar("enlazaDefensa", { ataque: s.ref, defensa: m.id });
};

/* ------------------------------------------------ Daño ------------------------------------------------ */
/** Tira dados de daño que explotan con 6; cada 4, 5 o 6 es un punto (página 22). */
export const tiraDano = n => tira(`${Math.max(1, n)}d6x6cs>=4`);
export const tiraReserva = n => tira(`${Math.max(1, n)}d6cs>=4`);
const dados = r => caras(r).map(c => `<i class="tts-dado${c === 6 ? " pum" : c >= 4 ? " si" : ""}">${c}</i>`).join("");
/** Crea la tarjeta de daño contra un blanco. */
export async function danar(origen, blanco, n, { titulo = "", tags = [], partes = [], ref = "", i = -1, karma = false, puno = false } = {}) {
  const r = await tiraDano(n), b = deUuid(blanco);
  const s = { tipo: "dano", a: origen?.uuid ?? "", nombre: origen?.name ?? "", b: blanco ?? "", bn: b?.name ?? "", n, total: r.total, dados: dados(r), titulo, tags, partes, ref, i, karma, puno, abs: null, aplicado: null };
  return publica(origen, await pintaDano(s), { s }, { rolls: [r] });
}
async function pintaDano(s) {
  const b = deUuid(s.b), a = deUuid(s.a), B = [], neto = Math.max(0, s.total - (s.abs?.total ?? 0));
  if (b && !s.aplicado) {
    const prot = Math.max(0, (b.esPJ ? b.system.protection : b.system.protection.dice) - (s.tags.includes("severing") ? 1 : 0));
    if (prot > 0 && !s.abs && s.total > 0) B.push({ do: "absorber", icon: "fa-solid fa-shield", l: t("Absorb", { n: prot }), for: "target" });
    if (neto > 0) {
      B.push({ do: "aplicar", modo: "vit", icon: "fa-solid fa-heart-crack", l: t("LoseVitality", { n: neto }), for: "target" });
      const alt = s.tags.includes("grabbing") ? ["pinned"] : s.tags.includes("paralyzing") ? ["stunned", "paralyzed"] : s.tags.includes("terror") ? ["frightened"] : ["wounded", ...(s.tags.includes("nonLethal") ? [] : ["mortal"])];
      for (const e of alt) if (["wounded", "mortal"].includes(e) ? b.puede(e) : e === "paralyzed" ? b.puede("mortal") && !b.has(e) : e === "stunned" ? b.puede("wounded") && !b.has(e) : !b.has(e)) B.push({ do: "aplicar", modo: e, icon: "fa-solid fa-bandage", l: t("TakeInstead", { e: t(`State.${e}`) }), for: "target", tip: t(`StateTip.${e}`) });
    } else B.push({ do: "aplicar", modo: "nada", icon: "fa-solid fa-check", l: t("NoLoss"), for: "target" });
    if (s.karma && !s.repetido) B.push({ do: "otroDano", icon: "fa-solid fa-dice", l: t("RerollDamageKarma") });
    if (s.puno && a && tiene(a, "gancho-de-izquierda") && !s.gancho) B.push({ do: "gancho", icon: "fa-solid fa-hand-fist", l: t("LeftHook") });
  } else if (s.aplicado) B.push({ do: "deshacer", icon: "fa-solid fa-rotate-left", l: t("Undo"), for: "target" });
  return pintar("chat-dano", { actor: s.nombre, img: retrato(a), blanco: s.bn, titulo: s.titulo, n: s.n, total: s.total, dados: s.dados, abs: s.abs, neto, partes: s.partes, aplicado: s.aplicado?.txt, onom: s.total >= 4 ? t("OnomHit3") : s.total >= 2 ? t("OnomHit2") : s.total === 1 ? t("OnomHit1") : t("OnomHit0"), botones: B.map(boton) });
}
const redano = async (m, s, extra = {}) => repinta(m, s, await pintaDano(s), extra);
GM.absorbe = async ({ msg }, user) => {
  const m = game.messages.get(msg), s = estado(m), b = deUuid(s?.b); if (s?.tipo !== "dano" || !b || s.abs || s.aplicado || !manda(user, b)) return;
  const n = Math.max(0, (b.esPJ ? b.system.protection : b.system.protection.dice) - (s.tags.includes("severing") ? 1 : 0)); if (!n) return; const r = await tiraReserva(n); s.abs = { n, total: r.total, dados: dados(r) }; return redano(m, s, { rolls: [...m.rolls, r].map(x => x.toJSON?.() ?? x) });
};
/** Aplica el daño: pierde Vitalidad o adquiere un estado en su lugar (página 95). Guarda cómo estaba para poder deshacerlo. */
GM.aplicaDano = async ({ msg, modo }, user) => {
  const m = game.messages.get(msg), s = estado(m), b = deUuid(s?.b); if (s?.tipo !== "dano" || !b || s.aplicado || !manda(user, b)) return;
  const neto = Math.max(0, s.total - (s.abs?.total ?? 0)), antes = { vit: b.system.vitality.value, puestos: [] }, pon = async e => { if (!b.has(e)) { await marca(b, e, true); antes.puestos.push(e); } }; let txt;
  if (modo === "nada" || !neto) txt = t("AppliedNone");
  else if (modo === "vit") {
    const v = Math.max(0, antes.vit - neto); await b.update({ "system.vitality.value": v }); txt = t("AppliedLoss", { n: neto, v });
    if (v === 0) { if (b.has("mortal")) { await pon("dead"); txt += ` ${t("AppliedDead")}`; } else { await pon("out"); txt += ` ${t("AppliedOut")}`; } }
  } else if (Object.hasOwn(ESTADOS, modo)) {
    if (["wounded", "mortal"].includes(modo) && !b.puede(modo)) return; await pon(modo); txt = t("AppliedState", { e: t(`State.${modo}`) });
    if (modo === "frightened") await b.update({ "system.vitality.value": b.system.vitality.now });
  } else return;
  s.aplicado = { modo, antes, txt }; await redano(m, s); if (s.ref && s.i >= 0) await GM.hecho({ ataque: s.ref, i: s.i });
};
GM.deshaceDano = async ({ msg }, user) => {
  const m = game.messages.get(msg), s = estado(m), b = deUuid(s?.b); if (s?.tipo !== "dano" || !b || !s.aplicado || !manda(user, b)) return;
  await b.update({ "system.vitality.value": s.aplicado.antes.vit }); for (const e of s.aplicado.antes.puestos) await marca(b, e, false); s.aplicado = null; return redano(m, s);
};
/** El director puede dejar Fuera de combate o poner un estado a un blanco de un ataque, a petición del atacante. */
GM.golpe = async ({ ataque, i, estados }, user) => {
  const m = game.messages.get(ataque), s = estado(m), b = s?.datos.blancos[i], x = deUuid(b?.uuid), a = deUuid(s?.a); if (!x || b.res !== "hit" || b.hecho || !manda(user, a)) return;
  for (const e of [].concat(estados).filter(e => ["out", "pinned", "prone"].includes(e))) { await marca(x, e, true); if (e === "out") await x.update({ "system.vitality.value": 0 }); }
  b.hecho = true; return TRAS.ataque(m, s);
};
/** Recuperar Vitalidad con dados de recuperación (página 22). */
export async function recupera(a, n, titulo) {
  const r = await tiraReserva(n), v = a.system.vitality, nuevo = Math.min(v.now, v.value + r.total); if (nuevo !== v.value) await a.update({ "system.vitality.value": nuevo });
  return aviso(a, titulo ?? t("Recover"), [`<span class="tts-dados">${dados(r)}</span>`, t("Recovered", { n: r.total, v: nuevo, m: v.now })], { rolls: [r], tono: "bien" });
}
export async function aliento(a) { if (!a?.isOwner) return; await gasta(a, "main"); return recupera(a, 2, t("CatchBreath")); }

export const HACER = {
  async defender({ i }, m) {
    const s = estado(m), b = s.datos.blancos[i], a = deUuid(b?.uuid); if (!a?.isOwner || b.def || b.res) return;
    if (a.system.stacks.intoxicated > 0) return void ui.notifications.warn(t("CannotDefendDrunk")); if (a.has("paralyzed") || a.has("out")) return void ui.notifications.warn(t("CannotDefend"));
    const w = s.datos.arma; let k, sinArmas = false, titulo;
    if (a.esPJ) {
      const op = { melee: { l: `${nomSkill("melee")} ${a.valor("melee")} %`, tip: t("DefMeleeTip") }, agility: { l: `${nomSkill("agility")} ${a.valor("agility")} %`, tip: t("DefAgilityTip") } };
      const r = await pregunta({ titulo: t("Defend"), contenido: `<p>${t(w.ranged ? "DefRangedHelp" : "DefMeleeHelp")}</p>${fichas("k", op, "melee", { cls: "tts-opciones" })}${casilla("sinArmas", t("DefUnarmed"), false)}` }); if (!r) return; k = r.k; sinArmas = r.sinArmas; titulo = `${t("Defense")} · ${nomSkill(k)}`;
    } else { if (!a.system.defense) return void ui.notifications.warn(t("NoDefenseValue", { n: a.name })); k = "defense"; titulo = t("Defense"); }
    return tirar(a, k, { ctx: "defensa", ref: m.id, titulo, datos: { i, sinArmas }, intro: `<p class="tts-pista">${t("DefendHint", { n: s.n })}</p>` });
  },
  sinDefensa({ i }, m) { return delegar("sinDefensa", { ataque: m.id, i }); },
  async dano({ i }, m, ev) {
    const s = estado(m), a = deUuid(s.a), D = s.datos, w = D.arma, b = D.blancos[i], r = resultado(s), partes = [{ l: w.name, v: w.damage }]; if (!a) return;
    if (D.op === "pam") partes.push({ l: t("Option.pam"), v: 1 }); if (D.op === "ratatata" && !D.zona) partes.push({ l: t("Option.ratatata"), v: 2 });
    if (w.tags.includes("slashing") && (!b?.def || !b.def.exito)) partes.push({ l: t("Tag.slashing"), v: 1 }); if (w.tags.includes("precise") && r.karma === "good") partes.push({ l: t("Tag.precise"), v: 2 });
    if (w.unarmed && a.esPJ && tiene(a, "gancho-de-izquierda")) partes.push({ l: t("IronFists"), v: 1 });
    if (ev?.shiftKey) { const x = await pregunta({ titulo: t("RollDamage"), contenido: campo(t("ExtraDice"), numero("n", 0, { min: -9, max: 9 })) }); if (!x) return; if (x.n) partes.push({ l: t("ExtraDice"), v: x.n }); }
    return danar(a, b?.uuid ?? "", partes.reduce((x, p) => x + p.v, 0), { titulo: w.name, tags: w.tags, partes, ref: m.id, i, karma: r.karma === "good", puno: !!w.unarmed });
  },
  /** ¡Zas!: elige dos entre 1dX de daño, Inmovilizado y Tumbado (página 93). */
  async zas({ i }, m) {
    const s = estado(m), a = deUuid(s.a), b = s.datos.blancos[i]; if (!a) return;
    const r = await pregunta({ titulo: t("Option.zas"), contenido: `<p>${t("ZasHelp")}</p>${fichas("e", { dano: t("ZasDamage"), pinned: t("State.pinned"), prone: t("State.prone") }, ["pinned", "prone"], { tipo: "checkbox", cls: "tts-opciones" })}`, render: el => el.addEventListener("change", () => { const c = [...el.querySelectorAll("[name=e]")]; if (c.filter(x => x.checked).length > 2) c.find(x => x.checked && x !== el.ownerDocument.activeElement).checked = false; }) });
    if (!r || !r.e?.length) return; const e = r.e.slice(0, 2), est = e.filter(x => x !== "dano");
    if (e.includes("dano")) { await danar(a, b.uuid, 1, { titulo: t("Option.zas"), tags: s.datos.arma.tags, ref: "", i: -1 }); }
    return delegar("golpe", { ataque: m.id, i, estados: est });
  },
  tumbar({ i }, m) { return delegar("golpe", { ataque: m.id, i, estados: ["out"] }); },
  absorber(d, m) { return delegar("absorbe", { msg: m.id }); },
  aplicar({ modo }, m) { return delegar("aplicaDano", { msg: m.id, modo }); },
  deshacer(d, m) { return delegar("deshaceDano", { msg: m.id }); },
  /** Buen Karma en el ataque: puedes descartar el daño y tirarlo otra vez; te quedas con el nuevo (página 94). */
  async otroDano(d, m) { const s = estado(m); if (s.aplicado || s.repetido) return; const r = await tiraDano(s.n); Object.assign(s, { total: r.total, dados: dados(r), repetido: true, abs: null }); return redano(m, s, { rolls: [...m.rolls, r].map(x => x.toJSON?.() ?? x) }); },
  /** Gancho de izquierda: +2dX por 1 Punto de Historia, después de ver el daño (página 68). */
  async gancho(d, m) { const s = estado(m), a = deUuid(s.a); if (!a || s.aplicado || s.gancho) return; if (a.system.story.value < 1) return void ui.notifications.warn(t("NoPH")); await a.historia(-1); const r = await tiraDano(2); Object.assign(s, { total: s.total + r.total, dados: s.dados + dados(r), gancho: true, partes: [...s.partes, { l: t("LeftHookPart"), v: 2 }], n: s.n + 2 }); return redano(m, s, { rolls: [...m.rolls, r].map(x => x.toJSON?.() ?? x) }); },
  async recuperar({ n }, m) { const s = estado(m), a = deUuid(s.a); if (!a?.isOwner || s.recuperado) return; s.recuperado = true; s.botones = []; await repinta(m, s, await cuerpo(s, m)); return recupera(a, n); },
  /** Un peligro que se resuelve con una tirada: cada cual tira por su personaje. */
  async peligro({ tipo, mod, k, pot }, m) { const a = mio(); if (!a?.isOwner) return void ui.notifications.warn(t("SelectActor")); return tirar(a, a.esPJ ? k : "basic", { ctx: "peligro", pre: mod ? [{ l: t(`Hazard.${tipo}`), v: mod }] : [], datos: { tipo, pot } }); },
  async danoPeligro({ n, titulo }, m) { const s = estado(m), a = deUuid(s?.a ?? "") ?? deUuid(blancos()[0]?.uuid); if (!a) return void ui.notifications.warn(t("SelectActor")); return danar(null, a.uuid, n, { titulo }); },
  async estadoPropio({ e }, m) { const s = estado(m), a = deUuid(s.a); if (!a?.isOwner) return; return ponEstado(a, e, true); }
};
/** Consecuencias de los otros peligros (páginas 102 y 103). */
TRAS.peligro = async (m, s) => {
  const ev = resultado(s), a = deUuid(s.a), D = s.datos, B = [], L = [];
  if (D.tipo === "fall") { if (!ev.exito) { const e = a?.has("wounded") ? "out" : "wounded"; L.push(t("FallFail", { e: t(`State.${e}`) })); B.push({ do: "estadoPropio", e, icon: "fa-solid fa-person-falling", l: t("TakeState", { e: t(`State.${e}`) }) }); } else L.push(t("FallOk")); }
  if (D.tipo === "drown") { if (!ev.exito) { L.push(t("DrownFail")); B.push({ do: "danoPeligro", n: 1, titulo: t("Hazard.drown"), icon: "fa-solid fa-water", l: t("DamageN", { n: 1 }) }); } else L.push(t("DrownOk")); }
  if (D.tipo === "fire") { L.push(t("FireAlways")); B.push({ do: "danoPeligro", n: 1, titulo: t("Hazard.fire"), icon: "fa-solid fa-fire", l: t("DamageN", { n: 1 }) }); if (!ev.exito) { L.push(t("FireFail")); B.push({ do: "estadoPropio", e: "burning", icon: "fa-solid fa-fire-flame-curved", l: t("TakeState", { e: t("State.burning") }) }); } }
  if (D.tipo === "poison") { D.veneno ??= (await tira("1d100")).total; const v = R.evalua(D.veneno, D.pot), g = R.enfrenta(ev, v); L.push(t("PoisonRoll", { n: D.veneno, p: D.pot, r: t(v.exito ? "Success" : "Failure") })); L.push(t(!v.exito ? "PoisonNone" : g > 0 ? "PoisonInitial" : ev.exito ? "PoisonLong" : "PoisonDouble")); }
  s.cuerpo = L.map(x => `<p>${x}</p>`).join(""); s.botones = B; return repinta(m, s, await cuerpo(s, m));
};

/* ------------------------------------------------ Estados ------------------------------------------------ */
/** Pone o quita un estado. Los acumulables (Agotado, Intoxicado) suben o bajan un nivel. */
export async function ponEstado(a, id, activo = true) {
  if (!a || !Object.hasOwn(ESTADOS, id)) return; const max = ESTADOS[id].n;
  if (max) {
    const v = a.system.stacks[id], n = Math.max(0, Math.min(max + (id === "intoxicated" ? 1 : 0), v + (activo ? 1 : -1)));
    if (id === "intoxicated" && n > max) { await marca(a, "out", true); return aviso(a, t("State.intoxicated"), [t("DrunkCollapse")]); }
    await a.update({ [`system.stacks.${id}`]: n }); return marca(a, id, n > 0);
  }
  if (id === "mortal" && activo && !a.puede("mortal")) return void ui.notifications.warn(t("CannotState", { e: t("State.mortal") }));
  if (id === "wounded" && activo && !a.has("wounded") && !a.puede("wounded")) return void ui.notifications.warn(t("CannotState", { e: t("State.wounded") }));
  return marca(a, id, activo);
}
/** Fin de la pelea (página 99): todos recuperan la Vitalidad y dejan de estar En peligro de muerte. */
GM.finPelea = async ({ ids }) => {
  const l = (ids ?? []).map(deUuid).filter(Boolean), fuera = [];
  for (const a of l) {
    await a.update({ "system.vitality.value": a.system.vitality.now, "system.turn": { move: false, free: false, main: false, extra: false }, ...(a.esPJ ? {} : { "system.flips.value": a.system.flips.max }) });
    for (const e of ["mortal", "surprised", "cover", "prone", "pinned"]) await marca(a, e, false); if (a.has("out")) fuera.push(a.name); await a.unsetFlag(ID, "karma");
  }
  return aviso(null, t("FightOver"), [t("FightOverText"), fuera.length ? t("FightOverOut", { n: esc(fuera.join(", ")) }) : ""], { tono: "bien" });
};
/** Escena nueva: se van Fuera de combate y Aturdido, y la herida tratada vuelve a contar. */
GM.escenaNueva = async ({ ids }) => { for (const a of (ids ?? []).map(deUuid).filter(Boolean)) { for (const e of ["out", "stunned", "surprised"]) await marca(a, e, false); if (a.esPJ && a.system.woundTreated) await a.update({ "system.woundTreated": false }); if (a.system.vitality.value <= 0 && !a.has("dead")) await a.update({ "system.vitality.value": a.system.vitality.now }); } return aviso(null, t("NewScene"), [t("NewSceneText")]); };
export const enEscena = () => { const l = canvas.tokens?.placeables.map(x => x.actor).filter(Boolean) ?? [], c = game.combat?.combatants.map(x => x.actor).filter(Boolean) ?? []; return [...new Set([...c, ...l, ...game.actors.filter(a => a.type === "character" && a.hasPlayerOwner)])].map(a => a.uuid); };

/* ------------------------------------------------ Otros peligros ------------------------------------------------ */
/** El director anuncia un peligro y cada jugador tira por su personaje (páginas 102 y 103). */
export async function peligro() {
  const r = await pregunta({ titulo: t("Hazards"), ancho: 520, contenido: `${fichas("tipo", { fall: t("Hazard.fall"), drown: t("Hazard.drown"), fire: t("Hazard.fire"), poison: t("Hazard.poison"), explosion: t("Hazard.explosion") }, "fall", { cls: "tts-opciones" })}
    <div class="tts-dos">${campo(t("FallMetres"), numero("m", 3, { min: 1, max: 30 }))}${campo(t("ExplosionDice"), numero("n", 6, { min: 1, max: 20 }))}</div>
    ${campo(t("PoisonKind"), `<select name="v">${Object.entries(VENENOS).map(([k, p]) => `<option value="${k}">${t(`Poison.${k}`)} (${p} %)</option>`).join("")}</select>`, "ancho")}
    <div class="tts-dos">${casilla("sorp", t("DrownSurprised"), false)}${casilla("prep", t("DrownPrepared"), false)}</div>${casilla("ropa", t("FireClothes"), false)}<p class="tts-pista">${t("HazardHint")}</p>` });
  if (!r) return; const T = r.tipo;
  if (T === "explosion") { const z = R.explosion(r.n); return aviso(null, t("Hazard.explosion"), [t("ExplosionText", { n: r.n }), ...z.slice(1).map((d, i) => t("ExplosionZone", { i: i + 1, n: d }))], { onom: t("OnomBoom"), tono: "mal", botones: z.map((d, i) => ({ do: "explota", n: d, icon: "fa-solid fa-bomb", l: t(i ? "ExplosionBtnZone" : "ExplosionBtn", { n: d, i }), for: "gm" })) }); }
  const mod = T === "fall" ? -Math.max(0, r.m - 1) : T === "drown" ? (r.prep ? 2 : 0) + (r.sorp ? -2 : 0) : T === "fire" ? (r.ropa ? 2 : 0) : 0, k = T === "fall" || T === "fire" ? "agility" : "endurance";
  return aviso(null, t(`Hazard.${T}`), [t(`HazardText.${T}`, { m: r.m, v: t(`Poison.${r.v}`), e: t(`PoisonEffect.${r.v}`) })], { tono: "mal", botones: [{ do: "peligro", tipo: T, mod, k, pot: VENENOS[r.v], icon: "fa-solid fa-dice", l: t("RollSkill", { n: nomSkill(k) }), for: "todos" }] });
}
HACER.explota = async ({ n }) => { const l = blancos(); if (!l.length) return void ui.notifications.warn(t("TargetFirst")); for (const b of l) await danar(null, b.uuid, n, { titulo: t("Hazard.explosion") }); };
