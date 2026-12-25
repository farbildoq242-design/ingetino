// Avance guardado solo en este navegador. No se envía a ningún servidor.
(() => {
  const CLAVE = 'ingenialab.suelos1.v1';
  const vacio = () => ({ intentos: [], simulacros: [], enCurso: null });
  let datos = vacio();
  let guardaBien = true;
  try { datos = { ...vacio(), ...JSON.parse(localStorage.getItem(CLAVE) || '{}') }; } catch { guardaBien = false; }
  const guardar = () => {
    try { localStorage.setItem(CLAVE, JSON.stringify(datos)); } catch { guardaBien = false; }
  };
  IL.avance = {
    get datos() { return datos; },
    get guardaBien() { return guardaBien; },
    guardar,
    borrar() { datos = vacio(); guardar(); },
    registrar(problema, evaluacion) {
      const c = {};
      for (const [id, r] of Object.entries(evaluacion.campos)) if (r.estado !== 'vacio') c[id] = r.estado === 'correcto' ? 'ok' : r.error;
      if (!Object.keys(c).length) return;
      datos.intentos.push({ p: problema.codigo, c });
      datos.intentos = datos.intentos.slice(-500);
      guardar();
    },
    porTema() {
      const r = {};
      for (const t of IL.curso.temas) r[t.id] = { ok: 0, total: 0 };
      for (const i of datos.intentos) {
        const t = r[IL.curso.plantillas[i.p.slice(0, 2)]?.tema];
        if (t) for (const e of Object.values(i.c)) { t.total++; if (e === 'ok') t.ok++; }
      }
      return r;
    },
    // Un error queda pendiente hasta que la misma respuesta salga bien en otro problema del mismo tipo.
    pendientes() {
      const m = new Map();
      for (const i of datos.intentos) for (const [campo, e] of Object.entries(i.c)) {
        const clave = i.p.slice(0, 2) + campo;
        if (e === 'ok') { m.delete(clave); continue; }
        if (e === 'arrastre' || e === 'invalido') continue;
        const veces = (m.get(clave)?.veces || 0) + 1;
        m.set(clave, { codigo: i.p, campo, error: e, veces });
      }
      return [...m.values()].reverse().sort((a, b) => b.veces - a.veces);
    },
  };
})();
