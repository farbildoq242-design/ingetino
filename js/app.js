// Interfaz: pantallas, botones y simulacro con tiempo.
(() => {
  const MINUTOS = 50;
  const main = document.getElementById('contenido');
  const { avance, curso, esc } = IL;
  const tema = (id) => curso.temas.find((t) => t.id === id);
  const plural = (n, uno, varios) => `${n} ${n === 1 ? uno : varios}`;
  // γd, Cu, D30... con subíndice en las etiquetas
  const sub = (s) => s.replace(/γ(sat|d)|ρd|C([uc])\b|D(\d\d)\b|\bMs\b/g, (m) => `${m[0]}<sub>${m.slice(1)}</sub>`);

  const preguntar = (texto, si, no) => new Promise((ok) => {
    const d = document.getElementById('dialogo'), [b1, b2] = d.querySelectorAll('button');
    d.querySelector('p').textContent = texto; b1.textContent = si; b2.textContent = no;
    d.returnValue = '';
    d.addEventListener('close', () => ok(d.returnValue === 'si'), { once: true });
    d.showModal();
  });

  // ---------- Piezas ----------
  const vistaCampo = (c, prefijo, valor, r) => {
    const id = `${prefijo}-${c.id}`, clase = r ? { correcto: 'bien', incorrecto: 'mal', invalido: 'mal', vacio: 'vacio' }[r.estado] : '';
    const control = c.opciones
      ? `<select id="${id}" data-campo="${c.id}"><option value="">Elige</option>${c.opciones.map((o) => `<option${o === valor ? ' selected' : ''}>${esc(o)}</option>`).join('')}</select>`
      : `<input id="${id}" data-campo="${c.id}" type="text" inputmode="decimal" autocomplete="off" maxlength="14" value="${esc(valor ?? '')}">`;
    return `<div class="campo ${clase}"><label for="${id}">${sub(esc(c.etiqueta))}</label><div class="control">${control}${c.unidad ? `<span class="unidad">${c.unidad}</span>` : ''}</div><div class="aviso" id="${id}-aviso">${r ? vistaAviso(r) : ''}</div></div>`;
  };
  const vistaAviso = (r) => `<strong>${{ correcto: 'Correcto.', incorrecto: 'No coincide.', invalido: 'No se puede leer.', vacio: '' }[r.estado]}</strong> ${r.texto || ''}`;

  const vistaDatos = (p) => `<p class="enunciado">${p.enunciado}</p>
    <div class="datos${p.figura ? ' con-figura' : ''}"><dl>${p.datos.map(([k, x]) => `<div><dt>${k}</dt><dd>${x}</dd></div>`).join('')}</dl>
    ${p.tabla ? `<table><thead><tr>${p.tabla.cabecera.map((h) => `<th scope="col">${h}</th>`).join('')}</tr></thead><tbody>${p.tabla.filas.map((f) => `<tr>${f.map((x) => `<td>${x}</td>`).join('')}</tr>`).join('')}</tbody></table>` : ''}
    ${p.figura || ''}</div>`;

  const enlaceWhatsApp = (texto, numero = '') => `https://wa.me/${numero}?text=${encodeURIComponent(texto)}`;
  const vistaSolucion = (p) => `<div class="solucion"><h3>Solución</h3>
    <dl class="respuestas">${p.campos.map((c) => `<div><dt>${sub(esc(c.etiqueta))}</dt><dd>${c.opciones ? c.valor : IL.f(c.valor, c.dec)} ${c.unidad || ''}</dd></div>`).join('')}</dl>
    <ol>${p.solucion.map(([t, m, fig]) => `<li><p>${t}</p><p class="mate">${m}</p>${fig || ''}</li>`).join('')}</ol>
    <h4>Fuentes</h4><ul class="fuentes">${p.fuentes.map(vistaFuente).join('')}</ul>
    <p class="codigo">Problema ${p.codigo}.${IL.config.whatsapp ? ` <a target="_blank" rel="noopener" href="${enlaceWhatsApp(`Encontré un posible error en el problema ${p.codigo}: `, IL.config.whatsapp)}">Avisar de un error en este problema</a>` : ''}</p></div>`;
  const vistaFuente = (id) => { const [t, url] = curso.fuentes[id]; return `<li>${t}${url ? ` <a href="${url}" target="_blank" rel="noopener">Abrir fuente</a>` : ''}</li>`; };

  const leerCampos = (raiz) => Object.fromEntries([...raiz.querySelectorAll('[data-campo]')].map((x) => [x.dataset.campo, x.value]));

  // ---------- Inicio ----------
  const inicio = () => {
    const t = avance.porTema(), enCurso = avance.datos.enCurso;
    main.innerHTML = `
      <section class="portada"><h1>Practica Suelos&nbsp;I y descubre en qué te equivocas</h1>
      <p>Escribe tu resultado. Si reconocemos el error, te decimos de dónde sale ese número y cómo corregirlo.</p>
      <div class="acciones"><a class="boton" href="#/simulacro">${enCurso ? 'Continuar simulacro' : 'Hacer un simulacro'}</a><span>5 problemas, ${MINUTOS} minutos, nota sobre 20</span></div></section>
      <section aria-labelledby="t-temas"><h2 id="t-temas">Practica por tema</h2>
      <ul class="columna">${curso.temas.map((x) => {
        const a = t[x.id];
        return `<li><a href="#/practica/${x.id}"><svg aria-hidden="true"><rect width="100%" height="100%" fill="url(#t-${x.textura})"/></svg>
          <span class="estrato"><span class="nombre">${x.nombre}</span><span>${sub(x.detalle)}</span><span class="avance">${a.total ? `${a.ok} de ${plural(a.total, 'respuesta correcta', 'respuestas correctas')}` : 'Sin practicar'}</span></span></a></li>`;
      }).join('')}</ul></section>
      ${avance.guardaBien ? '' : '<p class="nota-aviso">Tu navegador no permite guardar datos. Puedes practicar, pero tu avance se perderá al cerrar la página.</p>'}`;
  };

  // ---------- Práctica ----------
  const nuevoCodigo = (idTema, anterior) => {
    const todas = Object.keys(curso.plantillas).filter((k) => curso.plantillas[k].tema === idTema);
    const otras = todas.filter((k) => k !== anterior);
    return `${otras[Math.floor(Math.random() * otras.length)]}-${IL.codigoNuevo()}`;
  };
  const practica = (codigo) => {
    const p = IL.crearProblema(codigo);
    if (!p) return noExiste();
    let contado = false; // solo cuenta el primer intento, y antes de ver la solución
    main.innerHTML = `<p class="ruta"><a href="#/">Temas</a> / ${tema(p.tema).nombre}</p>
      <article class="problema"><h1>${p.titulo}</h1>${vistaDatos(p)}
      <form novalidate><div class="campos">${p.campos.map((c) => vistaCampo(c, 'p')).join('')}</div>
      <p class="resumen" role="status"></p>
      <div class="acciones"><button class="boton">Revisar respuestas</button><button type="button" class="boton claro" data-solucion>Ver solución</button></div></form>
      <div class="hueco-solucion"></div>
      <p class="siguiente"><a href="#/practica/${p.plantilla}-${IL.codigoNuevo()}">Otro problema de este tipo</a><a href="#/practica/${nuevoCodigo(p.tema, p.plantilla)}">Cambiar de tipo de problema</a></p></article>`;
    const form = main.querySelector('form'), resumen = main.querySelector('.resumen');
    form.addEventListener('submit', (ev) => {
      ev.preventDefault();
      const r = IL.evaluar(p, leerCampos(form));
      if (Object.values(r.campos).every((x) => x.estado === 'vacio')) { resumen.textContent = 'Escribe al menos una respuesta para revisarla.'; form.querySelector('[data-campo]').focus(); return; }
      if (!contado) { avance.registrar(p, r); contado = true; }
      for (const c of p.campos) {
        const caja = form.querySelector(`[data-campo="${c.id}"]`).closest('.campo'), x = r.campos[c.id];
        caja.className = 'campo ' + { correcto: 'bien', incorrecto: 'mal', invalido: 'mal', vacio: 'vacio' }[x.estado];
        caja.querySelector('.aviso').innerHTML = vistaAviso(x);
      }
      resumen.textContent = r.aciertos === r.total ? 'Todo correcto.' : `${r.aciertos} de ${r.total} correctas. Corrige y vuelve a revisar, o mira la solución.`;
    });
    main.querySelector('[data-solucion]').addEventListener('click', (ev) => {
      contado = true;
      ev.target.hidden = true;
      const h = main.querySelector('.hueco-solucion');
      h.innerHTML = vistaSolucion(p);
      h.scrollIntoView({ block: 'start' });
    });
  };

  // ---------- Simulacro ----------
  let reloj = null;
  const quedan = () => Math.max(0, Math.ceil((avance.datos.enCurso.fin - Date.now()) / 1000));
  const mmss = (s) => `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`;

  const terminar = () => {
    const { codigo, respuestas } = avance.datos.enCurso, ps = IL.crearSimulacro(codigo), r = IL.calificar(ps, respuestas);
    ps.forEach((p, i) => avance.registrar(p, r.detalle[i]));
    avance.datos.simulacros = [...avance.datos.simulacros, { codigo, nota: r.nota, respuestas, fecha: Date.now() }].slice(-20);
    avance.datos.enCurso = null;
    avance.guardar();
    location.replace(`#/resultado/${codigo}`);
  };

  const presentarSimulacro = (codigo) => {
    const compartido = codigo != null; codigo ??= IL.codigoNuevo();
    main.innerHTML = `<section class="portada"><h1>Simulacro de Suelos I</h1>
      <p>Son 5 problemas: dos de fases, uno de granulometría, uno de SUCS y uno de esfuerzos. Tienes ${MINUTOS} minutos y el tiempo sigue corriendo aunque cierres la página.</p>
      <p>Ten a mano papel y calculadora. Cada problema vale 4 puntos, repartidos entre sus respuestas. Se califica solo el resultado, así que tu docente podría darte puntaje por el procedimiento.</p>
      ${compartido ? `<p><strong>Este es el simulacro ${codigo}.</strong> Quien abra el mismo código resuelve los mismos problemas.</p>` : ''}
      <div class="acciones"><button class="boton" data-empezar>Empezar simulacro</button></div></section>`;
    main.querySelector('[data-empezar]').addEventListener('click', () => {
      avance.datos.enCurso = { codigo, fin: Date.now() + MINUTOS * 60000, respuestas: [{}, {}, {}, {}, {}] };
      avance.guardar();
      rendirSimulacro(); window.scrollTo(0, 0);
    });
  };

  const rendirSimulacro = (pedido) => {
    const s = avance.datos.enCurso, ps = IL.crearSimulacro(s.codigo);
    main.innerHTML = `<div class="barra"><span>Simulacro ${s.codigo}</span><span class="reloj" role="timer" aria-label="Tiempo restante"></span></div>
      <h1 class="oculto">Simulacro ${s.codigo}</h1>${pedido ? `<p class="nota-aviso">Tienes este simulacro en curso. Termínalo o abandónalo y vuelve a abrir el enlace del simulacro ${pedido}.</p>` : ''}<form novalidate>
      ${ps.map((p, i) => `<article class="problema" data-i="${i}"><h2>${i + 1}. ${p.titulo}</h2>${vistaDatos(p)}<div class="campos">${p.campos.map((c) => vistaCampo(c, 's' + i, s.respuestas[i][c.id])).join('')}</div></article>`).join('')}
      <div class="acciones final"><button class="boton">Terminar y ver nota</button><button type="button" class="enlace" data-salir>Abandonar simulacro</button></div></form>`;
    const form = main.querySelector('form'), marca = main.querySelector('.reloj');
    form.addEventListener('input', (ev) => {
      const i = ev.target.closest('article')?.dataset.i;
      if (i == null) return;
      s.respuestas[i][ev.target.dataset.campo] = ev.target.value;
      avance.guardar();
    });
    form.addEventListener('submit', async (ev) => {
      ev.preventDefault();
      const faltan = [...form.querySelectorAll('[data-campo]')].filter((x) => !x.value.trim()).length;
      if (faltan && !(await preguntar(`${faltan === 1 ? 'Te falta 1 respuesta' : `Te faltan ${faltan} respuestas`}. ¿Terminar de todos modos?`, 'Terminar', 'Seguir resolviendo'))) return;
      if (avance.datos.enCurso) terminar();
    });
    form.querySelector('[data-salir]').addEventListener('click', async () => {
      if (!(await preguntar('Se borrarán las respuestas de este simulacro.', 'Abandonar', 'Seguir resolviendo')) || !avance.datos.enCurso) return;
      avance.datos.enCurso = null; avance.guardar(); location.hash = '#/';
    });
    const tic = () => {
      const q = quedan();
      marca.textContent = mmss(q); marca.classList.toggle('poco', q <= 300);
      if (!q) { const d = document.getElementById('dialogo'); if (d.open) d.close('no'); clearInterval(reloj); terminar(); }
    };
    reloj = setInterval(tic, 1000); tic();
  };

  const simulacro = (codigo) => {
    const s = avance.datos.enCurso;
    if (s) return quedan() ? rendirSimulacro(codigo && codigo !== s.codigo ? codigo : null) : terminar();
    presentarSimulacro(codigo);
  };

  const resultado = (codigo) => {
    const s = avance.datos.simulacros.findLast((x) => x.codigo === codigo);
    if (!s) return presentarSimulacro(codigo);
    const ps = IL.crearSimulacro(codigo), r = IL.calificar(ps, s.respuestas);
    // El enlace solo sirve si la página está publicada en internet
    const publicada = location.protocol.startsWith('http') && !/^(localhost|127\.)/.test(location.hostname);
    const invita = `Saqué ${IL.f(r.nota, 1)} de 20 en un simulacro de Suelos I. Resuelve el mismo, código ${codigo}${publicada ? `: ${location.origin}${location.pathname}#/simulacro/${codigo}` : '.'}`;
    main.innerHTML = `<section class="portada"><h1>Tu nota: ${IL.f(r.nota, 1)} de 20</h1>
      <table class="notas"><thead><tr><th scope="col">Problema</th><th scope="col">Correctas</th><th scope="col">Puntos</th></tr></thead><tbody>${ps.map((p, i) => `<tr><td>${i + 1}. ${p.titulo}</td><td>${r.detalle[i].aciertos} de ${r.detalle[i].total}</td><td>${IL.f(r.puntos[i], 1)}</td></tr>`).join('')}</tbody></table>
      <div class="acciones"><a class="boton" target="_blank" rel="noopener" href="${esc(enlaceWhatsApp(invita))}">Retar a un compañero por WhatsApp</a><a class="boton claro" href="#/errores">Ver mis errores</a></div>
      <p>${IL.config.formulario ? `<a href="${esc(IL.config.formulario)}" target="_blank" rel="noopener">Dar mi opinión sobre el simulacro</a>` : ''}</p></section>
      ${ps.map((p, i) => `<article class="problema"><h2>${i + 1}. ${p.titulo}</h2>${vistaDatos(p)}<fieldset class="campos" disabled><legend class="oculto">Tus respuestas</legend>${p.campos.map((c) => vistaCampo(c, 'r' + i, s.respuestas[i][c.id], r.detalle[i].campos[c.id])).join('')}</fieldset><details><summary>Ver solución</summary>${vistaSolucion(p)}</details></article>`).join('')}
      <div class="acciones final"><a class="boton" href="#/simulacro">Hacer otro simulacro</a></div>`;
  };

  // ---------- Mis errores ----------
  const errores = () => {
    const pend = avance.pendientes(), sims = avance.datos.simulacros;
    const filas = pend.map((x) => {
      const p = IL.crearProblema(x.codigo), c = p?.campos.find((k) => k.id === x.campo);
      if (!c) return '';
      const texto = c.errores.find((e) => e.id === x.error)?.texto || 'Tu resultado no coincidió con ningún error conocido. Repasa el procedimiento completo.';
      return `<li><h3>${sub(esc(c.etiqueta))}</h3><p class="meta">${p.titulo}. ${plural(x.veces, 'vez', 'veces')}.</p><p>${texto}</p><a class="boton claro" href="#/practica/${p.plantilla}-${IL.codigoNuevo()}">Practicar este error</a></li>`;
    }).join('');
    main.innerHTML = `<h1>Mis errores</h1>
      ${filas ? `<p>Cada error se queda aquí hasta que esa misma respuesta te salga bien en otro problema.</p><ul class="errores">${filas}</ul>`
        : `<p>${avance.datos.intentos.length ? 'No tienes errores pendientes. Prueba un simulacro para encontrar qué más repasar.' : 'Aquí aparecerán las respuestas que falles, con la causa cuando la reconozcamos. Empieza por un problema o un simulacro.'}</p><div class="acciones"><a class="boton" href="#/simulacro">Hacer un simulacro</a><a class="boton claro" href="#/">Elegir un tema</a></div>`}
      ${sims.length ? `<h2>Mis simulacros</h2><table class="notas"><thead><tr><th scope="col">Fecha</th><th scope="col">Código</th><th scope="col">Nota</th></tr></thead><tbody>${[...sims].reverse().map((s) => `<tr><td>${new Date(s.fecha).toLocaleDateString('es-PE')}</td><td><a href="#/resultado/${s.codigo}">${s.codigo}</a></td><td>${IL.f(s.nota, 1)}</td></tr>`).join('')}</tbody></table>` : ''}
      ${avance.datos.intentos.length || sims.length ? '<p class="borrar">Tu avance está guardado solo en este navegador. <button class="enlace" data-borrar>Borrar mi avance</button></p>' : ''}`;
    main.querySelector('[data-borrar]')?.addEventListener('click', async () => {
      if (await preguntar('Se borrarán tus errores, tus notas y cualquier simulacro en curso. No se puede deshacer.', 'Borrar', 'Conservar')) { avance.borrar(); errores(); }
    });
  };

  // ---------- Fuentes ----------
  const fuentes = () => {
    main.innerHTML = `<h1>Fuentes y criterios</h1>
      <h2>Criterios que usa Ingetino</h2><ul class="lista">
      <li>Peso unitario del agua: 9.81 kN/m³. Densidad del agua: 1 g/cm³.</li>
      <li>Se acepta un margen de 0.3 a 3 % según la respuesta, para que el redondeo no te perjudique. El IP debe ser exacto.</li>
      <li>Puedes escribir decimales con punto o con coma.</li>
      <li>SUCS según ASTM D2487, solo para suelos inorgánicos. No incluye AASHTO.</li>
      <li>El mensaje de error dice qué procedimiento lleva a ese número. Puede que hayas llegado por otro camino.</li>
      <li>Los datos de los problemas son inventados y no describen suelos reales.</li>
      <li>Tu avance se guarda en tu navegador. Ingetino no lo envía a ningún servidor.</li></ul>
      <h2>Fuentes</h2><ul class="fuentes">${Object.keys(curso.fuentes).map(vistaFuente).join('')}</ul>`;
  };

  const noExiste = () => { main.innerHTML = '<h1>Esta página no existe</h1><p>Revisa el enlace o vuelve a los temas.</p><div class="acciones"><a class="boton" href="#/">Ver temas</a></div>'; };

  // ---------- Navegación ----------
  let primera = true;
  const ir = () => {
    clearInterval(reloj);
    const [ruta, arg] = location.hash.replace(/^#\/?/, '').split('/'), num = /^[1-9]\d{3}$/.test(arg || '') ? Number(arg) : null;
    if (location.hash === '#contenido') return;
    if (!ruta) inicio();
    else if (ruta === 'practica' && tema(arg)) return location.replace(`#/practica/${nuevoCodigo(arg)}`);
    else if (ruta === 'practica') practica(arg || '');
    else if (ruta === 'simulacro' && (!arg || num)) simulacro(num);
    else if (ruta === 'resultado' && num) resultado(num);
    else if (ruta === 'errores') errores();
    else if (ruta === 'fuentes') fuentes();
    else noExiste();
    const activa = { '': '#/', practica: '#/', simulacro: '#/simulacro', resultado: '#/simulacro', errores: '#/errores' }[ruta];
    for (const a of document.querySelectorAll('.cabecera nav a')) {
      if (a.getAttribute('href') === activa) a.setAttribute('aria-current', 'page'); else a.removeAttribute('aria-current');
    }
    const h = main.querySelector('h1');
    document.title = ruta && h ? `${h.textContent} | Ingetino` : 'Ingetino: practica Mecánica de Suelos I';
    if (!primera) { window.scrollTo(0, 0); main.focus({ preventScroll: true }); }
    primera = false;
  };
  if (IL.config.formulario) document.querySelector('.pie').insertAdjacentHTML('beforeend', `<p><a href="${esc(IL.config.formulario)}" target="_blank" rel="noopener">Dar mi opinión o avisar de un error</a></p>`);
  window.addEventListener('hashchange', ir);
  ir();
})();
