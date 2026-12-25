// Mecánica de Suelos I: temas y plantillas de problemas.
// Cada plantilla devuelve: d (datos), enunciado, datos, campos, solucion y fuentes.
// En cada campo, "errores" lista resultados equivocados conocidos y qué los produce.
(() => {
  const F = IL.formulas, f = IL.f, GW = F.GW;
  const fr = (a, b) => `<span class="fr"><span>${a}</span><span>${b}</span></span>`;
  const v = (x, s = '') => `<i>${x}</i>${s ? `<sub>${s}</sub>` : ''}`;
  const gd = v('γ', 'd'), gw = v('γ', 'w'), gsat = v('γ', 'sat'), Gs = v('G', 's'), rd = v('ρ', 'd'), Ms = v('M', 's');
  const e_ = v('e'), w_ = v('w'), sig = v('σ'), sigE = "<i>σ′</i>", u_ = v('u'), D = (n) => v('D', n), P = (n) => v('P', n);
  const ARR = (que) => `El método es correcto, pero arrastras tu valor de ${que}. Corrige primero ese.`;
  const hasta = (azar, crear) => { for (let i = 0; i < 400; i++) { const d = crear(azar); if (d) return d; } throw new Error('No se pudo generar el problema'); };

  const p = {};

  // ---------- Relaciones de fases ----------
  p.F1 = { tema: 'fases', titulo: 'Muestra de laboratorio', crear(azar) {
    const d = hasta(azar, () => {
      const V = azar.elegir([400, 500, 850, 944, 1000]), g = azar.paso(2.62, 2.76, 0.01), e = azar.paso(0.45, 0.9, 0.01), S = azar.entero(42, 90) / 100;
      const Ms = Math.round((g * V) / (1 + e)), M = Ms + Math.round((S * e * V) / (1 + e));
      return (M - Ms) / Ms > 0.1 && { V, Gs: g, Ms, M };
    });
    const r = F.fasesDeMuestra(d);
    return { d,
      enunciado: 'En el laboratorio se midió una muestra de suelo antes y después de secarla al horno. Calcula sus relaciones de fases. Usa densidad del agua de 1 g/cm³.',
      datos: [['Masa húmeda', `${d.M} g`], ['Masa seca', `${d.Ms} g`], ['Volumen total', `${d.V} cm³`], [Gs, f(d.Gs)]],
      campos: [
        { id: 'w', etiqueta: 'Contenido de humedad, w', unidad: '%', valor: r.w, dec: 2, errores: [
          { id: 'masa-humeda', valor: (100 * r.Mw) / d.M, texto: 'Ese número sale si divides entre la masa húmeda. La humedad se calcula respecto a la masa seca.' },
          { id: 'seca-humeda', valor: (100 * d.Ms) / d.M, texto: 'Ese número sale si divides la masa seca entre la húmeda. Halla primero la masa de agua, M − M<sub>s</sub>.' }] },
        { id: 'rd', etiqueta: 'Densidad seca, ρd', unidad: 'g/cm³', valor: r.rd, dec: 3, errores: [
          { id: 'densidad-humeda', valor: d.M / d.V, texto: 'Esa es la densidad húmeda. Para la seca se usa solo la masa de sólidos.' },
          { id: 'unidades', valor: r.rd * GW, texto: 'Ese es el peso unitario seco en kN/m³. Aquí se pide la densidad en g/cm³.' },
          { id: 'arrastre', valor: (n) => d.M / d.V / (1 + n.w / 100), texto: ARR('w') }] },
        { id: 'e', etiqueta: 'Relación de vacíos, e', unidad: '', valor: r.e, dec: 3, errores: [
          { id: 'porosidad', valor: r.Vv / d.V, texto: 'Esa es la porosidad: divide entre el volumen total. La relación de vacíos divide entre el volumen de sólidos.' },
          { id: 'falta-restar', valor: d.V / r.Vs, texto: 'Ese número es V / V<sub>s</sub>. Falta restar 1 para obtener los vacíos.' },
          { id: 'solidos-humeda', valor: (d.Gs * d.V) / d.M - 1, texto: 'Ese número sale si hallas el volumen de sólidos con la masa húmeda. Usa la masa seca.' },
          { id: 'arrastre', valor: (n) => d.Gs / n.rd - 1, texto: ARR('ρ<sub>d</sub>') }] },
        { id: 'S', etiqueta: 'Grado de saturación, S', unidad: '%', valor: r.S, dec: 1, errores: [
          { id: 'volumen-total', valor: (100 * r.Mw) / d.V, texto: 'Ese número sale si divides el volumen de agua entre el volumen total. Se divide entre el volumen de vacíos.' },
          { id: 'volumen-solidos', valor: (100 * r.Mw) / r.Vs, texto: 'Ese número sale si divides entre el volumen de sólidos. Se divide entre el volumen de vacíos.' },
          { id: 'arrastre', valor: (n) => (n.w * d.Gs) / n.e, texto: ARR('w o e') }] }],
      solucion: [
        ['La masa de agua es la diferencia entre ambas masas.', `${v('M', 'w')} = ${d.M} − ${d.Ms} = ${r.Mw} g`],
        ['La humedad se refiere a la masa seca.', `${w_} = ${fr(v('M', 'w'), Ms)} = ${fr(r.Mw, d.Ms)} = ${f(r.w)} %`],
        ['La densidad seca usa solo los sólidos.', `${rd} = ${fr(Ms, v('V'))} = ${fr(d.Ms, d.V)} = ${f(r.rd, 3)} g/cm³`],
        ['Separa el volumen de sólidos y el de vacíos.', `${v('V', 's')} = ${fr(Ms, Gs + ' ρ<sub>w</sub>')} = ${fr(d.Ms, f(d.Gs) + ' × 1')} = ${f(r.Vs, 1)} cm³<br>${v('V', 'v')} = ${d.V} − ${f(r.Vs, 1)} = ${f(r.Vv, 1)} cm³`],
        ['Con esos volúmenes salen e y S.', `${e_} = ${fr(v('V', 'v'), v('V', 's'))} = ${fr(f(r.Vv, 1), f(r.Vs, 1))} = ${f(r.e, 3)}<br>${v('S')} = ${fr(v('V', 'w'), v('V', 'v'))} = ${fr(r.Mw, f(r.Vv, 1))} = ${f(r.S, 1)} %`]],
      fuentes: ['unal2', 'das'] };
  } };

  p.F2 = { tema: 'fases', titulo: 'Pesos unitarios', crear(azar) {
    const d = hasta(azar, () => {
      const g = azar.paso(16.5, 20.5, 0.1), w = azar.entero(15, 27), G = azar.paso(2.62, 2.76, 0.01);
      const e = F.vaciosDesdeGammaSeco(G, F.gammaSeco(g, w)), S = (w / 100) * G / e;
      return e > 0.5 && e < 1.1 && S > 0.45 && S < 0.9 && { g, w, Gs: G };
    });
    const s = F.gammaSeco(d.g, d.w), e = F.vaciosDesdeGammaSeco(d.Gs, s), sat = F.gammaSat(d.Gs, e);
    return { d,
      enunciado: 'Se conoce el peso unitario húmedo de un suelo en su estado natural. Calcula su peso unitario seco, su relación de vacíos y el peso unitario que tendría si se saturara sin cambiar de volumen.',
      datos: [['Peso unitario húmedo, γ', `${f(d.g, 1)} kN/m³`], ['Contenido de humedad, w', `${d.w} %`], [Gs, f(d.Gs)], [gw, '9.81 kN/m³']],
      campos: [
        { id: 'gd', etiqueta: 'Peso unitario seco, γd', unidad: 'kN/m³', valor: s, dec: 2, tol: 0.01, errores: [
          { id: 'resta-w', valor: d.g * (1 - d.w / 100), texto: 'Ese número sale con γ(1 − w). El peso del agua es w veces el seco, no el húmedo: se divide entre (1 + w).' },
          { id: 'multiplica', valor: d.g * (1 + d.w / 100), texto: 'Ese número sale si multiplicas por (1 + w). El peso seco es menor que el húmedo: se divide.' }] },
        { id: 'e', etiqueta: 'Relación de vacíos, e', unidad: '', valor: e, dec: 3, errores: [
          { id: 'usa-humedo', valor: F.vaciosDesdeGammaSeco(d.Gs, d.g), texto: 'Ese número sale si usas el peso unitario húmedo. La fórmula lleva el peso unitario seco.' },
          { id: 'falta-restar', valor: 1 + e, texto: 'Falta restar 1: G<sub>s</sub>γ<sub>w</sub>/γ<sub>d</sub> es igual a 1 + e.' },
          { id: 'porosidad', valor: e / (1 + e), texto: 'Esa es la porosidad, n = e/(1 + e). Se pide la relación de vacíos.' },
          { id: 'gw-10', valor: (d.Gs * 10) / s - 1, texto: 'El método es correcto, pero redondeaste γ<sub>w</sub> a 10. El enunciado indica 9.81 kN/m³.' },
          { id: 'arrastre', valor: (n) => F.vaciosDesdeGammaSeco(d.Gs, n.gd), texto: ARR('γ<sub>d</sub>') }] },
        { id: 'gsat', etiqueta: 'Peso unitario saturado, γsat', unidad: 'kN/m³', valor: sat, dec: 2, tol: 0.01, errores: [
          { id: 'sumergido', valor: sat - GW, texto: 'Ese es el peso unitario sumergido, γ′ = γ<sub>sat</sub> − γ<sub>w</sub>. Se pide el saturado.' },
          { id: 'es-humedo', valor: d.g, texto: 'Ese es el peso unitario húmedo del enunciado. Al saturarse, el agua llena todos los vacíos y el peso aumenta.' },
          { id: 'es-seco', valor: s, texto: 'Ese es el peso unitario seco. Falta sumar el agua que llena los vacíos.' },
          { id: 'sin-dividir', valor: (d.Gs + e) * GW, texto: 'Falta dividir entre (1 + e), que es el volumen total para un volumen de sólidos igual a 1.' },
          { id: 'arrastre', valor: (n) => F.gammaSat(d.Gs, n.e), texto: ARR('e') }] }],
      solucion: [
        ['Quita el peso del agua con la humedad en decimal.', `${gd} = ${fr(v('γ'), '1 + ' + w_)} = ${fr(f(d.g, 1), f(1 + d.w / 100))} = ${f(s)} kN/m³`],
        ['Despeja la relación de vacíos.', `${e_} = ${fr(Gs + ' ' + gw, gd)} − 1 = ${fr(f(d.Gs) + ' × 9.81', f(s))} − 1 = ${f(e, 3)}`],
        ['Al saturarse, el agua ocupa todos los vacíos.', `${gsat} = ${fr(`(${Gs} + ${e_}) ${gw}`, '1 + ' + e_)} = ${fr(`(${f(d.Gs)} + ${f(e, 3)}) × 9.81`, f(1 + e, 3))} = ${f(sat)} kN/m³`]],
      fuentes: ['unal2', 'das'] };
  } };

  p.F3 = { tema: 'fases', titulo: 'Arcilla saturada', crear(azar) {
    const d = { w: azar.entero(20, 34), Gs: azar.paso(2.66, 2.78, 0.01) };
    const w = d.w / 100, e = w * d.Gs, n = e / (1 + e), sat = F.gammaSat(d.Gs, e);
    return { d,
      enunciado: 'Una arcilla está bajo el nivel freático y se considera totalmente saturada. Con su humedad y la gravedad específica de sus sólidos, calcula lo que se pide.',
      datos: [['Contenido de humedad, w', `${d.w} %`], [Gs, f(d.Gs)], ['Grado de saturación, S', '100 %'], [gw, '9.81 kN/m³']],
      campos: [
        { id: 'e', etiqueta: 'Relación de vacíos, e', unidad: '', valor: e, dec: 3, errores: [
          { id: 'w-porcentaje', valor: 100 * e, texto: 'Ese número sale si usas w en porcentaje. En S·e = w·G<sub>s</sub>, tanto w como S van en decimal.' },
          { id: 'divide', valor: w / d.Gs, texto: 'Ese número sale si divides w entre G<sub>s</sub>. De S·e = w·G<sub>s</sub> con S = 1 resulta un producto.' },
          { id: 'porosidad', valor: n, texto: 'Esa es la porosidad, n = e/(1 + e). Se pide la relación de vacíos.' }] },
        { id: 'n', etiqueta: 'Porosidad, n', unidad: '%', valor: 100 * n, dec: 1, errores: [
          { id: 'es-e', valor: 100 * e, texto: 'Ese valor es e en porcentaje. La porosidad divide entre el volumen total: n = e/(1 + e).' },
          { id: 'inversa', valor: (100 * e) / (1 - e), texto: 'Ese número sale con e/(1 − e). Esa forma sirve para hallar e a partir de n. Aquí es n = e/(1 + e).' },
          { id: 'solidos', valor: 100 / (1 + e), texto: 'Ese es el porcentaje de sólidos en el volumen total. La porosidad es lo que falta para 100 %.' },
          { id: 'arrastre', valor: (r) => (100 * r.e) / (1 + r.e), texto: ARR('e') }] },
        { id: 'gsat', etiqueta: 'Peso unitario saturado, γsat', unidad: 'kN/m³', valor: sat, dec: 2, tol: 0.01, errores: [
          { id: 'es-seco', valor: (d.Gs * GW) / (1 + e), texto: 'Ese es el peso unitario seco. Falta sumar el agua que llena los vacíos.' },
          { id: 'sumergido', valor: sat - GW, texto: 'Ese es el peso unitario sumergido, γ′ = γ<sub>sat</sub> − γ<sub>w</sub>. Se pide el saturado.' },
          { id: 'sin-dividir', valor: (d.Gs + e) * GW, texto: 'Falta dividir entre (1 + e), que es el volumen total para un volumen de sólidos igual a 1.' },
          { id: 'arrastre', valor: (r) => F.gammaSat(d.Gs, r.e), texto: ARR('e') }] }],
      solucion: [
        ['Con S = 1, la relación entre fases se reduce a un producto.', `${v('S')} ${e_} = ${w_} ${Gs}<br>${e_} = ${f(w)} × ${f(d.Gs)} = ${f(e, 3)}`],
        ['La porosidad se refiere al volumen total.', `${v('n')} = ${fr(e_, '1 + ' + e_)} = ${fr(f(e, 3), f(1 + e, 3))} = ${f(100 * n, 1)} %`],
        ['El peso saturado suma sólidos y agua.', `${gsat} = ${fr(`(${Gs} + ${e_}) ${gw}`, '1 + ' + e_)} = ${fr(`(${f(d.Gs)} + ${f(e, 3)}) × 9.81`, f(1 + e, 3))} = ${f(sat)} kN/m³`]],
      fuentes: ['unal2', 'das'] };
  } };

  p.F4 = { tema: 'fases', titulo: 'Agua para llegar a una humedad', crear(azar) {
    const d = { M: azar.paso(2500, 6000, 50), w1: azar.entero(9, 13), w2: azar.entero(17, 24) };
    const s = d.M / (1 + d.w1 / 100), agua = (s * (d.w2 - d.w1)) / 100;
    return { d,
      enunciado: 'Tienes una porción de suelo húmedo y necesitas llevarla a una humedad mayor para compactarla. Calcula su masa seca y la masa de agua que debes agregar.',
      datos: [['Masa de suelo húmedo', `${d.M} g`], ['Humedad actual', `${d.w1} %`], ['Humedad requerida', `${d.w2} %`]],
      campos: [
        { id: 'Ms', etiqueta: 'Masa seca, Ms', unidad: 'g', valor: s, dec: 0, tol: 0.003, errores: [
          { id: 'resta-w', valor: d.M * (1 - d.w1 / 100), texto: 'Ese número sale con M(1 − w). La humedad es un porcentaje de la masa seca, no de la húmeda: divide entre (1 + w).' },
          { id: 'multiplica', valor: d.M * (1 + d.w1 / 100), texto: 'Ese número sale si multiplicas por (1 + w). La masa seca es menor que la húmeda: se divide.' }] },
        { id: 'agua', etiqueta: 'Agua por agregar', unidad: 'g', valor: agua, dec: 0, errores: [
          { id: 'usa-humeda', valor: (d.M * (d.w2 - d.w1)) / 100, texto: 'Ese número sale si aplicas la diferencia de humedades a la masa húmeda. Se aplica a la masa seca.' },
          { id: 'agua-total', valor: (s * d.w2) / 100, texto: 'Esa es el agua total al final. Resta la que el suelo ya tiene.' },
          { id: 'arrastre', valor: (n) => (n.Ms * (d.w2 - d.w1)) / 100, texto: ARR('M<sub>s</sub>') }] }],
      solucion: [
        ['La masa seca no cambia al agregar agua.', `${Ms} = ${fr(v('M'), '1 + ' + v('w', '1'))} = ${fr(d.M, f(1 + d.w1 / 100))} = ${f(s, 0)} g`],
        ['El agua que falta es la diferencia de humedades sobre la masa seca.', `Δ${v('M', 'w')} = ${Ms} (${v('w', '2')} − ${v('w', '1')}) = ${f(s, 0)} × (${f(d.w2 / 100)} − ${f(d.w1 / 100)}) = ${f(agua, 0)} g`]],
      fuentes: ['unal2'] };
  } };

  // ---------- Granulometría ----------
  const tamices = [['3/8"', '9.50'], ['N.° 4', '4.75'], ['N.° 10', '2.00'], ['N.° 40', '0.425'], ['N.° 100', '0.150'], ['N.° 200', '0.075'], ['Fondo', '']];

  p.G1 = { tema: 'granulometria', titulo: 'Coeficientes Cu y Cc', crear(azar) {
    const d = hasta(azar, () => {
      const D10 = azar.paso(0.08, 0.3, 0.01), Cu = azar.paso(3, 14, 0.1), Cc = azar.paso(0.5, 3.8, 0.1);
      const D60 = Number((D10 * Cu).toFixed(2)), D30 = Number(Math.sqrt(Cc * D10 * D60).toFixed(2)), r = F.coeficientes(D10, D30, D60);
      return D30 > D10 * 1.25 && D60 > D30 * 1.25 && D60 < 4 && Math.abs(r.Cu - 6) > 0.5 && Math.abs(r.Cc - 1) > 0.12 && Math.abs(r.Cc - 3) > 0.25 && { D10, D30, D60 };
    });
    const r = F.coeficientes(d.D10, d.D30, d.D60), bien = r.Cu >= 6 && r.Cc >= 1 && r.Cc <= 3;
    const motivo = r.Cu < 6 ? 'C<sub>u</sub> es menor que 6, el mínimo para arenas.' : 'C<sub>c</sub> está fuera del rango de 1 a 3.';
    const { D10, D30, D60 } = d;
    return { d,
      enunciado: 'De la curva granulométrica de una arena con menos de 5 % de finos se leyeron tres diámetros. Calcula sus coeficientes y decide si está bien gradada según SUCS.',
      datos: [[D('10'), `${f(D10)} mm`], [D('30'), `${f(D30)} mm`], [D('60'), `${f(D60)} mm`]],
      campos: [
        { id: 'Cu', etiqueta: 'Coeficiente de uniformidad, Cu', unidad: '', valor: r.Cu, dec: 2, errores: [
          { id: 'invertido', valor: D10 / D60, texto: 'Está invertido: C<sub>u</sub> es D<sub>60</sub> entre D<sub>10</sub>.' },
          { id: 'd30', valor: D60 / D30, texto: 'Ese número sale con D<sub>60</sub>/D<sub>30</sub>. El denominador es D<sub>10</sub>.' }] },
        { id: 'Cc', etiqueta: 'Coeficiente de curvatura, Cc', unidad: '', valor: r.Cc, dec: 2, errores: [
          { id: 'sin-cuadrado', valor: D30 / (D10 * D60), texto: 'Falta elevar D<sub>30</sub> al cuadrado.' },
          { id: 'invertido', valor: 1 / r.Cc, texto: 'Está invertido: D<sub>30</sub>² va en el numerador.' },
          { id: 'parentesis', valor: (D30 ** 2 / D60) * D10, texto: 'Ese número sale si la calculadora divide entre D<sub>60</sub> y luego multiplica por D<sub>10</sub>. Encierra D<sub>10</sub> × D<sub>60</sub> entre paréntesis.' },
          { id: 'parentesis-2', valor: (D30 ** 2 / D10) * D60, texto: 'Ese número sale si la calculadora divide entre D<sub>10</sub> y luego multiplica por D<sub>60</sub>. Encierra D<sub>10</sub> × D<sub>60</sub> entre paréntesis.' }] },
        { id: 'grad', etiqueta: 'Gradación', opciones: ['SW, bien gradada', 'SP, mal gradada'], valor: bien ? 'SW, bien gradada' : 'SP, mal gradada', errores: [
          { id: 'gradacion', valor: bien ? 'SP, mal gradada' : 'SW, bien gradada', texto: bien ? 'Cumple ambas condiciones para arenas: C<sub>u</sub> de 6 o más y C<sub>c</sub> entre 1 y 3.' : 'No cumple ambas condiciones: ' + motivo }] }],
      solucion: [
        ['Coeficiente de uniformidad.', `${v('C', 'u')} = ${fr(D('60'), D('10'))} = ${fr(f(D60), f(D10))} = ${f(r.Cu)}`],
        ['Coeficiente de curvatura.', `${v('C', 'c')} = ${fr(D('30') + '²', D('10') + ' × ' + D('60'))} = ${fr(f(D30) + '²', `${f(D10)} × ${f(D60)}`)} = ${f(r.Cc)}`],
        ['Una arena es bien gradada si cumple las dos condiciones a la vez.', `${v('C', 'u')} ≥ 6 y 1 ≤ ${v('C', 'c')} ≤ 3<br>${bien ? 'Cumple ambas: SW.' : motivo + ' Es SP.'}`]],
      fuentes: ['unal3', 'astm', 'das'] };
  } };

  p.G2 = { tema: 'granulometria', titulo: 'Tabla de tamizado', crear(azar) {
    const d = { ret: [azar.entero(25, 70), azar.entero(40, 95), azar.entero(60, 130), azar.entero(90, 170), azar.entero(70, 140), azar.entero(35, 90), azar.entero(30, 120)] };
    const tot = d.ret.reduce((a, b) => a + b, 0), pasa = (i) => 100 - (100 * d.ret.slice(0, i + 1).reduce((a, b) => a + b, 0)) / tot;
    const P4 = pasa(1), P200 = pasa(5), ar = P4 - P200, r4 = (100 * d.ret[1]) / tot, r200 = (100 * d.ret[5]) / tot;
    const ac4 = d.ret[0] + d.ret[1], ac200 = tot - d.ret[6];
    return { d,
      enunciado: 'Un ensayo de granulometría por tamizado dio las masas retenidas de la tabla. La suma de las masas es el total de la muestra seca. Calcula lo que se pide.',
      datos: [['Masa total de la muestra', `${tot} g`]],
      tabla: { cabecera: ['Tamiz', 'Abertura (mm)', 'Retenido (g)'], filas: tamices.map(([n, a], i) => [n, a || '–', d.ret[i]]) },
      campos: [
        { id: 'P4', etiqueta: 'Pasa el tamiz N.° 4', unidad: '%', valor: P4, dec: 1, tol: 0.01, errores: [
          { id: 'retenido-acumulado', valor: 100 - P4, texto: 'Ese es el porcentaje retenido acumulado. Lo que pasa es lo que falta para 100 %.' },
          { id: 'solo-tamiz', valor: 100 - r4, texto: 'Ese número sale si restas solo lo retenido en la N.° 4. Suma también lo retenido en los tamices de arriba.' },
          { id: 'retenido-parcial', valor: r4, texto: 'Ese es el porcentaje retenido solo en la N.° 4. Se pide el que pasa.' }] },
        { id: 'P200', etiqueta: 'Pasa el tamiz N.° 200 (finos)', unidad: '%', valor: P200, dec: 1, errores: [
          { id: 'retenido-acumulado', valor: 100 - P200, texto: 'Ese es el porcentaje retenido acumulado. Lo que pasa es lo que falta para 100 %.' },
          { id: 'solo-tamiz', valor: 100 - r200, texto: 'Ese número sale si restas solo lo retenido en la N.° 200. Suma también lo retenido en los tamices de arriba.' },
          { id: 'retenido-parcial', valor: r200, texto: 'Ese es el porcentaje retenido en la N.° 200. Los finos son lo que llega al fondo.' }] },
        { id: 'arena', etiqueta: 'Porcentaje de arena (SUCS)', unidad: '%', valor: ar, dec: 1, errores: [
          { id: 'incluye-grava', valor: 100 - P200, texto: 'Ese número incluye la grava. La arena es lo que pasa la N.° 4 y queda en la N.° 200.' },
          { id: 'incluye-finos', valor: P4, texto: 'Ese número incluye los finos. Resta lo que pasa la N.° 200.' },
          { id: 'es-grava', valor: 100 - P4, texto: 'Ese es el porcentaje de grava, lo retenido hasta la N.° 4.' },
          { id: 'arrastre', valor: (n) => n.P4 - n.P200, texto: ARR('lo que pasa la N.° 4 o la N.° 200') }] }],
      solucion: [
        ['Acumula lo retenido hasta la N.° 4 y resta de 100 %.', `${P('4')} = 100 − ${fr(`100 × ${ac4}`, tot)} = ${f(P4, 1)} %`],
        ['Haz lo mismo hasta la N.° 200.', `${P('200')} = 100 − ${fr(`100 × ${ac200}`, tot)} = ${f(P200, 1)} %`],
        ['En SUCS la arena está entre las aberturas de 4.75 mm y 0.075 mm.', `Arena = ${P('4')} − ${P('200')} = ${f(P4, 1)} − ${f(P200, 1)} = ${f(ar, 1)} %`]],
      fuentes: ['mtc107', 'unal3', 'astm'] };
  } };

  p.G3 = { tema: 'granulometria', titulo: 'Interpolar D30', crear(azar) {
    const d = hasta(azar, () => {
      const [a, b] = azar.elegir([[2, 0.425], [0.425, 0.15], [0.425, 0.106]]);
      const Pa = azar.entero(37, 52), Pb = azar.entero(14, 23), D30 = F.interpolarD(a, Pa, b, Pb, 30);
      const D10 = Number((b * azar.paso(0.35, 0.8, 0.05)).toPrecision(2)), D60 = Number((a * azar.paso(1.4, 2.6, 0.1)).toPrecision(2));
      return { a, b, Pa, Pb, D10, D60, D30 };
    });
    const { a, b, Pa, Pb, D10, D60, D30 } = d, Cc = D30 ** 2 / (D10 * D60), k = (30 - Pb) / (Pa - Pb);
    return { d,
      enunciado: 'Para hallar D<sub>30</sub> solo tienes los dos puntos vecinos de la curva granulométrica. Interpola con el diámetro en escala logarítmica y luego calcula C<sub>c</sub>.',
      datos: [[`Pasa el tamiz de ${a} mm`, `${Pa} %`], [`Pasa el tamiz de ${b} mm`, `${Pb} %`], [D('10'), `${D10} mm`], [D('60'), `${D60} mm`]],
      campos: [
        { id: 'D30', etiqueta: 'Diámetro D30', unidad: 'mm', valor: D30, dec: 3, errores: [
          { id: 'lineal', valor: b + k * (a - b), texto: 'Ese número sale con interpolación lineal. El eje de diámetros es logarítmico: interpola con log D.' },
          { id: 'otro-extremo', valor: F.interpolarD(b, Pa, a, Pb, 30), texto: 'Mediste la proporción desde el extremo contrario. Comprueba qué diámetro corresponde a cada porcentaje.' }] },
        { id: 'Cc', etiqueta: 'Coeficiente de curvatura, Cc', unidad: '', valor: Cc, dec: 2, tol: 0.03, errores: [
          { id: 'sin-cuadrado', valor: D30 / (D10 * D60), texto: 'Falta elevar D<sub>30</sub> al cuadrado.' },
          { id: 'invertido', valor: 1 / Cc, texto: 'Está invertido: D<sub>30</sub>² va en el numerador.' },
          { id: 'arrastre', valor: (n) => n.D30 ** 2 / (D10 * D60), texto: ARR('D<sub>30</sub>') }] }],
      solucion: [
        ['Halla qué fracción del tramo corresponde a 30 %.', `${v('k')} = ${fr(`30 − ${Pb}`, `${Pa} − ${Pb}`)} = ${f(k, 3)}`],
        ['Aplica esa fracción a los logaritmos de los diámetros.', `log ${D('30')} = log ${b} + ${f(k, 3)} (log ${a} − log ${b}) = ${f(Math.log10(D30), 3).replace('-', '−')}<br>${D('30')} = ${f(D30, 3)} mm`],
        ['Con D<sub>30</sub> calcula la curvatura.', `${v('C', 'c')} = ${fr(D('30') + '²', D('10') + ' × ' + D('60'))} = ${fr(f(D30, 3) + '²', `${D10} × ${D60}`)} = ${f(Cc)}`]],
      fuentes: ['unal3', 'das'] };
  } };

  // ---------- Clasificación SUCS ----------
  // Límites de Atterberg lejos de las fronteras, para que un redondeo no cambie el símbolo
  const limites = (azar, conCLML = true) => hasta(azar, () => {
    const LL = azar.entero(22, 78), IP = azar.entero(3, 50), LP = LL - IP, A = IL.sucs.lineaA(LL);
    const clml = LL <= 26 && IP >= 5 && IP <= 6 && IP > A + 0.5;
    const normal = Math.abs(IP - A) >= 2.5 && IP >= 9 && (LL <= 47 || LL >= 53) && IP < 0.9 * (LL - 8);
    return LP >= 13 && LP <= 45 && (clml ? conCLML : normal) && { LL, LP };
  });
  const campoIP = (d) => ({ id: 'IP', etiqueta: 'Índice de plasticidad, IP', unidad: '', valor: d.LL - d.LP, dec: 0, exacto: true, errores: [
    { id: 'suma', valor: d.LL + d.LP, texto: 'Ese número sale si sumas los límites. IP es la diferencia, LL − LP.' },
    { id: 'es-lp', valor: d.LP === d.LL - d.LP ? NaN : d.LP, texto: 'Ese es el límite plástico. IP = LL − LP.' }] });
  const campoSimbolo = (d, opciones) => ({ id: 'sim', etiqueta: 'Símbolo SUCS', opciones, valor: IL.sucs.clasificar(d), errores: IL.sucs.errores(d, opciones) });
  const pasoCarta = (d) => {
    const IP = d.LL - d.LP, A = IL.sucs.lineaA(d.LL), tipo = IL.sucs.clasificar({ P200: 100, LL: d.LL, LP: d.LP });
    return ['Ubica los finos en la carta de plasticidad.', `IP = ${d.LL} − ${d.LP} = ${IP}<br>Línea A: 0.73 (${d.LL} − 20) = ${f(A, 1)}<br>${IP} ${IP >= A ? '≥' : '&lt;'} ${f(A, 1)} y LL ${d.LL >= 50 ? '≥' : '&lt;'} 50: finos ${tipo}`, IL.dibujos.carta(d.LL, IP)];
  };
  const grueso = (azar, P200) => hasta(azar, () => {
    const P4 = azar.entero(P200 + 12, 94), r = (100 - P4) / (100 - P200);
    return Math.abs(r - 0.5) > 0.05 && r > 0.08 && P4;
  });
  const campoGrueso = (d) => ({ id: 'fg', etiqueta: 'Parte de la fracción gruesa retenida en la N.° 4', unidad: '%', valor: (100 * (100 - d.P4)) / (100 - d.P200), dec: 1, tol: 0.005, errores: [
    { id: 'sobre-total', valor: 100 - d.P4, texto: 'Ese es el retenido respecto al total de la muestra. Divídelo entre la fracción gruesa, 100 − P<sub>200</sub>.' },
    { id: 'pasa-n4', valor: (100 * (d.P4 - d.P200)) / (100 - d.P200), texto: 'Esa es la parte de la fracción gruesa que pasa la N.° 4. Se pide la retenida.' }] });
  const pasoGrueso = (d) => {
    const r = (100 * (100 - d.P4)) / (100 - d.P200);
    return ['Pasa menos de 50 % la N.° 200: es de grano grueso. Compara lo retenido en la N.° 4 con la fracción gruesa.', `${fr(`100 − ${d.P4}`, `100 − ${d.P200}`)} = ${fr(100 - d.P4, 100 - d.P200)} = ${f(r, 1)} %<br>${r > 50 ? 'Más de 50 %: es grava (G).' : 'No llega a más de 50 %: es arena (S).'}`];
  };
  const pasoGradacion = (d) => {
    const s = IL.sucs.clasificar(d), min = s[0] === 'G' ? 4 : 6, ok = s[1] === 'W';
    return ['Revisa la gradación. C<sub>c</sub> debe estar entre 1 y 3.', `${v('C', 'u')} = ${d.Cu} ${d.Cu >= min ? '≥' : '&lt;'} ${min}, ${v('C', 'c')} = ${d.Cc}<br>${ok ? 'Cumple ambas: bien gradado (W).' : 'No cumple ambas: mal gradado (P).'}`];
  };
  const gradacion = (azar) => hasta(azar, () => {
    const Cu = azar.paso(2.5, 14, 0.1), Cc = azar.paso(0.5, 3.8, 0.1);
    return Math.abs(Cu - 6) > 0.3 && Math.abs(Cu - 4) > 0.3 && Math.abs(Cc - 1) > 0.1 && Math.abs(Cc - 3) > 0.15 && { Cu, Cc };
  });

  p.S1 = { tema: 'sucs', titulo: 'Suelo de grano fino', crear(azar) {
    const d = { P200: azar.entero(56, 94), ...limites(azar) }, A = IL.sucs.lineaA(d.LL);
    return { d,
      enunciado: 'Clasifica este suelo inorgánico con el sistema SUCS.',
      datos: [['Pasa el tamiz N.° 200', `${d.P200} %`], ['Límite líquido, LL', d.LL], ['Límite plástico, LP', d.LP]],
      campos: [campoIP(d),
        { id: 'A', etiqueta: 'IP de la línea A para ese LL', unidad: '', valor: A, dec: 1, tol: 0.03, errores: [
          { id: 'parentesis', valor: Math.abs(0.73 * d.LL - 20 - A) > 0.1 * Math.abs(A) ? 0.73 * d.LL - 20 : NaN, texto: 'Ese número sale con 0.73 LL − 20. El paréntesis va antes: 0.73 (LL − 20).' },
          { id: 'sin-20', valor: 0.73 * d.LL, texto: 'Falta restar 20 al LL antes de multiplicar: 0.73 (LL − 20).' }] },
        campoSimbolo(d, ['CL', 'ML', 'CL-ML', 'CH', 'MH'])],
      solucion: [['Pasa 50 % o más la N.° 200: es de grano fino.', `${P('200')} = ${d.P200} % ≥ 50 %`], pasoCarta(d), ['El símbolo es el de los finos.', IL.sucs.clasificar(d)]],
      fuentes: ['astm', 'unal5', 'mtc111'] };
  } };

  p.S2 = { tema: 'sucs', titulo: 'Suelo grueso con muchos finos', crear(azar) {
    const P200 = azar.entero(15, 40), d = { P200, P4: grueso(azar, P200), ...limites(azar) };
    return { d,
      enunciado: 'Clasifica este suelo inorgánico con el sistema SUCS. Los límites corresponden a la fracción que pasa la N.° 40.',
      datos: [['Pasa el tamiz N.° 4', `${d.P4} %`], ['Pasa el tamiz N.° 200', `${d.P200} %`], ['Límite líquido, LL', d.LL], ['Límite plástico, LP', d.LP]],
      campos: [campoGrueso(d), campoIP(d), campoSimbolo(d, ['GM', 'GC', 'GC-GM', 'SM', 'SC', 'SC-SM'])],
      solucion: [pasoGrueso(d), ['Tiene más de 12 % de finos: el segundo símbolo depende de su plasticidad.', `${P('200')} = ${d.P200} % &gt; 12 %`], pasoCarta(d), ['Junta ambos símbolos.', IL.sucs.clasificar(d)]],
      fuentes: ['astm', 'unal5'] };
  } };

  p.S3 = { tema: 'sucs', titulo: 'Suelo grueso limpio', crear(azar) {
    const P200 = azar.entero(2, 4), d = { P200, P4: grueso(azar, P200), ...gradacion(azar) };
    return { d,
      enunciado: 'Clasifica este suelo con el sistema SUCS.',
      datos: [['Pasa el tamiz N.° 4', `${d.P4} %`], ['Pasa el tamiz N.° 200', `${d.P200} %`], [v('C', 'u'), f(d.Cu, 1)], [v('C', 'c'), f(d.Cc, 1)]],
      campos: [campoGrueso(d), campoSimbolo(d, ['GW', 'GP', 'SW', 'SP'])],
      solucion: [pasoGrueso(d), ['Tiene menos de 5 % de finos: el segundo símbolo depende de la gradación.', `${P('200')} = ${d.P200} % &lt; 5 %`], pasoGradacion(d), ['Junta ambos símbolos.', IL.sucs.clasificar(d)]],
      fuentes: ['astm', 'unal5'] };
  } };

  p.S4 = { tema: 'sucs', titulo: 'Suelo con símbolo doble', crear(azar) {
    const P200 = azar.entero(6, 11), d = { P200, P4: grueso(azar, P200), ...gradacion(azar), ...limites(azar, false) };
    return { d,
      enunciado: 'Clasifica este suelo inorgánico con el sistema SUCS. Los límites corresponden a la fracción que pasa la N.° 40.',
      datos: [['Pasa el tamiz N.° 4', `${d.P4} %`], ['Pasa el tamiz N.° 200', `${d.P200} %`], [v('C', 'u'), f(d.Cu, 1)], [v('C', 'c'), f(d.Cc, 1)], ['Límite líquido, LL', d.LL], ['Límite plástico, LP', d.LP]],
      campos: [campoIP(d), campoSimbolo(d, ['GW', 'GP', 'GM', 'GC', 'GW-GM', 'GW-GC', 'GP-GM', 'GP-GC', 'SW', 'SP', 'SM', 'SC', 'SW-SM', 'SW-SC', 'SP-SM', 'SP-SC'])],
      solucion: [pasoGrueso(d), ['Tiene entre 5 y 12 % de finos: lleva símbolo doble, con la gradación y el tipo de finos.', `5 % ≤ ${d.P200} % ≤ 12 %`], pasoGradacion(d), pasoCarta(d), ['Junta ambos símbolos.', IL.sucs.clasificar(d)]],
      fuentes: ['astm', 'unal5'] };
  } };

  // ---------- Esfuerzos por peso propio ----------
  const camposEsfuerzo = (r, { total, u }) => [
    { id: 's', etiqueta: 'Esfuerzo total en A, σ', unidad: 'kPa', valor: r.total, dec: 1, tol: 0.008, errores: [
      ...total, { id: 'es-efectivo', valor: r.efectivo, texto: 'Ese es el esfuerzo efectivo. El total incluye el agua: usa γ<sub>sat</sub> bajo el nivel freático.' }] },
    { id: 'u', etiqueta: 'Presión de poros en A, u', unidad: 'kPa', valor: r.u, dec: 1, errores: u },
    { id: 'se', etiqueta: 'Esfuerzo efectivo en A, σ′', unidad: 'kPa', valor: r.efectivo, dec: 1, tol: 0.015, errores: [
      { id: 'suma-u', valor: r.total + r.u, texto: 'Ese número sale si sumas la presión de poros. El esfuerzo efectivo es σ − u.' },
      { id: 'sin-restar', valor: r.total, texto: 'Ese es el esfuerzo total. Falta restar la presión de poros.' },
      { id: 'arrastre', valor: (n) => n.s - n.u, texto: ARR('σ o u') }] }];

  p.E1 = { tema: 'esfuerzos', titulo: 'Nivel freático en el contacto', crear(azar) {
    const d = { h1: azar.paso(2, 4, 0.5), h2: azar.paso(3, 7, 0.5), g1: azar.paso(16, 17.8, 0.1), g2: azar.paso(18.6, 20.4, 0.1) };
    const r = F.esfuerzos([{ h: d.h1, g: d.g1 }, { h: d.h2, g: d.g2 }], d.h1);
    return { d,
      enunciado: 'El nivel freático coincide con el contacto entre la arena y la arcilla. Calcula los esfuerzos verticales por peso propio en A, en la base de la arcilla.',
      datos: [['Arena húmeda, γ', `${f(d.g1, 1)} kN/m³`], ['Arcilla saturada, γ<sub>sat</sub>', `${f(d.g2, 1)} kN/m³`], [gw, '9.81 kN/m³']],
      figura: IL.dibujos.perfil({ capas: [{ nombre: 'Arena', h: d.h1, textura: 'arena', g: f(d.g1, 1) }, { nombre: 'Arcilla', h: d.h2, textura: 'arcilla', g: f(d.g2, 1) }], nf: d.h1 }),
      campos: camposEsfuerzo(r, {
        total: [{ id: 'falta-capa', valor: d.h2 * d.g2, texto: 'Falta el peso de la arena. El esfuerzo total suma todos los estratos sobre el punto.' }],
        u: [{ id: 'desde-superficie', valor: GW * r.z, texto: 'Ese número sale si mides la profundidad desde la superficie. La presión de poros se mide desde el nivel freático.' },
          { id: 'capa-seca', valor: d.h1 === d.h2 ? NaN : GW * d.h1, texto: 'Usaste el espesor de la arena, que está sobre el nivel freático. La altura de agua es el espesor de la arcilla.' }] }),
      solucion: [
        ['El esfuerzo total suma el peso de todos los estratos.', `${sig} = ${f(d.g1, 1)} × ${f(d.h1, 1)} + ${f(d.g2, 1)} × ${f(d.h2, 1)} = ${f(r.total, 1)} kPa`],
        ['La altura de agua se mide desde el nivel freático.', `${u_} = ${gw} ${v('h', 'w')} = 9.81 × ${f(d.h2, 1)} = ${f(r.u, 1)} kPa`],
        ['El esfuerzo efectivo es la diferencia.', `${sigE} = ${sig} − ${u_} = ${f(r.total, 1)} − ${f(r.u, 1)} = ${f(r.efectivo, 1)} kPa`]],
      fuentes: ['unal9', 'unal10', 'das'] };
  } };

  p.E2 = { tema: 'esfuerzos', titulo: 'Nivel freático dentro de un estrato', crear(azar) {
    const d = { zw: azar.paso(1.5, 2.5, 0.5), hs: azar.paso(2, 3, 0.5), h2: azar.paso(2, 4, 0.5), g1: azar.paso(16, 17, 0.1), gs: azar.paso(19.4, 20.4, 0.1), g2: azar.paso(18, 19, 0.1) };
    const r = F.esfuerzos([{ h: d.zw, g: d.g1 }, { h: d.hs, g: d.gs }, { h: d.h2, g: d.g2 }], d.zw);
    return { d,
      enunciado: 'El nivel freático está dentro del estrato de arena. Calcula los esfuerzos verticales por peso propio en A, en la base de la arcilla.',
      datos: [['Arena sobre el nivel freático, γ', `${f(d.g1, 1)} kN/m³`], ['Arena saturada, γ<sub>sat</sub>', `${f(d.gs, 1)} kN/m³`], ['Arcilla saturada, γ<sub>sat</sub>', `${f(d.g2, 1)} kN/m³`], [gw, '9.81 kN/m³']],
      figura: IL.dibujos.perfil({ capas: [{ nombre: 'Arena', h: d.zw, textura: 'arena', g: f(d.g1, 1) }, { nombre: 'Arena saturada', h: d.hs, textura: 'arena', g: f(d.gs, 1), mismoEstrato: true }, { nombre: 'Arcilla', h: d.h2, textura: 'arcilla', g: f(d.g2, 1) }], nf: d.zw }),
      campos: camposEsfuerzo(r, {
        total: [{ id: 'sin-saturar', valor: d.g1 * (d.zw + d.hs) + d.g2 * d.h2, texto: 'Ese número sale si usas el mismo γ en toda la arena. Bajo el nivel freático la arena lleva γ<sub>sat</sub>.' },
          { id: 'todo-saturado', valor: d.gs * (d.zw + d.hs) + d.g2 * d.h2, texto: 'Ese número sale si usas γ<sub>sat</sub> en toda la arena. Sobre el nivel freático la arena lleva γ.' }],
        u: [{ id: 'desde-superficie', valor: GW * r.z, texto: 'Ese número sale si mides la profundidad desde la superficie. La presión de poros se mide desde el nivel freático.' },
          { id: 'desde-contacto', valor: GW * d.h2, texto: 'Ese número sale si mides desde el contacto entre estratos. Se mide desde el nivel freático, que está más arriba.' }] }),
      solucion: [
        ['Separa la arena en el nivel freático y suma los tres pesos.', `${sig} = ${f(d.g1, 1)} × ${f(d.zw, 1)} + ${f(d.gs, 1)} × ${f(d.hs, 1)} + ${f(d.g2, 1)} × ${f(d.h2, 1)} = ${f(r.total, 1)} kPa`],
        ['La altura de agua va del nivel freático hasta A.', `${u_} = 9.81 × (${f(d.hs, 1)} + ${f(d.h2, 1)}) = ${f(r.u, 1)} kPa`],
        ['El esfuerzo efectivo es la diferencia.', `${sigE} = ${f(r.total, 1)} − ${f(r.u, 1)} = ${f(r.efectivo, 1)} kPa`]],
      fuentes: ['unal9', 'unal10', 'das'] };
  } };

  p.E3 = { tema: 'esfuerzos', titulo: 'Descenso del nivel freático', crear(azar) {
    const d = { z: azar.paso(7, 12, 0.5), baja: azar.paso(2, 4, 0.5), g: azar.paso(18.6, 20.4, 0.1) };
    const a = F.esfuerzos([{ h: d.z, g: d.g }], 0), b = F.esfuerzos([{ h: d.z, g: d.g }], d.baja), dif = b.efectivo - a.efectivo;
    return { d,
      enunciado: `El nivel freático estaba en la superficie y bajó ${f(d.baja, 1)} m por bombeo. Supón que el suelo sobre el nuevo nivel sigue saturado por capilaridad, con el mismo γ<sub>sat</sub>. Calcula cómo cambia el esfuerzo efectivo vertical en A.`,
      datos: [['Profundidad de A', `${f(d.z, 1)} m`], ['Descenso del nivel freático', `${f(d.baja, 1)} m`], [gsat, `${f(d.g, 1)} kN/m³`], [gw, '9.81 kN/m³']],
      figura: IL.dibujos.perfil({ capas: [{ nombre: 'Limo', h: d.z, textura: 'limo', g: f(d.g, 1) }], nf: d.baja, nfViejo: 0 }),
      campos: [
        { id: 's1', etiqueta: 'Esfuerzo efectivo inicial en A', unidad: 'kPa', valor: a.efectivo, dec: 1, tol: 0.015, errores: [
          { id: 'sin-restar', valor: a.total, texto: 'Ese es el esfuerzo total. Falta restar la presión de poros.' },
          { id: 'usa-final', valor: b.efectivo, texto: 'Ese es el valor después del descenso. Al inicio el nivel freático está en la superficie.' }] },
        { id: 's2', etiqueta: 'Esfuerzo efectivo final en A', unidad: 'kPa', valor: b.efectivo, dec: 1, tol: 0.015, errores: [
          { id: 'sin-cambio', valor: a.efectivo, texto: 'Ese es el valor inicial. Al bajar el nivel, u disminuye y el esfuerzo total no cambia: el efectivo aumenta.' },
          { id: 'sentido', valor: a.efectivo - dif, texto: 'El cambio va en sentido contrario. Al bajar el agua, u disminuye y el esfuerzo efectivo aumenta.' },
          { id: 'sin-restar', valor: b.total, texto: 'Ese es el esfuerzo total. Falta restar la presión de poros.' }] },
        { id: 'ds', etiqueta: 'Aumento del esfuerzo efectivo', unidad: 'kPa', valor: dif, dec: 1, errores: [
          { id: 'usa-gsat', valor: d.g * d.baja, texto: 'Ese número sale con γ<sub>sat</sub> × descenso. El peso del suelo no cambió, solo la presión del agua: usa γ<sub>w</sub>.' },
          { id: 'usa-sumergido', valor: (d.g - GW) * d.baja, texto: 'Ese número sale con γ′ × descenso. Lo que cambió es la presión del agua: usa γ<sub>w</sub>.' },
          { id: 'arrastre', valor: (n) => n.s2 - n.s1, texto: ARR('los esfuerzos') }] }],
      solucion: [
        ['El esfuerzo total no cambia, porque el suelo sigue saturado.', `${sig} = ${f(d.g, 1)} × ${f(d.z, 1)} = ${f(a.total, 1)} kPa`],
        ['Al inicio, el agua llega a la superficie.', `${u_} = 9.81 × ${f(d.z, 1)} = ${f(a.u, 1)} kPa<br>${sigE} = ${f(a.total, 1)} − ${f(a.u, 1)} = ${f(a.efectivo, 1)} kPa`],
        ['Después, la altura de agua es menor.', `${u_} = 9.81 × (${f(d.z, 1)} − ${f(d.baja, 1)}) = ${f(b.u, 1)} kPa<br>${sigE} = ${f(b.total, 1)} − ${f(b.u, 1)} = ${f(b.efectivo, 1)} kPa`],
        ['El aumento es igual a la presión de agua perdida.', `Δ${sigE} = ${gw} × ${f(d.baja, 1)} = ${f(dif, 1)} kPa`]],
      fuentes: ['unal9', 'unal10'] };
  } };

  const unal = 'https://repositorio.unal.edu.co/handle/unal/3375', autores = 'Duque-Escobar, G. y Escobar, C. E. <cite>Mecánica de los suelos</cite>. Universidad Nacional de Colombia';
  IL.curso = {
    id: 'suelos1', nombre: 'Mecánica de Suelos I',
    temas: [
      { id: 'fases', nombre: 'Relaciones de fases', textura: 'grava', detalle: 'Humedad, vacíos, saturación y pesos unitarios' },
      { id: 'granulometria', nombre: 'Granulometría', textura: 'arena', detalle: 'Tamizado, D30, Cu y Cc' },
      { id: 'sucs', nombre: 'Clasificación SUCS', textura: 'limo', detalle: 'Suelos finos, gruesos y con símbolo doble' },
      { id: 'esfuerzos', nombre: 'Esfuerzos por peso propio', textura: 'arcilla', detalle: 'Esfuerzo total, presión de poros y esfuerzo efectivo' },
    ],
    plantillas: p,
    // Un problema de cada grupo, en este orden
    simulacro: [['F1', 'F2'], ['F3', 'F4'], ['G1', 'G2', 'G3'], ['S1', 'S2', 'S3', 'S4'], ['E1', 'E2', 'E3']],
    fuentes: {
      unal2: [`${autores}, cap. 2, relaciones de volumen y peso.`, unal],
      unal3: [`${autores}, cap. 3, granulometría.`, unal],
      unal5: [`${autores}, cap. 5, clasificación de suelos.`, unal],
      unal9: [`${autores}, cap. 9, principio de esfuerzo efectivo.`, unal],
      unal10: [`${autores}, cap. 10, esfuerzos geostáticos.`, unal],
      astm: ['ASTM D2487. <cite>Standard Practice for Classification of Soils for Engineering Purposes (Unified Soil Classification System)</cite>.', 'https://www.astm.org/d2487-17r25.html'],
      mtc107: ['MTC. <cite>Manual de Ensayo de Materiales</cite>, 2016. Ensayo MTC E 107, granulometría por tamizado.', 'https://portal.mtc.gob.pe/transportes/caminos/normas_carreteras/MTC%20NORMAS/ARCH_PDF/MAN_5%20%20EM-2016.pdf'],
      mtc111: ['MTC. <cite>Manual de Ensayo de Materiales</cite>, 2016. Ensayo MTC E 111, límite plástico e índice de plasticidad.', 'https://portal.mtc.gob.pe/transportes/caminos/normas_carreteras/MTC%20NORMAS/ARCH_PDF/MAN_5%20%20EM-2016.pdf'],
      das: ['Das, B. M. <cite>Fundamentos de ingeniería de cimentaciones</cite>, 7.ª ed., cap. 1, propiedades geotécnicas del suelo.', null],
    },
  };
})();
