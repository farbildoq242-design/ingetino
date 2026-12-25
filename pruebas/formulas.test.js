// Ejecutar desde la carpeta ingenialab:  node --test
const test = require('node:test');
const assert = require('node:assert/strict');
require('./cargar.js');
const F = IL.formulas;
const cerca = (a, b, tol = 0.005) => assert.ok(Math.abs(a - b) <= tol, `${a} no es ${b}`);

test('fases: caso calculado a mano', () => {
  // M=1850 g, Ms=1600 g, V=1000 cm3, Gs=2.68
  const r = F.fasesDeMuestra({ M: 1850, Ms: 1600, V: 1000, Gs: 2.68 });
  cerca(r.w, 15.625); cerca(r.rd, 1.6); cerca(r.e, 0.675); cerca(r.S, 62.04, 0.01);
});
test('fases: el volumen total se reparte entre sólidos, agua y aire', () => {
  const d = { M: 1850, Ms: 1600, V: 1000, Gs: 2.68 }, r = F.fasesDeMuestra(d);
  const Vs = d.Ms / d.Gs, Vw = d.M - d.Ms;
  cerca(r.S, 100 * Vw / (d.V - Vs), 1e-9);
});
test('pesos unitarios: caso calculado a mano', () => {
  // 18/(1.2)=15 ; 2.70*9.81/15-1=0.7658 ; (2.70+0.7658)*9.81/1.7658=19.254
  const gd = F.gammaSeco(18, 20); cerca(gd, 15);
  const e = F.vaciosDesdeGammaSeco(2.70, gd); cerca(e, 0.7658, 1e-4);
  cerca(F.gammaSat(2.70, e), 19.254, 0.001);
});
test('peso saturado coincide con seco más agua en los vacíos', () => {
  const Gs = 2.7, e = 0.8, n = e / (1 + e);
  cerca(F.gammaSat(Gs, e), Gs * 9.81 / (1 + e) + n * 9.81, 1e-9);
});
test('coeficientes granulométricos', () => {
  const r = F.coeficientes(0.1, 0.4, 0.8); cerca(r.Cu, 8); cerca(r.Cc, 2);
});
test('interpolación semilogarítmica: mitad en porcentaje es media geométrica', () => {
  cerca(F.interpolarD(1, 40, 0.01, 20, 30), 0.1, 1e-12);
});
test('esfuerzos: 3 m a 17 y 5 m saturados a 19.5', () => {
  const r = F.esfuerzos([{ h: 3, g: 17 }, { h: 5, g: 19.5 }], 3);
  cerca(r.total, 148.5); cerca(r.u, 49.05); cerca(r.efectivo, 99.45);
});
test('SUCS: tres casos publicados por la U. Nacional de Colombia, cap. 5', () => {
  assert.equal(IL.sucs.clasificar({ P200: 0, P4: 33, Cu: 50, Cc: 2 }), 'GW');
  assert.equal(IL.sucs.clasificar({ P200: 0, P4: 67, Cu: 2.4, Cc: 1.1 }), 'SP');
  assert.equal(IL.sucs.clasificar({ P200: 55, P4: 100, LL: 40, LP: 18 }), 'CL');
});
test('SUCS: ramas y límites de ASTM D2487', () => {
  const c = (d) => IL.sucs.clasificar(d);
  assert.equal(c({ P200: 50, LL: 24, LP: 18 }), 'CL-ML');
  assert.equal(c({ P200: 70, LL: 50, LP: 20 }), 'CH');
  assert.equal(c({ P200: 70, LL: 60, LP: 40 }), 'MH');
  assert.equal(c({ P200: 70, LL: 40, LP: 32 }), 'ML');
  assert.equal(c({ P200: 30, P4: 80, LL: 24, LP: 18 }), 'SC-SM');
  assert.equal(c({ P200: 30, P4: 40, LL: 24, LP: 18 }), 'GC-GM');
  // 40 % retenido en N.° 4, pero 57 % de la fracción gruesa: es grava
  assert.equal(c({ P200: 30, P4: 60, LL: 40, LP: 18 }), 'GC');
  assert.equal(c({ P200: 3, P4: 80, Cu: 5, Cc: 2 }), 'SP');
  assert.equal(c({ P200: 3, P4: 30, Cu: 5, Cc: 2 }), 'GW');
  assert.equal(c({ P200: 5, P4: 80, Cu: 7, Cc: 2, LL: 40, LP: 18 }), 'SW-SC');
  assert.equal(c({ P200: 12, P4: 80, Cu: 3, Cc: 2, LL: 30, LP: 28 }), 'SP-SM');
});
