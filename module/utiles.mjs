/** Tarjetas de chat, diálogos, permisos y utilidades comunes. */
import { ID, RUTA, t } from "./config.mjs";
import { aplicarModo } from "./compat.mjs";

export const esc = s => foundry.utils.escapeHTML(String(s ?? ""));
export const pintar = (p, d) => foundry.applications.handlebars.renderTemplate(`${RUTA}/templates/${p}.hbs`, d);
export const tira = async f => new Roll(String(f)).evaluate();
export const caras = r => r.dice.flatMap(d => d.results.filter(x => x.active !== false).map(x => x.result));
/** Un botón de tarjeta. `for` dice quién lo ve: owner, target, gm, author o todos. */
export const boton = ({ do: accion, icon = "", l, for: para = "owner", cls = "", tip = "", ...d }) => ({ accion, icon, l, para, cls, tip, datos: JSON.stringify(d) });
export const retrato = a => a?.token?.texture?.src || a?.img || "";

export async function publica(actor, content, flags = {}, extra = {}) {
  const m = { speaker: ChatMessage.getSpeaker(actor ? { actor } : { alias: t("TheTable") }), content, flags: { [ID]: flags }, ...extra };
  if (!actor) m.speaker = { alias: t("TheTable") };
  if (m.rolls?.length) m.sound = CONFIG.sounds?.dice;
  // El modo del chat pisa los destinatarios: un susurro ya sabe para quién es.
  return ChatMessage.create(m.whisper?.length ? m : aplicarModo(m));
}
/** Una nota: título, líneas y botones. */
export const aviso = async (actor, titulo, lineas = [], { botones = [], flags = {}, tono = "", onom = "", ...extra } = {}) =>
  publica(actor, await pintar("chat-nota", { titulo, actor: actor?.name, img: retrato(actor), lineas: [].concat(lineas).filter(Boolean), botones: botones.map(boton), tono, onom }), flags, extra);

/* Campos de formulario */
export const campo = (l, control, cls = "") => `<label class="tts-campo ${cls}"><span>${l}</span>${control}</label>`;
export const casilla = (name, l, on = false, extra = "") => `<label class="tts-check"><input type="checkbox" name="${name}" ${on ? "checked" : ""} ${extra}><span>${l}</span></label>`;
export const numero = (name, v = 0, o = {}) => `<span class="tts-paso"><button type="button" data-paso="-1" aria-label="${t("Less")}">−</button><input type="number" name="${name}" value="${v}" ${o.min !== undefined ? `min="${o.min}"` : ""} ${o.max !== undefined ? `max="${o.max}"` : ""}><button type="button" data-paso="1" aria-label="${t("More")}">+</button></span>`;
export const opciones = (o, sel) => Object.entries(o).map(([k, v]) => `<option value="${esc(k)}" ${String(k) === String(sel) ? "selected" : ""}>${esc(v)}</option>`).join("");
export const lista = (name, o, sel) => `<select name="${name}">${opciones(o, sel)}</select>`;
export const fichas = (name, o, sel, { tipo = "radio", cls = "" } = {}) => `<div class="tts-fichas ${cls}">${Object.entries(o).map(([k, v]) => { const x = typeof v === "string" ? { l: v } : v; return `<label class="tts-ficha" ${x.tip ? `data-tooltip="${esc(x.tip)}"` : ""}><input type="${tipo}" name="${name}" value="${esc(k)}" ${[].concat(sel ?? []).map(String).includes(String(k)) ? "checked" : ""} ${x.no ? "disabled" : ""}><span>${x.html ?? esc(x.l)}</span></label>`; }).join("")}</div>`;

/** Lee un formulario: casillas a sí o no, números a número, casillas con valor a lista. */
export function leer(form) {
  const r = {};
  for (const e of form.elements) {
    if (!e.name || e.disabled) continue;
    if (e.type === "checkbox" && e.value === "on") r[e.name] = e.checked;
    else if (e.type === "checkbox") { r[e.name] ??= []; if (e.checked) r[e.name].push(e.value); }
    else if (e.type === "radio") { if (e.checked) r[e.name] = e.value; }
    else if (e.type === "number") r[e.name] = Number(e.value) || 0;
    else r[e.name] = e.value;
  }
  return r;
}
export async function pregunta({ titulo, contenido, ok = t("Accept"), icono = "fa-solid fa-check", ancho = 480, render, botones }) {
  const v = await foundry.applications.api.DialogV2.wait({
    window: { title: titulo }, classes: [ID, "tts-dialogo"], position: { width: ancho }, rejectClose: false, content: contenido,
    render: (ev, d) => { const el = d.element ?? d; pasos(el); render?.(el); },
    buttons: (botones ?? [{ action: "ok", label: ok, icon: icono, default: true }]).map(b => ({ ...b, callback: (ev, el) => ({ ...leer(el.form), boton: b.action }) }))
  });
  return v && typeof v === "object" ? v : null;
}
/** Botones de más y menos junto a los números. */
export function pasos(el) {
  el.querySelectorAll("[data-paso]").forEach(b => b.addEventListener("click", () => { const i = b.parentElement.querySelector("input"); b.dataset.paso > 0 ? i.stepUp() : i.stepDown(); i.dispatchEvent(new Event("input", { bubbles: true })); i.dispatchEvent(new Event("change", { bubbles: true })); }));
}
export const confirma = (titulo, texto) => foundry.applications.api.DialogV2.confirm({ window: { title: titulo }, classes: [ID, "tts-dialogo"], rejectClose: false, content: `<p>${texto}</p>` });

/* Personajes y blancos */
export const jugadores = () => { const l = game.actors.filter(a => a.type === "character"), c = l.filter(a => a.hasPlayerOwner); return c.length ? c : l; };
export function mio() {
  const f = canvas.tokens?.controlled[0]?.actor; if (f?.isOwner) return f;
  if (game.user.character) return game.user.character;
  const l = game.actors.filter(a => a.type === "character" && a.isOwner); return !game.user.isGM && l.length === 1 ? l[0] : null;
}
export const blancos = () => [...(game.user.targets ?? [])].filter(x => x.actor).map(x => ({ uuid: x.actor.uuid, name: x.name || x.actor.name }));
export const deUuid = u => (u ? fromUuidSync(u) : null);

/* Lo que un jugador no puede tocar lo hace el cliente del director activo: solo estas operaciones, con los datos acotados y tras mirar quién pregunta. */
export const GM = {};
export const QUERY = `${ID}.haz`;
let cola = Promise.resolve();
/** Todo lo que cambia documentos ajenos o tarjetas compartidas pasa por esta cola, también lo que hace el director. */
export async function delegar(que, datos) {
  const dj = game.users.activeGM; if (game.user.isGM && (!dj || dj === game.user)) return alPreguntar({ que, datos }, { user: game.user });
  if (!dj) return void ui.notifications.warn(t("NeedGM"));
  return dj.query(QUERY, { que, datos }, { timeout: 30000 });
}
/** v14 dice quién pregunta. v13: no lo dice, y solo quedan los límites de cada operación. */
export const alPreguntar = ({ que, datos }, { user } = {}) => {
  if (!game.user.isGM || !Object.hasOwn(GM, que)) return null;
  const r = cola.then(() => GM[que](datos ?? {}, user ?? null)); cola = r.catch(() => {}); return r.then(x => { const simple = x === null || typeof x !== "object" || Array.isArray(x) || Object.getPrototypeOf(x) === Object.prototype; if (x === undefined || !simple) return true; try { return JSON.parse(JSON.stringify(x)); } catch { return true; } });
};
/** ¿Puede este usuario actuar por este documento? */
export const manda = (user, doc) => !user || user.isGM || !!doc?.testUserPermission?.(user, "OWNER");
export const entero = (v, min, max) => { const x = Math.trunc(Number(v)); return Number.isFinite(x) ? Math.max(min, Math.min(max, x)) : min; };
/** Estado guardado en una tarjeta. */
export const estado = m => m?.getFlag(ID, "s") ?? null;
export async function repinta(m, s, contenido, extra = {}) { return m.update({ content: contenido, flags: { [ID]: { s } }, ...extra }); }
/** Pone o quita un estado de token; los acumulables llevan además su cuenta. */
export async function marca(actor, id, activo = true) {
  if (!actor) return; if (actor.statuses?.has(id) === !!activo) return;
  return actor.toggleStatusEffect(id, { active: !!activo });
}
export const suave = f => { try { return f(); } catch { return null; } };
export const signo = v => (v > 0 ? `+${v}` : v < 0 ? `−${-v}` : "0");
