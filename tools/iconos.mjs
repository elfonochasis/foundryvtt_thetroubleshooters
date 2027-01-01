// Genera assets/iconos/ a partir de game-icons.net (CC BY 3.0). Uso: node tools/iconos.mjs
import { createRequire } from "node:module";
import fs from "node:fs";
import * as C from "../module/config.mjs";
const { icons } = createRequire(import.meta.url)("@iconify-json/game-icons/icons.json"), OUT = new URL("../assets/iconos/", import.meta.url).pathname, falta = [];
const glifo = (n, c) => { const i = icons[n]; if (!i) falta.push(n); return i?.body.replaceAll("currentColor", c).replaceAll("#fff", c) ?? ""; };
const suelto = n => `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 512 512">${glifo(n, "#fff")}</svg>`;
/** Viñeta redonda de cómic: color plano, línea negra gruesa y una media luna de trama. */
const vineta = (n, fondo, tinta = "#14110f") => `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 512 512"><circle cx="256" cy="256" r="244" fill="#14110f"/><circle cx="256" cy="256" r="222" fill="${fondo}"/><path d="M256 34a222 222 0 0 1 0 444a270 270 0 0 0 0-444z" fill="#14110f" opacity=".13"/><g transform="translate(106 106) scale(.586)">${glifo(n, tinta)}</g></svg>`;
const cian = n => vineta(n, "#19a9e3"), rojo = n => vineta(n, "#e8392b", "#fff"), ama = n => vineta(n, "#ffd23f"), nar = n => vineta(n, "#f39c3d"), mar = n => vineta(n, "#0f3557", "#fff"), cre = n => vineta(n, "#fbf3dc"), ver = n => vineta(n, "#7ac26b");
const M = {
  dado: cre("d10"), "tk-character": cian("passport"), "tk-npc": mar("cowled"),
  "it-talent": cian("skills"), "it-complication": rojo("cracked-mask"), "it-kit": ama("rolling-suitcase"), "it-weapon": nar("pistol-gun"), "wp-melee": nar("fist"), "it-template": cre("id-card"),
  ...Object.fromEntries(Object.entries({ gear: "knapsack", vehicle: "city-car", aircraft: "biplane", weapon: "pistol-gun", tool: "toolbox", clothes: "bow-tie", outdoor: "camping-tent", media: "photo-camera", animal: "horse-head", protection: "kevlar-vest" }).map(([k, n]) => [`cat-${k}`, ama(n)])), "cat-weird": ver("ray-gun"),
  ...Object.fromEntries(Object.entries({ gen: "cowled", law: "police-officer-head", mafia: "fedora", army: "rank-3", spy: "spy", octopus: "octopus", robot: "mono-wheel-robot" }).map(([k, n]) => [`npc-${k}`, mar(n)])),
  ...Object.fromEntries(Object.entries({ beast: "paw", dog: "labrador-head", elephant: "elephant", tiger: "tiger-head", croc: "croc-jaws", lion: "lion", snake: "snake", bear: "bear-head", hippo: "paw", wolf: "wolf-head", horse: "horse-head", moose: "deer-head", raptor: "velociraptor", trex: "dinosaur-rex", ptero: "pterodactylus", trike: "triceratops-head", plesio: "plesiosaurus" }).map(([k, n]) => [`npc-${k}`, ver(n)])),
  ...Object.fromEntries(Object.entries({ exhausted: "tired-eye", frightened: "screaming", terrified: "terror", stunned: "knocked-out-stars", blinded: "sight-disabled", burning: "flame", mortal: "death-skull", out: "coma", wounded: "arm-bandage", pinned: "grab", intoxicated: "martini", paralyzed: "frozen-body", prone: "fall-down", encumbered: "weight", deaf: "hearing-disabled", surprised: "surprised", cover: "brick-wall", dead: "tombstone" }).map(([k, n]) => [`st-${k}`, suelto(n)]))
};
for (const k of Object.keys(C.ESTADOS)) if (!M[`st-${k}`]) falta.push(`estado ${k}`); for (const k of C.CATS) if (!M[`cat-${k}`]) falta.push(`categoría ${k}`);
if (falta.length) { console.error("No existen:", [...new Set(falta)].join(", ")); process.exit(1); }
fs.rmSync(OUT, { recursive: true, force: true }); fs.mkdirSync(OUT, { recursive: true }); for (const [k, s] of Object.entries(M)) fs.writeFileSync(`${OUT}${k}.svg`, s); console.log(`${Object.keys(M).length} iconos`);
