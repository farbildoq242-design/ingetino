// Clasificación SUCS según ASTM D2487, solo suelos inorgánicos.
(() => {
  const lineaA = (LL) => 0.73 * (LL - 20);
  // "mal" activa a propósito un error frecuente, para saber a qué símbolo conduce.
  const finos = (d, mal = {}) => {
    const IP = mal.usaLP ? d.LP : d.LL - d.LP;
    let arriba = IP >= lineaA(d.LL);
    if (mal.invierteA) arriba = !arriba;
    if (d.LL >= 50 && !mal.ignoraLL) return arriba ? 'CH' : 'MH';
    if (!mal.invierteA && !mal.ignoraCLML && arriba && IP >= 4 && IP <= 7) return 'CL-ML';
    return arriba && (IP > 7 || mal.ignoraCLML || mal.invierteA) ? 'CL' : 'ML';
  };
  const clasificar = (d, mal = {}) => {
    if (d.P200 >= 50) return finos(d, mal);
    const retenidoN4 = 100 - d.P4;
    const grava = mal.sobreTotal ? retenidoN4 > 50 : retenidoN4 / (100 - d.P200) > 0.5;
    const L = grava !== !!mal.invierteGS ? 'G' : 'S';
    const cuMin = (L === 'G') !== !!mal.cambiaCu ? 4 : 6;
    const W = d.Cu >= cuMin && (mal.ignoraCc || (d.Cc >= 1 && d.Cc <= 3)) ? 'W' : 'P';
    if (d.P200 < 5) return L + W;
    const f = finos(d, mal);
    const arcilla = f[0] === 'C';
    if (d.P200 <= 12) return mal.sinDoble ? L + W : `${L}${W}-${L}${arcilla ? 'C' : 'M'}`;
    if (f === 'CL-ML') return L === 'G' ? 'GC-GM' : 'SC-SM';
    return L + (arcilla ? 'C' : 'M');
  };

  const variantes = [
    ['total', { sobreTotal: true }, 'Ese símbolo sale si comparas lo retenido en la N.° 4 con el total de la muestra. Se compara con la fracción gruesa, 100 − P<sub>200</sub>.'],
    ['doble', { sinDoble: true }, 'Falta el símbolo doble. Con 5 a 12 % de finos se indican la gradación y el tipo de finos.'],
    ['cl-ml', { ignoraCLML: true }, 'Con IP entre 4 y 7, y sobre la línea A, los finos son CL-ML y no CL.'],
    ['usa-lp', { usaLP: true }, 'Ese símbolo sale si entras a la carta con el LP. Se entra con IP = LL − LP.'],
    ['cu', { cambiaCu: true }, 'Revisa el mínimo de C<sub>u</sub>: 4 para gravas y 6 para arenas.'],
    ['cc', { ignoraCc: true }, 'Falta revisar C<sub>c</sub>: debe estar entre 1 y 3 para que el suelo sea bien gradado.'],
    ['linea-a', { invierteA: true }, 'Revisa la posición respecto a la línea A: arcilla (C) si está en ella o encima, limo (M) si está debajo.'],
    ['ll-50', { ignoraLL: true }, 'Con LL de 50 o más la plasticidad es alta (H). Con menos de 50 es baja (L).'],
    ['grava-arena', { invierteGS: true }, 'Revisa si es grava o arena: es grava (G) si más de la mitad de la fracción gruesa queda en la N.° 4.'],
  ];
  // Mensaje para cuando ningún error por sí solo lleva a ese símbolo
  const porPartes = (ok, dado) => {
    if (ok[0] !== dado[0] && /[GS]/.test(ok[0])) return ['grava-arena', 'Revisa primero si es grava o arena: compara lo retenido en la N.° 4 con la mitad de la fracción gruesa.'];
    if (/^[CM]/.test(ok) && ok.at(-1) !== dado.at(-1)) return ['ll-50', 'Revisa el límite líquido: L si es menor que 50 y H si es 50 o más.'];
    if (ok.includes('-') && !dado.includes('-')) return ['doble', 'Este suelo lleva símbolo doble. Revisa el porcentaje de finos y el IP.'];
    if (/[WP]/.test(ok) && /[WP]/.test(dado) && ok[1] !== dado[1]) return ['gradacion', 'Revisa la gradación con C<sub>u</sub> y C<sub>c</sub>.'];
    return ['finos', 'Revisa el tipo de finos: ubica LL e IP en la carta de plasticidad.'];
  };
  const errores = (d, opciones) => {
    const ok = clasificar(d);
    return opciones.filter((o) => o !== ok).map((valor) => {
      const v = variantes.find(([, mal]) => clasificar(d, mal) === valor);
      const [id, texto] = v ? [v[0], v[2]] : porPartes(ok, valor);
      return { id: 'sucs-' + id, valor, texto };
    });
  };
  IL.sucs = { clasificar, errores, lineaA };
})();
