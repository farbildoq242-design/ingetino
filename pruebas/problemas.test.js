const test = require('node:test');
const assert = require('node:assert/strict');
require('./cargar.js');
const plantillas = Object.keys(IL.curso.plantillas);
const muestras = []; for (let s = 1000; s < 1500; s++) muestras.push(s);

test('cada problema es reproducible y trae solución, fuente y campos válidos', () => {
  for (const p of plantillas) for (const s of muestras) {
    const a = IL.crearProblema(`${p}-${s}`), b = IL.crearProblema(`${p}-${s}`);
    assert.equal(a.enunciado + JSON.stringify(a.campos), b.enunciado + JSON.stringify(b.campos));
    assert.ok(a.solucion.length && a.fuentes.length, a.codigo);
    assert.ok(!/NaN|undefined|Infinity/.test(a.enunciado + JSON.stringify(a.datos) + JSON.stringify(a.solucion) + (a.figura || '')), a.codigo);
    for (const c of a.campos) {
      if (c.opciones) assert.ok(c.opciones.includes(c.valor), `${a.codigo} ${c.valor}`);
      else assert.ok(Number.isFinite(c.valor) && c.valor > 0, `${a.codigo} ${c.id}=${c.valor}`);
    }
  }
});
test('la respuesta mostrada en la solución siempre se acepta', () => {
  for (const p of plantillas) for (const s of muestras) {
    const a = IL.crearProblema(`${p}-${s}`);
    const r = Object.fromEntries(a.campos.map(c => [c.id, c.opciones ? c.valor : IL.f(c.valor, c.dec)]));
    const ev = IL.evaluar(a, r);
    assert.equal(ev.aciertos, a.campos.length, `${a.codigo} ${JSON.stringify(r)}`);
  }
});
test('ningún error conocido se acepta como correcto', () => {
  for (const p of plantillas) for (const s of muestras) {
    const a = IL.crearProblema(`${p}-${s}`);
    for (const c of a.campos) for (const e of c.errores) {
      if (typeof e.valor === 'function') continue;
      const r = IL.evaluar(a, { [c.id]: String(e.valor) }).campos[c.id];
      assert.equal(r.estado, 'incorrecto', `${a.codigo} ${c.id} ${e.id}: ${e.valor} vs ${c.valor}`);
      assert.ok(r.texto.length > 10);
    }
  }
});
test('datos físicamente posibles', () => {
  for (const s of muestras) {
    const f1 = IL.crearProblema(`F1-${s}`).campos.find(c => c.id === 'S').valor;
    assert.ok(f1 > 30 && f1 <= 100, `S=${f1}`);
    const f2 = IL.crearProblema(`F2-${s}`).campos;
    assert.ok(f2.find(c => c.id === 'gsat').valor > 14);
  }
});
test('detecta la humedad dividida entre la masa húmeda y el arrastre', () => {
  const a = IL.crearProblema('F1-4821'), c = Object.fromEntries(a.campos.map(x => [x.id, x]));
  const malo = c.w.errores.find(e => e.id === 'masa-humeda').valor;
  const e = c.e.valor, S = malo * a.d.Gs / e;
  const ev = IL.evaluar(a, { w: malo.toFixed(2), rd: '', e: e.toFixed(3), S: S.toFixed(2) });
  assert.equal(ev.campos.w.error, 'masa-humeda');
  assert.equal(ev.campos.rd.estado, 'vacio');
  assert.equal(ev.campos.e.estado, 'correcto');
  assert.equal(ev.campos.S.error, 'arrastre');
});
test('lee coma, punto, porcentaje y miles; rechaza texto', () => {
  assert.deepEqual(IL.leerNumero('13,5'), [13.5]);
  assert.deepEqual(IL.leerNumero(' 13.5 % '), [13.5]);
  assert.ok(IL.leerNumero('2,500').includes(2500));
  assert.ok(IL.leerNumero('2 500').includes(2500));
  for (const t of ['', 'abc', '1.2.3', '--4', '5e3']) assert.deepEqual(IL.leerNumero(t), [], t);
});
test('acepta un porcentaje escrito en decimal, con aviso', () => {
  const a = IL.crearProblema('F1-4821'), w = a.campos.find(c => c.id === 'w');
  const r = IL.evaluar(a, { w: String(w.valor / 100) }).campos.w;
  assert.equal(r.estado, 'correcto'); assert.match(r.texto, /%/);
});
test('un error desconocido no inventa una causa', () => {
  const r = IL.evaluar(IL.crearProblema('F1-4821'), { w: '777' }).campos.w;
  assert.equal(r.error, 'otro');
});
test('simulacro: 5 problemas reproducibles que cubren los 4 temas, nota de 0 a 20', () => {
  for (let k = 1000; k < 1300; k++) {
    const s = IL.crearSimulacro(k);
    assert.equal(s.length, 5);
    assert.deepEqual(s.map(p => p.codigo), IL.crearSimulacro(k).map(p => p.codigo));
    assert.equal(new Set(s.map(p => p.tema)).size, 4);
    const bien = s.map(p => Object.fromEntries(p.campos.map(c => [c.id, String(c.valor)])));
    assert.equal(IL.calificar(s, bien).nota, 20);
    assert.equal(IL.calificar(s, []).nota, 0);
  }
});
test('mis errores: aparece al fallar y se va al resolverlo bien', () => {
  IL.avance.borrar();
  const a = IL.crearProblema('F1-4821'), w = a.campos.find(c => c.id === 'w');
  IL.avance.registrar(a, IL.evaluar(a, { w: String(w.errores[0].valor) }));
  assert.equal(IL.avance.pendientes().length, 1);
  const b = IL.crearProblema('F1-4822');
  IL.avance.registrar(b, IL.evaluar(b, { w: String(b.campos[0].valor) }));
  assert.equal(IL.avance.pendientes().length, 0);
});
