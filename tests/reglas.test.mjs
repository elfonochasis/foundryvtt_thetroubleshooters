// Los ejemplos resueltos del manual, con su página.
import test from "node:test";
import assert from "node:assert/strict";
import * as R from "../module/reglas.mjs";

test("dar la vuelta (p. 82)", () => { assert.equal(R.voltear(73), 37); assert.equal(R.voltear(29), 92); assert.equal(R.voltear(100), 100); assert.equal(R.voltear(7), 70); assert.equal(R.voltear(30), 3); });
test("modificadores por unidades (p. 80)", () => {
  assert.equal(R.evalua(12, 75, -2).exito, false); // Elektra: 12 con -2 falla aunque tiene 75 %
  assert.equal(R.evalua(81, 45, 2).exito, true); // Éloïse: 81 con +2 acierta con 45 %
  assert.equal(R.evalua(20, 45, -1).exito, true); // el 0 de las unidades no cuenta (p. 111)
  assert.equal(R.evalua(47, 65, -5).exito, true); assert.equal(R.evalua(42, 15, -5).exito, false);
  assert.equal(R.evalua(30, 65, -3).exito, true); assert.equal(R.evalua(86, 65, -3).exito, false);
});
test("karma (p. 83)", () => { assert.equal(R.evalua(55, 75).karma, "good"); assert.equal(R.evalua(77, 45).karma, "bad"); assert.equal(R.evalua(22, 15, 2).karma, "good"); assert.equal(R.evalua(56, 75).karma, null); assert.equal(R.evalua(100, 50).karma, "bad"); });
test("tirada enfrentada (p. 82 y 85)", () => {
  const e = (a, va, b, vb) => R.enfrenta(R.evalua(a, va), R.evalua(b, vb));
  assert.equal(e(49, 65, 81, 65), 1); assert.equal(e(59, 45, 67, 65), 0); assert.equal(e(82, 85, 69, 75), 1); assert.equal(e(30, 65, 30, 65), 0); assert.equal(e(20, 65, 40, 65), -1);
});
test("iniciativa (p. 90)", () => {
  assert.equal(R.iniciativa(R.evalua(57, 65)), 12); assert.equal(R.iniciativa(R.evalua(40, 15)), 0); assert.equal(R.iniciativa(R.evalua(72, 45)), 2);
  assert.equal(R.iniciativa(R.evalua(33, 65)), 16); assert.equal(R.iniciativa(R.evalua(99, 65)), 0);
});
test("vitalidad e idiomas (p. 34 y 129)", () => { assert.equal(R.vitalidad(15, 15), 4); assert.equal(R.vitalidad(45, 15), 5); assert.equal(R.vitalidad(15, 65), 6); assert.equal(R.vitalidad(68, 84), 7); assert.equal(R.idiomasExtra(45), 1); assert.equal(R.idiomasExtra(65), 2); assert.equal(R.idiomasExtra(15), 0); });
test("desafíos (p. 84 y 111)", () => { assert.equal(R.desafio(5, 3), "limited"); assert.equal(R.desafio(4, 2), "limited"); assert.equal(R.desafio(3, 3), "great"); assert.equal(R.desafio(5, 0), "abysmal"); assert.equal(R.desafio(4, 1), "bad"); });
test("dados de daño (p. 22) y rangos de recarga (p. 115)", () => {
  assert.equal(R.puntos([3, 6, 4, 5, 6, 3]), 4); assert.deepEqual(R.rango("9-0"), [9, 0]); assert.deepEqual(R.rango("7-0"), [7, 8, 9, 0]); assert.deepEqual(R.rango("0"), [0]); assert.deepEqual(R.rango("5-6"), [5, 6]);
  assert.equal(R.enRango("9-0", 2), false); assert.equal(R.enRango("8-0", 8), true);
});
test("experiencia (p. 127 y 130)", () => { assert.equal(R.mejora(73, 63), true); assert.equal(R.mejora(42, 83), false); assert.equal(R.mejora(28, 45), false); assert.equal(R.subida(60, 5), 5); assert.equal(R.subida(70, 5), 3); assert.equal(R.subida(90, 5), 2); assert.equal(R.subida(97, 6), 1); });
test("explosiones (p. 102) y agotamiento (p. 100)", () => { assert.deepEqual(R.explosion(6), [6, 3]); assert.deepEqual(R.explosion(12), [12, 6, 3]); assert.deepEqual(R.explosion(9), [9, 4]); assert.equal(R.conAgotado(5, 1), 2); assert.equal(R.conAgotado(7, 2), 1); });
