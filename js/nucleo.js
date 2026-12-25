// Núcleo: números al azar repetibles, lectura de respuestas, corrección y simulacros.
(() => {
  // Generador con semilla (mulberry32): la misma semilla produce siempre el mismo problema.
  IL.crearAzar = (semilla) => {
    let t = semilla >>> 0;
    const num = () => {
      t = (t + 0x6d2b79f5) | 0;
      let x = Math.imul(t ^ (t >>> 15), t | 1);
      x ^= x + Math.imul(x ^ (x >>> 7), x | 61);
      return ((x ^ (x >>> 14)) >>> 0) / 4294967296;
    };
    const entero = (a, b) => a + Math.floor(num() * (b - a + 1));
    return {
      entero,
      elegir: (lista) => lista[entero(0, lista.length - 1)],
      // Valor entre a y b, en saltos de p (sin colas binarias como 0.30000000004)
      paso: (a, b, p) => Number((a + entero(0, Math.round((b - a) / p)) * p).toFixed(4)),
    };
  };
  IL.semillaDe = (texto) => {
    let h = 2166136261;
    for (const c of texto) h = Math.imul(h ^ c.charCodeAt(0), 16777619);
    return h >>> 0;
  };
  IL.codigoNuevo = () => 1000 + Math.floor(Math.random() * 9000);

  IL.f = (n, dec = 2) => n.toFixed(dec);
  IL.esc = (s) => String(s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));

  // Devuelve las lecturas posibles de lo que escribió el estudiante. La primera es la más probable.
  IL.leerNumero = (texto) => {
    const s = String(texto ?? '').replace(/\s/g, '').replace(/%$/, '');
    if (!/^-?(\d+([.,]\d*)?|[.,]\d+)$/.test(s)) return [];
    const lecturas = [Number(s.replace(',', '.'))];
    if (/^-?\d{1,3}[.,]\d{3}$/.test(s)) lecturas.push(Number(s.replace(/[.,]/, ''))); // 2,500 = 2500
    return lecturas;
  };

  const cerca = (a, b, tol, abs = 0) => Math.abs(a - b) <= Math.max(Math.abs(b) * tol, abs) + 1e-9;
  // Se acepta el margen del campo o, como mínimo, el redondeo de los decimales que muestra la solución.
  const acierta = (campo, x) => (campo.exacto ? cerca(x, campo.valor, 0) : cerca(x, campo.valor, campo.tol, 0.5 * 10 ** -campo.dec));

  const evaluarCampo = (campo, texto, numeros) => {
    if (texto == null || String(texto).trim() === '') return { estado: 'vacio', error: 'vacio', texto: 'Sin responder.' };
    if (campo.opciones) {
      if (texto === campo.valor) return { estado: 'correcto' };
      const e = campo.errores.find((x) => x.valor === texto);
      return { estado: 'incorrecto', error: e ? e.id : 'otro', texto: e ? e.texto : 'Revisa el recorrido de la clasificación en la solución.' };
    }
    const lecturas = IL.leerNumero(texto);
    if (!lecturas.length) return { estado: 'invalido', error: 'invalido', texto: 'Escribe solo un número, por ejemplo 15.6.' };
    if (lecturas.some((v) => acierta(campo, v))) return { estado: 'correcto' };
    const v = lecturas[0];
    if (campo.unidad === '%' && acierta(campo, v * 100)) return { estado: 'correcto', texto: 'Vale, pero la respuesta va en %: multiplica por 100.' };
    for (const e of campo.errores) {
      const esperado = typeof e.valor === 'function' ? e.valor(numeros) : e.valor;
      if (Number.isFinite(esperado) && cerca(v, esperado, 0.01)) return { estado: 'incorrecto', error: e.id, texto: e.texto };
    }
    return { estado: 'incorrecto', error: 'otro', texto: 'No reconocí de dónde sale ese número. Compara tu procedimiento con la solución.' };
  };

  IL.evaluar = (problema, respuestas = {}) => {
    const numeros = {};
    for (const c of problema.campos) numeros[c.id] = c.opciones ? respuestas[c.id] : (IL.leerNumero(respuestas[c.id])[0] ?? NaN);
    const campos = {};
    for (const c of problema.campos) campos[c.id] = evaluarCampo(c, respuestas[c.id], numeros);
    return { campos, aciertos: Object.values(campos).filter((c) => c.estado === 'correcto').length, total: problema.campos.length };
  };

  // Código de problema: PLANTILLA-SEMILLA, por ejemplo F1-4821
  IL.crearProblema = (codigo) => {
    const m = /^([A-Z]\d)-(\d{4})$/.exec(codigo);
    const plantilla = m && IL.curso.plantillas[m[1]];
    if (!plantilla) return null;
    const azar = IL.crearAzar(IL.semillaDe(codigo));
    // Si con estos datos un procedimiento equivocado da casi el mismo resultado, se generan otros datos.
    let p;
    for (let i = 0; i < 200; i++) {
      p = plantilla.crear(azar);
      for (const c of p.campos) {
        c.tol ??= 0.02; c.dec ??= 2;
        c.errores = c.errores.filter((e) => typeof e.valor !== 'number' || Number.isFinite(e.valor));
      }
      if (!p.campos.some((c) => !c.opciones && c.errores.some((e) => typeof e.valor === 'number' && acierta(c, e.valor)))) break;
    }
    return { codigo, plantilla: m[1], tema: plantilla.tema, titulo: plantilla.titulo, ...p };
  };

  IL.crearSimulacro = (codigo) => {
    const azar = IL.crearAzar(IL.semillaDe('simulacro' + codigo));
    return IL.curso.simulacro.map((grupo) => IL.crearProblema(`${azar.elegir(grupo)}-${azar.entero(1000, 9999)}`));
  };
  // Cada problema vale 4 puntos, repartidos en partes iguales entre sus respuestas.
  IL.calificar = (problemas, respuestas) => {
    const detalle = problemas.map((p, i) => IL.evaluar(p, respuestas[i]));
    const puntos = detalle.map((d) => (4 * d.aciertos) / d.total);
    return { detalle, puntos, nota: Math.round(puntos.reduce((a, b) => a + b, 0) * 10) / 10 };
  };
})();
