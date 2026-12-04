/* Rangkaian validasi mesin topologi (peramban dan node). run(TP) → [{sub, name, ok, n, detail}].
   Hasil topologi kombinatorik adalah perhitungan eksak; kuadratur dan ODE adalah bukti numerik untuk teorema yang disebut. */
(function (root) {
'use strict';
function run(TP) {
  const out = [], has = { geo: !!TP.gaussBonnet, inv: !!TP.compare };
  const need = { '4.3': 'geo', '4.6': 'geo', '4.7': 'geo', '4.8': 'geo', '4.9': 'inv' };
  const check = (sub, name, fn, req) => { req = req || need[sub]; if (req && !has[req]) return; let n = 0, detail = ''; try { const r = fn(() => n++); if (r) detail = r; } catch (e) { detail = 'galat: ' + e.message; } out.push({ sub: sub, name: name, ok: !detail, n: n, detail: detail }); };
  const close = (a, b, t) => Math.abs(a - b) <= t * Math.max(1, Math.abs(a), Math.abs(b));
  const ids = Object.keys(TP.CAT).filter(id => TP.CAT[id].K);

  check('4.1', 'Aksioma topologi, interior/closure/batas, pemisahan, kontinuitas pada ruang hingga', tick => {
    const F = TP.FINITE, top = id => TP.generate(F[id].n, F[id].fam);
    tick(); if (!TP.topoCheck(3, F.diskret.fam.concat([0, 7])).ok) return 'diskret';
    tick(); const b = TP.topoCheck(3, [0, 1, 2, 7]); if (b.ok || !b.missing.some(m => m.kind === 'gabungan' && m.r === 3)) return 'gabungan {0}∪{1} hilang harus terdeteksi';
    tick(); const S = top('sierpinski'); if (TP.interior(S, 2) !== 0 || TP.closure(S, 1, 2) !== 3 || TP.boundaryT(S, 1, 2) !== 2) return 'Sierpiński int/cl/bd';
    tick(); const sp = TP.separation(S, 2); if (!sp.T0 || sp.T1) return 'Sierpiński T0 bukan T1';
    tick(); if (!TP.separation(top('diskret'), 3).T2 || TP.separation(top('trivial'), 3).T0) return 'diskret T2, trivial bukan T0';
    tick(); if (!TP.connectedT(S, 2) || TP.connectedT(top('diskret'), 3)) return 'keterhubungan';
    tick(); const L = top('lingkaran'); if (!TP.connectedT(L, 4) || TP.components(L, 4).length !== 1) return 'lingkaran semu terhubung';
    tick(); if (!TP.continuous([0, 1], S, 2, S).ok || TP.continuous([1, 0], S, 2, S).ok) return 'kontinuitas peta Sierpiński';
    for (const id in F) { if (id === 'bukan') continue; tick(); if (!TP.topoCheck(F[id].n, top(id)).ok) return 'generate ' + id; }
  });
  return out;
}
const api = { run: run };
if (typeof module === 'object' && module.exports) module.exports = api; else root.TPSelfTest = api;
})(typeof globalThis !== 'undefined' ? globalThis : this);
