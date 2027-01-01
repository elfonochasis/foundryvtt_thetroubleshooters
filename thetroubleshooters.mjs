import * as C from "./module/config.mjs";
import { ACTORS, ITEMS } from "./module/modelos.mjs";
import { TTSActor, TTSItem } from "./module/actor.mjs";
import { alPreguntar, mio, QUERY } from "./module/utiles.mjs";
import { configurarEstados } from "./module/compat.mjs";
import { tirar } from "./module/tirada.mjs";
import { armas, atacar, peligro } from "./module/pelea.mjs";
import { TTSCombat } from "./module/combate.mjs";
import { desafio, duelo, menuHistoria, pedir } from "./module/escena.mjs";
import { alPintar } from "./module/chat.mjs";
import { HojaAmenaza, HojaObjeto, HojaPersonaje } from "./module/hojas.mjs";
import { crearPersonaje } from "./module/creacion.mjs";
import { abrirPanel, refresca } from "./module/panel.mjs";
import { registrarSoporte } from "./module/soporte.mjs";

const { ID, RUTA, t } = C;
registrarSoporte({ id: ID, tipo: "system", titulo: "The Troubleshooters", repo: "https://github.com/elfonochasis/foundryvtt_thetroubleshooters" });

Hooks.once("init", () => {
  game.thetroubleshooters = { config: C, tirar, atacar, armas, desafio, duelo, pedir, peligro, panel: abrirPanel, crear: a => crearPersonaje(a), macro };
  CONFIG.Actor.documentClass = TTSActor; CONFIG.Item.documentClass = TTSItem; CONFIG.Combat.documentClass = TTSCombat; CONFIG.Combat.initiative = { formula: "1d100", decimals: 0 };
  Object.assign(CONFIG.Actor.dataModels, ACTORS); Object.assign(CONFIG.Item.dataModels, ITEMS); CONFIG.queries[QUERY] = alPreguntar;
  CONFIG.Actor.trackableAttributes = { character: { bar: ["vitality"], value: ["story.value"] }, npc: { bar: ["vitality"], value: ["initiative", "defense"] } };
  configurarEstados(Object.keys(C.ESTADOS).map(id => ({ id, name: `TTS.State.${id}`, img: C.icono(`st-${id}`) }))); Object.assign(CONFIG.specialStatusEffects ?? {}, { DEFEATED: "out", BLIND: "blinded" });

  const { DocumentSheetConfig } = foundry.applications.apps, hoja = (doc, clase, types, label) => DocumentSheetConfig.registerSheet(doc, ID, clase, { types, makeDefault: true, label });
  hoja(Actor, HojaPersonaje, ["character"], "TTS.SheetCharacter"); hoja(Actor, HojaAmenaza, ["npc"], "TTS.SheetNPC"); hoja(Item, HojaObjeto, Object.keys(ITEMS), "TTS.SheetItem");

  const S = (k, d) => game.settings.register(ID, k, { scope: "world", config: true, name: `TTS.Set.${k}`, hint: `TTS.Set.${k}Hint`, onChange: () => refresca(), ...d }), elige = (k, l) => Object.fromEntries(l.map(x => [x, `TTS.Set.${k}_${x}`]));
  S("automate", { type: Boolean, default: true }); S("markXp", { type: Boolean, default: true }); S("modStyle", { type: String, default: "points", choices: elige("modStyle", ["points", "percent"]) }); S("xpStyle", { type: String, default: "marks", choices: elige("xpStyle", ["marks", "points"]) });
  S("clues", { config: false, type: Object, default: {} });
  game.keybindings.register(ID, "panel", { name: "TTS.Panel.Title", editable: [{ key: "KeyM", modifiers: ["Shift"] }], restricted: true, onDown: () => { abrirPanel(); return true; } });
  game.keybindings.register(ID, "sheet", { name: "TTS.OpenMySheet", editable: [{ key: "KeyP", modifiers: ["Shift"] }], onDown: () => { conPersonaje(a => a.sheet.render({ force: true })); return true; } });
  foundry.applications.handlebars.loadTemplates([`${RUTA}/templates/p-botones.hbs`]);
  game.keybindings.register(ID, "story", { name: "TTS.StoryPoints", editable: [{ key: "KeyH", modifiers: ["Shift"] }], onDown: () => { conPersonaje(a => menuHistoria(a)); return true; } });
});

Hooks.once("ready", () => { document.body.classList.add("tts-mundo"); });
Hooks.on("renderChatMessageHTML", alPintar);
for (const h of ["updateActor", "createActor", "deleteActor", "updateItem", "createItem", "deleteItem"]) Hooks.on(h, () => game.ready && refresca());
function conPersonaje(f) { const a = mio(); return a ? f(a) : void ui.notifications.warn(t("SelectActor")); }
Hooks.on("getSceneControlButtons", c => {
  const h = c.tokens?.tools; if (!h) return; const pon = (name, title, icon, order, onChange, visible = true) => { h[name] = { name, title, icon, order, button: true, visible, onChange }; };
  pon("ttsPanel", "TTS.Panel.Title", "fa-solid fa-clapperboard", 90, () => abrirPanel(), game.user.isGM); pon("ttsSheet", "TTS.OpenMySheet", "fa-solid fa-passport", 91, () => conPersonaje(a => a.sheet.render({ force: true })));
  pon("ttsChallenge", "TTS.Challenge", "fa-solid fa-list-check", 92, () => desafio()); pon("ttsDuel", "TTS.Duel", "fa-solid fa-flag-checkered", 93, () => duelo()); pon("ttsAsk", "TTS.AskRoll", "fa-solid fa-bullhorn", 94, () => pedir(), game.user.isGM);
});

/** Usa una habilidad o un arma desde la barra de macros. */
function macro(tipo, nombre) { return conPersonaje(a => { if (tipo === "skill") return tirar(a, nombre); const w = (game.thetroubleshooters.armas?.(a) ?? []).find(x => x.name === nombre); return w ? atacar(a, w.ref) : void ui.notifications.warn(t("NotFound", { a: a.name, n: nombre })); }); }
Hooks.on("hotbarDrop", (barra, d, hueco) => {
  const orden = d.type === "ttsSkill" ? ["skill", d.k, d.name, C.icono("dado")] : d.type === "ttsWeapon" ? ["weapon", d.name, d.name, C.icono("it-weapon")] : null; if (!orden) return;
  const command = `game.thetroubleshooters.macro(${JSON.stringify(orden[0])}, ${JSON.stringify(orden[1])});`, ya = game.macros.find(m => m.command === command && m.isOwner);
  Promise.resolve(ya ?? Macro.implementation.create({ name: orden[2], type: "script", img: orden[3], command })).then(m => game.user.assignHotbarMacro(m, hueco)); return false;
});
