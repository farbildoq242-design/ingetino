// Dibujos SVG: perfil de suelo a escala y carta de plasticidad.
(() => {
  const t = (x, y, s, extra = '') => `<text x="${x}" y="${y}" ${extra}>${s}</text>`;
  // capas: [{nombre, h, textura, g, mismoEstrato}], nf: profundidad (m), nfViejo opcional
  const perfil = ({ capas, nf, nfViejo }) => {
    const alto = 230, y0 = 34, x0 = 74, x1 = 206;
    const z = capas.reduce((s, c) => s + c.h, 0), Y = (m) => y0 + (m / z) * alto;
    let a = 0, s = '';
    for (const c of capas) {
      const ya = Y(a), yb = Y(a + c.h), ym = (ya + yb) / 2;
      s += `<rect x="${x0}" y="${ya}" width="${x1 - x0}" height="${yb - ya}" fill="url(#t-${c.textura})"/>`;
      if (a > 0) s += `<line x1="${x0}" y1="${ya}" x2="${x1}" y2="${ya}" class="contacto" ${c.mismoEstrato ? 'stroke-dasharray="5 4"' : ''}/>`;
      s += `<path d="M58 ${ya + 1}V${yb - 1}M53 ${ya + 1}h10M53 ${yb - 1}h10" class="cota"/>`;
      s += t(48, ym + 5, `${c.h.toFixed(1)} m`, 'text-anchor="end"');
      s += t(x1 + 12, ym - 3, c.nombre, 'class="fuerte"') + t(x1 + 12, ym + 14, `${c.g} kN/m³`);
      a += c.h;
    }
    const nivel = (m, viejo) => `<g class="nf${viejo ? ' viejo' : ''}"><path d="M${x1 - 34} ${Y(m) - 13}h16l-8 12z"/><line x1="${x0}" x2="${x1}" y1="${Y(m)}" y2="${Y(m)}"/></g>`;
    if (nfViejo != null) s += nivel(nfViejo, true);
    if (nf != null) s += nivel(nf);
    s += `<line x1="${x0 - 8}" x2="${x1 + 8}" y1="${y0}" y2="${y0}" class="terreno"/>`;
    s += `<circle cx="${(x0 + x1) / 2}" cy="${Y(z)}" r="5" class="punto"/>` + t((x0 + x1) / 2 + 10, Y(z) + 18, 'A', 'class="fuerte"');
    const desc = `Perfil de suelo: ${capas.map((c) => `${c.nombre}, ${c.h.toFixed(1)} m, ${c.g} kN/m³`).join('; ')}. Nivel freático a ${nf} m.`;
    return `<svg class="perfil" viewBox="0 0 340 292" role="img" aria-label="${IL.esc(desc)}">${s}</svg>`;
  };

  const carta = (LL, IP) => {
    const X = (v) => 40 + v * 2.9, Y = (v) => 214 - v * 3.1, A = IL.sucs.lineaA;
    let s = '';
    for (const v of [0, 20, 40, 60, 80, 100]) s += t(X(v), 232, v, 'text-anchor="middle"');
    for (const v of [0, 20, 40, 60]) s += `<line x1="40" x2="330" y1="${Y(v)}" y2="${Y(v)}" class="rejilla"/>` + t(33, Y(v) + 5, v, 'text-anchor="end"');
    s += `<line x1="${X(50)}" x2="${X(50)}" y1="${Y(0)}" y2="${Y(60)}" class="contacto"/>`;
    s += `<path d="M${X(4)} ${Y(4)}H${X(4 / 0.73 + 20)}L${X(100)} ${Y(A(100))}" class="linea-a"/>`;
    s += `<path d="M${X(7)} ${Y(7)}H${X(7 / 0.73 + 20)}" class="contacto" stroke-dasharray="4 3"/>`;
    s += t(X(38), Y(26), 'CL', 'class="fuerte"') + t(X(37), Y(5), 'ML', 'class="fuerte"') + t(X(62), Y(44), 'CH', 'class="fuerte"') + t(X(74), Y(16), 'MH', 'class="fuerte"') + t(X(83), Y(53), 'Línea A', 'text-anchor="end"');
    s += `<circle cx="${X(LL)}" cy="${Y(IP)}" r="6" class="punto"/>`;
    s += t(185, 252, 'Límite líquido, LL', 'text-anchor="middle"') + t(40, 16, 'Índice de plasticidad, IP');
    return `<svg class="carta" viewBox="0 0 345 260" role="img" aria-label="Carta de plasticidad con el suelo en LL ${LL} e IP ${IP}">${s}</svg>`;
  };
  IL.dibujos = { perfil, carta };
})();
