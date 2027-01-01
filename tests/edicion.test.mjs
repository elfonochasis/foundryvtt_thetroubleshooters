// Las hojas se editan como lo hace quien juega: se escribe en el campo, se envía el formulario entero y se mira que el valor siga ahí.
// Un solo valor que el esquema rechace hace que Foundry descarte el envío completo; aquí eso es un fallo.
import test from "node:test";
import assert from "node:assert/strict";
import { cargar, pintar, recluta, sim } from "./simulador.mjs";
const B = await cargar(), FDE = foundry.applications.ux.FormDataExtended;
const Item = CONFIG.Item.documentClass, nuevo = d => { const x = structuredClone(d); delete x._id; return x; };

async function abre(doc, edita = true) {
  const [H, tpl] = doc.documentName === "Item" ? [B.HojaObjeto, "objeto"] : doc.type === "npc" ? [B.HojaAmenaza, "expediente"] : [B.HojaPersonaje, "pasaporte"];
  const h = new H(doc); h._edita = edita; return pinta(h, tpl);
}
async function pinta(h, tpl = h._tpl) { h._tpl = tpl; const f = document.createElement("form"); f.innerHTML = pintar(`templates/${tpl}.hbs`, await h._prepareContext({})); h.element = f; return h; }
const envia = h => h.document.update(h._processFormData(null, h.form, new FDE(h.form)));
const campos = h => [...h.form.querySelectorAll("[name]")].filter(e => !e.disabled);
const tipo = e => (e.localName === "input" ? (e.inputMode === "numeric" || e.getAttribute("inputmode") === "numeric" ? "number" : e.type) : e.localName), nombre = e => e.getAttribute("name");
const lee = e => ({ checkbox: () => e.checked, "multi-checkbox": () => [...e.querySelectorAll("option[selected]")].map(o => o.value).join(), "prose-mirror": () => e.getAttribute("value") }[tipo(e)]?.() ?? e.value);
/** Escribe en el campo un valor distinto y válido. */
function cambia(e) {
  const t = tipo(e);
  if (t === "checkbox") e.checked = !e.checked;
  else if (t === "number") { const v = Number(e.value) || 0, max = e.max === "" ? Infinity : Number(e.max); e.value = String(v + 1 <= max ? v + 1 : v - 1); }
  else if (t === "select") { const o = [...e.options].find(x => !x.selected); if (!o) return false; e.value = o.value; }
  else if (t === "multi-checkbox") { const o = e.querySelector("option"); o.toggleAttribute("selected"); }
  else if (t === "prose-mirror") e.setAttribute("value", "<p>Texto nuevo</p>");
  else e.value = `${e.value} bis`;
  return true;
}

/** Las casillas múltiples devuelven sus marcas en el orden de la lista: el orden de esas etiquetas no cuenta. */
const orden = v => (Array.isArray(v) ? (v.every(x => typeof x === "string") ? [...v].sort() : v.map(orden)) : v && typeof v === "object" ? Object.fromEntries(Object.entries(v).map(([k, x]) => [k, orden(x)])) : v);
const protagonista = () => new CONFIG.Actor.documentClass({ name: "Inés Valcárcel", type: "character", system: { languages: [{ name: "Francés", marks: 0, known: true }, { name: "Alemán", marks: 2, known: false }], hooks: ["case"] }, items: sim.packs.talentos.slice(0, 2).concat(sim.packs.complicaciones.slice(0, 1), sim.packs.equipo.slice(0, 6)).map(nuevo) });
const docs = (ines = protagonista()) => [
  ines, ...sim.packs.amenazas.map(d => recluta("amenazas", d.name)),
  ...["plantillas", "talentos", "complicaciones", "equipo", "tecnologia", "armas"].flatMap(p => sim.packs[p].map(d => new Item(nuevo(d)))),
  ...ines.items, ...recluta("amenazas", sim.packs.amenazas.find(d => d.items?.length).name).items
];

test("enviar una hoja sin tocar nada no cambia ningún dato", async () => {
  for (const d of docs()) for (const edita of [true, false]) { const antes = d.toObject(), h = await abre(d, edita); await envia(h); assert.deepEqual(orden(d.toObject()), orden(antes), `${d.name} (${d.type})`); }
});

test("cada campo de cada hoja guarda lo que se escribe y no toca los demás", async () => {
  const ines = protagonista(), muestra = [ines, recluta("amenazas", sim.packs.amenazas.find(d => d.system.skills?.length).name), ...["talentos", "complicaciones", "equipo", "armas", "plantillas"].map(p => new Item(nuevo(sim.packs[p].find(d => p !== "equipo" || d.system.weapons?.length) ?? sim.packs[p][0]))), ines.items.find(i => i.type === "talent")];
  let n = 0;
  for (const d of muestra) for (const edita of [true, false]) {
    const h = await abre(d, edita), nombres = [...new Set(campos(h).map(nombre))];
    for (const k of nombres) {
      await pinta(h); const e = campos(h).find(x => nombre(x) === k); if (!cambia(e)) continue; const escrito = lee(e);
      await envia(h); await pinta(h); assert.equal(lee(campos(h).find(x => nombre(x) === k)), escrito, `${d.name}: ${k}`); n++;
    }
  }
  assert.ok(n > 120, `solo ${n} campos`);
});

test("un valor que no vale no tumba el envío: se ajusta o se queda lo guardado, y lo demás se guarda", async () => {
  const ines = protagonista(), muestra = () => [ines, recluta("amenazas", sim.packs.amenazas.find(d => d.system.skills?.length).name), ...["talentos", "complicaciones", "equipo", "armas"].map(p => new Item(nuevo(sim.packs[p].find(d => p !== "equipo" || d.system.weapons?.length) ?? sim.packs[p][0])))];
  for (const malo of ["99999", "-7", "", "2.6"]) for (const d of muestra()) {
    const h = await abre(d), nums = campos(h).filter(e => tipo(e) === "number"); if (!nums.length) continue;
    for (const e of nums) e.value = malo; const otro = campos(h).find(e => ["text", "textarea"].includes(tipo(e)) && nombre(e) !== "name"); if (otro) otro.value = "se guarda";
    await envia(h); await pinta(h); if (otro) assert.equal(campos(h).find(e => nombre(e) === nombre(otro)).value, "se guarda", `${d.name} con ${JSON.stringify(malo)}`);
  }
  // El nombre en blanco se queda como estaba, y lo demás se guarda.
  { const h = await abre(ines); h.form.querySelector('[name="name"]').value = "  "; h.form.querySelector('[name="system.bio.look"]').value = "Gabardina"; await envia(h); assert.equal(ines.name, "Inés Valcárcel"); assert.equal(ines.system.bio.look, "Gabardina"); }
  // El mismo campo dos veces en el formulario (lo que dejó Vieja Escuela sin guardar): vale lo que se acaba de escribir.
  { const h = await abre(ines), e = h.form.querySelector('[name="system.vitality.max"]'), c = e.cloneNode(); e.after(c); c.value = "7"; await envia(h); assert.equal(ines.system.vitality.max, 7); }
});

test("añadir o quitar una fila no pierde lo que se acaba de escribir en la lista", async () => {
  const acc = (H, k) => { let C = H, f; while (C && !(f = Object.hasOwn(C, "DEFAULT_OPTIONS") && C.DEFAULT_OPTIONS.actions?.[k])) C = Object.getPrototypeOf(C); return f; };
  const ines = protagonista(), boton = d => { const b = document.createElement("button"); Object.assign(b.dataset, d); return b; };
  { const a = recluta("amenazas", sim.packs.amenazas.find(d => d.system.skills?.length >= 2).name), h = await abre(a), n = a.system.skills.length;
    h.form.querySelector('[name="system.skills.0.name"]').value = "Recién escrita"; await acc(B.HojaAmenaza, "lista").call(h, {}, boton({ q: "mas" }));
    assert.equal(a.system.skills.length, n + 1); assert.equal(a.system.skills[0].name, "Recién escrita");
    await pinta(h); h.form.querySelector('[name="system.skills.1.value"]').value = "77"; await acc(B.HojaAmenaza, "lista").call(h, {}, boton({ q: "menos", i: "0" }));
    assert.equal(a.system.skills.length, n); assert.equal(a.system.skills[0].value, 77); }
  { const h = await abre(ines); h.form.querySelector('[name="system.languages.1.name"]').value = "Neerlandés"; await acc(B.HojaPersonaje, "lengua").call(h, {}, boton({ q: "mas" }));
    assert.deepEqual(ines.system.languages.map(l => l.name), ["Francés", "Neerlandés", ""]); assert.equal(ines.system.languages[1].marks, 2); }
  { const i = new Item(nuevo(sim.packs.complicaciones[0])), h = await abre(i), n = i.system.options.length; h.form.querySelector('[name="system.options.0.text"]').value = "Escrita ahora";
    await acc(B.HojaObjeto, "lista").call(h, {}, boton({ c: "options", q: "mas" })); assert.equal(i.system.options.length, n + 1); assert.equal(i.system.options[0].text, "Escrita ahora"); }
  { const i = new Item(nuevo(sim.packs.equipo.find(d => d.system.weapons?.length))), h = await abre(i), w = i.toObject().system.weapons[0]; h.form.querySelector('[name="system.weapons.0.name"]').value = "Rebautizada";
    await acc(B.HojaObjeto, "lista").call(h, {}, boton({ c: "weapons", q: "mas" })); assert.deepEqual(i.toObject().system.weapons[0], { ...w, name: "Rebautizada" }); }
});
