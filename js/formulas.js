// Fórmulas del curso. Cada una tiene un caso calculado a mano en pruebas/formulas.test.js
(() => {
  const GW = 9.81; // peso unitario del agua, kN/m3
  IL.formulas = {
    GW,
    // Masas en g, volumen en cm3, densidad del agua 1 g/cm3
    fasesDeMuestra: ({ M, Ms, V, Gs }) => {
      const Mw = M - Ms, Vs = Ms / Gs, Vv = V - Vs;
      return { w: (100 * Mw) / Ms, rd: Ms / V, e: Vv / Vs, S: (100 * Mw) / Vv, Mw, Vs, Vv };
    },
    gammaSeco: (g, w) => g / (1 + w / 100),
    vaciosDesdeGammaSeco: (Gs, gd) => (Gs * GW) / gd - 1,
    gammaSat: (Gs, e) => ((Gs + e) * GW) / (1 + e),
    coeficientes: (D10, D30, D60) => ({ Cu: D60 / D10, Cc: D30 ** 2 / (D10 * D60) }),
    // Diámetro para el porcentaje P entre (Da, Pa) y (Db, Pb), con el diámetro en escala logarítmica
    interpolarD: (Da, Pa, Db, Pb, P) => 10 ** (Math.log10(Db) + ((P - Pb) / (Pa - Pb)) * (Math.log10(Da) - Math.log10(Db))),
    // capas: [{h en m, g en kN/m3}], nf: profundidad del nivel freático. Resultado en la base, en kPa
    esfuerzos: (capas, nf) => {
      const total = capas.reduce((s, c) => s + c.h * c.g, 0);
      const z = capas.reduce((s, c) => s + c.h, 0);
      const u = GW * Math.max(0, z - nf);
      return { total, u, efectivo: total - u, z };
    },
  };
})();
