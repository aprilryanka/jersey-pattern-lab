// Layer kedua di atas pattern: side panel, panel lengan, cuff, dan lis cubit. Murni grafis,
// template/pola jahit tidak berubah. Bentuk ditulis dalam koordinat garmen (u, v) sehingga
// pas di semua model: u = 0 tengah → 1 jahitan sisi, v = 0 bahu → 1 ketiak → 2 hem.
import { drawBasic } from './basic.js';

export const PANEL_DEFAULT = () => ({
  on: true,
  side: { id: 'none', a: '#101418', b: '#ffffff', fill: 'solid', size: 1 },
  sleeve: { id: 'none', a: '#101418', b: '#ffffff', fill: 'solid' },
  cuff: { id: 'none', a: '#101418', b: '#ffffff', fill: 'solid', w: 28 },
  trim: { color: '#ffffff', color2: '#101418', w: 4, dbl: false, at: { side: false, sleeve: false, cuff: false, arm: false, hem: false } },
});
/** Gabungkan data tersimpan (project lama tidak punya layer panel) dengan nilai bawaan. */
export function panelState(o = {}) {
  const d = PANEL_DEFAULT(), t = o.trim || {};
  return { on: o.on !== false, side: { ...d.side, ...o.side }, sleeve: { ...d.sleeve, ...o.sleeve }, cuff: { ...d.cuff, ...o.cuff }, trim: { ...d.trim, ...t, at: { ...d.trim.at, ...t.at } } };
}

const OUT = 1.5; // u di luar jahitan sisi (bleed)
/** Area dari kurva sampai ke luar jahitan sisi. */
const reg = (c, pts) => ({ c, pts, tail: [[OUT, pts.at(-1)[1]], [OUT, pts[0][1]]] });
/** Area di antara dua kurva. */
const band = (c, p, q) => ({ c, pts: p, back: q });

// Bentuk side panel (setengah badan, dicerminkan). fills digambar berurutan, lines = jalur lis.
const ARM = [[1.03, 0], [.9, .4]]; // masuk dari kerung lengan
const sabit = [...ARM, [.75, .8], [.7, 1.1], [.78, 1.4], [1.03, 1.72]];
const lurus = [[1.03, .2], [.82, .5], [.76, .72], [.76, 1.2], [.76, 2.15]];
const bingkai = [...ARM, [.84, .7], [.83, 1.2], [.83, 1.7], [.77, 1.9], [.62, 2.03], [.45, 2.15]];
const sapu1 = [...ARM, [.75, .8], [.7, 1.2], [.75, 1.55], [.89, 1.85], [1.03, 2.03]];
const sapu2 = [...ARM, [.75, .8], [.7, 1.12], [.8, 1.34], [1.03, 1.6]];
const bilah1 = [[.32, -.15], [.54, .45], [.66, 1], [.72, 1.5], [.77, 2.15]], bilah2 = [[.36, -.15], [.7, .5], [.88, .95], [.93, 1.3], [.89, 1.65], [.87, 2.15]];
const blok1 = [...ARM, [.85, .85], [.8, 1.3], [.73, 1.7], [.68, 2.15]], blok2 = [[1.03, 1.28], [.9, 1.5], [.81, 1.8], [.77, 2.15]];
const dob0 = [[.32, -.15], [.57, .4], [.67, .9], [.65, 1.5], [.55, 2.15]], dob1 = [[.36, -.15], [.66, .43], [.79, .95], [.79, 1.5], [.74, 2.15]], dob2 = [[.4, -.15], [.75, .46], [.9, 1], [.9, 1.5], [.86, 2.15]];
const alir1 = [[.3, -.15], [.54, .35], [.66, .8], [.7, 1.25], [.65, 1.7], [.63, 2.15]], alir2 = [[OUT, -.15], [OUT, 1.18], [1.03, 1.2], [.87, 1.42], [.79, 1.75], [.77, 2.15]];
const aksen1 = [[.3, .32], [.5, .72], [.57, 1.15], [.53, 1.6]], aksen2 = [[.3, .32], [.44, .72], [.49, 1.15], [.53, 1.6]];
const kait1 = [[.5, -.15], [.66, .45], [.76, .95], [.93, 1.42]], kait2 = [[.62, -.15], [.84, .45], [.94, .95], [.93, 1.42]];
const segi1 = [[.86, 1.55], [.78, 1.85], [.68, 2.15]], segi2 = [[.86, 1.55], [.9, 1.85], [.93, 2.15]];
const sudut1 = [[1.03, 1.3], [.95, 1.6], [.82, 1.85], [.6, 2.15]], sudut2 = [...ARM, [.85, .85], [.9, 1.1], [1.03, 1.3]];
const bawah1 = [[1.03, 1.1], [.87, 1.4], [.8, 1.7], [.82, 2.15]], bawah2 = [[1.03, 1.1], [.96, 1.4], [.91, 1.7], [.96, 2.15]];
const lapis1 = [[.36, -.15], [.66, .5], [.8, .95], [.87, 1.3], [1.03, 1.6]], lapis2 = [[.28, -.15], [.55, .5], [.67, .95], [.75, 1.4], [1.03, 1.95]];
const pinggul = [[.34, -.15], [.6, .42], [.75, .82], [.8, 1.2], [.8, 1.5], [.87, 1.66], [1.03, 1.72]];
const runcing1 = [[1.03, .98], [.82, 1.4], [.82, 1.48], [.93, 2.15]], runcing2 = [[1.03, 1.1], [.87, 1.41], [.87, 1.48], [1.03, 1.78]];
const siluet = [[.42, -.15], [.62, .4], [.73, .9], [.67, 1.4], [.55, 2.15]], cabang = [[.67, 1.4], [.82, 1.44], [1.03, 1.62]];
const lisA = [[.34, -.15], [.64, .45], [.75, .9], [.7, 1.35], [.6, 1.75], [.5, 2.15]], lisB = [[.705, 1.32], [.83, 1.6], [1.03, 1.76]];

export const SIDE = {
  none: { label: 'Tanpa', fills: [], lines: [] },
  lurus: { label: 'Lurus', fills: [reg('a', lurus)], lines: [lurus] },
  sabit: { label: 'Sabit', fills: [reg('a', sabit)], lines: [sabit] },
  sapuan: { label: 'Sapuan', fills: [reg('b', sapu1), reg('a', sapu2)], lines: [sapu1] },
  bilah: { label: 'Bilah', fills: [band('a', bilah1, bilah2)], lines: [bilah1, bilah2] },
  blok: { label: 'Dua blok', fills: [reg('b', blok1), reg('a', blok2)], lines: [blok1] },
  dobel: { label: 'Dobel kurva', fills: [band('b', dob0, dob1), band('a', dob1, dob2)], lines: [dob0, dob2] },
  alir: { label: 'Alir', fills: [band('a', alir1, alir2), band('b', aksen1, aksen2)], lines: [alir1] },
  kait: { label: 'Kait', fills: [band('a', kait1, kait2), band('a', segi1, segi2)], lines: [kait1, segi1] },
  sudut: { label: 'Sudut', fills: [reg('a', sudut1), reg('b', sudut2)], lines: [sudut1, sudut2] },
  bawah: { label: 'Sabit bawah', fills: [band('a', bawah1, bawah2)], lines: [bawah1] },
  lapis: { label: 'Lapis', fills: [reg('b', lapis2), reg('a', lapis1)], lines: [lapis2] },
  pinggul: { label: 'Pinggul', fills: [reg('a', pinggul)], lines: [pinggul] },
  runcing: { label: 'Runcing', sharp: true, fills: [reg('b', runcing1), reg('a', runcing2)], lines: [runcing1] },
  bingkai: { label: 'Bingkai', fills: [reg('a', bingkai)], lines: [bingkai] },
  siluet: { label: 'Siluet', fills: [reg('a', siluet), { c: 'b', pts: cabang, tail: [[OUT, 1.62], [OUT, 2.15], [.55, 2.15]] }], lines: [siluet, cabang] },
  lis: { label: 'Lis saja', fills: [], lines: [lisA, lisB], always: true },
};

// Panel lengan: u = 0 garis bahu → 1 jahitan bawah lengan, v = 0 puncak → 1 ketiak → 2 ujung lengan.
const inner = (c, u0, u1) => ({ c, pts: [[u0, -.2], [u0, 2.2]], back: [[u1, -.2], [u1, 2.2]] });
const ALL = c => ({ c, pts: [[0, -.2], [0, 2.2]], back: [[OUT, -.2], [OUT, 2.2]] });
const raglan = [[.3, -.15], [.46, .3], [.66, .68], [1.03, 1.02]];
const bwh = [[.5, -.2], [.6, .6], [.76, 1.3], [.9, 2.2]];
const om1 = [[.36, -.2], [.46, .7], [.5, 1.4], [.42, 2.2]], om2 = [[.5, -.2], [.68, .8], [.76, 1.4], [.74, 2.2]];
const cap = [[0, .72], [.5, .84], [1, 1.2], [OUT, 1.5]], low = [[0, 1.2], [.5, 1.26], [1, 1.42], [OUT, 1.6]];
export const SLEEVE = {
  none: { label: 'Tanpa', fills: [], lines: [] },
  penuh: { label: 'Penuh', fills: [ALL('a')], lines: [] },
  raglan: { label: 'Raglan', fills: [ALL('a')], lines: [], body: { fills: [reg('a', raglan)], lines: [raglan] } },
  bawah: { label: 'Bawah lengan', fills: [reg('a', bwh)], lines: [bwh] },
  ombak: { label: 'Ombak', fills: [band('a', om1, om2)], lines: [om1, om2] },
  tengah: { label: 'Garis bahu', fills: [inner('a', 0, .27)], lines: [[[.27, -.2], [.27, 2.2]]] },
  ganda: { label: 'Strip ganda', fills: [inner('a', .05, .15), inner('b', .22, .32)], lines: [] },
  lapis: { label: 'Lapis', fills: [inner('a', 0, .3), inner('b', .3, .52)], lines: [[[.52, -.2], [.52, 2.2]]] },
  bahu: { label: 'Blok bahu', fills: [{ c: 'a', pts: cap, tail: [[OUT, -.2], [0, -.2]] }], lines: [cap] },
  ujung: { label: 'Blok ujung', fills: [{ c: 'a', pts: low, tail: [[OUT, 2.2], [0, 2.2]] }], lines: [low] },
};

// Cuff: pita [warna, dari, sampai] sebagai bagian dari lebar cuff, diukur dari ujung lengan.
export const CUFF = {
  none: { label: 'Tanpa', bands: [] },
  polos: { label: 'Polos', bands: [['a', 0, 1]] },
  duawarna: { label: 'Dua warna', bands: [['a', 0, .6], ['b', .6, 1]] },
  tiga: { label: 'Tiga lapis', bands: [['a', 0, .36], ['b', .36, .64], ['a', .64, 1]] },
  garis: { label: 'Dua garis', bands: [['a', 0, .34], ['b', .66, 1]] },
  melayang: { label: 'Melayang', bands: [['a', .55, 1]] },
};

/* ---------------- kurva & gambar ---------------- */
/** Kurva halus (Catmull-Rom) melewati semua titik. */
function smooth(p, sharp) {
  if (sharp || p.length < 3) return p;
  const o = [], n = 10;
  for (let i = 0; i < p.length - 1; i++) {
    const a = p[Math.max(0, i - 1)], b = p[i], c = p[i + 1], d = p[Math.min(p.length - 1, i + 2)];
    for (let k = 0; k < n; k++) {
      const t = k / n, t2 = t * t, t3 = t2 * t;
      o.push([0, 1].map(j => .5 * (2 * b[j] + (c[j] - a[j]) * t + (2 * a[j] - 5 * b[j] + 4 * c[j] - d[j]) * t2 + (3 * b[j] - a[j] - 3 * c[j] + d[j]) * t3)));
    }
  }
  o.push(p.at(-1));
  return o;
}
const trace = (ctx, pts) => pts.forEach((q, i) => i ? ctx.lineTo(q[0], q[1]) : ctx.moveTo(q[0], q[1]));
function paint(ctx, st, c, P, box) {
  if (st.fill === 'solid' || c === 'b' || !box) { ctx.fillStyle = st[c]; ctx.fill(); return; }
  ctx.save(); ctx.clip(); ctx.translate(box.x, box.y + box.h); ctx.scale(1, -1); // ruang gambar y ke atas, motif y ke bawah
  drawBasic(ctx, { x0: -20, y0: -20, x1: box.w + 20, y1: box.h + 20 }, { style: st.fill, colors: [st.a, st.b, P.trim.color], seed: 7, scale: .8, gh: box.h });
  ctx.restore();
}
/** Gambar satu desain (fills + lis) lewat fungsi peta map(sisi, u, v) → [x, y]. */
function drawDesign(ctx, def, st, P, map, { box, trimOn, unit = 1, size = 1 }) {
  const w = u => u >= OUT ? u : 1 - (1 - u) * size;
  // kiri dan kanan dalam satu path: tidak ada garis sambungan di tengah lengan
  for (const f of def.fills) {
    ctx.beginPath();
    for (const s of [-1, 1]) {
      const pts = [...smooth(f.pts, def.sharp), ...(f.back ? [...smooth(f.back, def.sharp)].reverse() : f.tail)];
      trace(ctx, pts.map(([u, v]) => map(s, w(u), v))); ctx.closePath();
    }
    paint(ctx, st, f.c, P, box);
  }
  if (!trimOn && !def.always) return;
  for (const s of [-1, 1]) for (const l of def.lines) { ctx.beginPath(); trace(ctx, smooth(l, def.sharp).map(([u, v]) => map(s, w(u), v))); strokeTrim(ctx, P.trim, unit); }
}
function strokeTrim(ctx, t, unit = 1) {
  ctx.lineJoin = 'round'; ctx.lineCap = 'butt';
  ctx.strokeStyle = t.color; ctx.lineWidth = t.w * (t.dbl ? 2.6 : 1) * unit; ctx.stroke();
  if (t.dbl) { ctx.strokeStyle = t.color2; ctx.lineWidth = t.w * .9 * unit; ctx.stroke(); }
}

/* ---------------- geometri model ---------------- */
/** Perluas poligon 3 mm ke luar supaya tepi UV di 3D tidak menampakkan pattern di bawahnya. */
function grow(pts, d = 3) {
  const n = pts.length; let area = 0;
  for (let i = 0; i < n; i++) { const a = pts[i], b = pts[(i + 1) % n]; area += a[0] * b[1] - b[0] * a[1]; }
  const sg = area > 0 ? 1 : -1;
  return pts.map((p, i) => { const a = pts[(i - 1 + n) % n], b = pts[(i + 1) % n], dx = b[0] - a[0], dy = b[1] - a[1], l = Math.hypot(dx, dy) || 1; return [p[0] + sg * dy / l * d, p[1] - sg * dx / l * d]; });
}
/** Setengah lebar terluar pada ketinggian y. */
function halfWidth(ps, cx, y) {
  let m = 0;
  for (const p of ps) for (let i = 0, n = p.pts.length; i < n; i++) {
    const a = p.pts[i], b = p.pts[(i + 1) % n];
    if ((a[1] - y) * (b[1] - y) <= 0 && a[1] !== b[1]) m = Math.max(m, Math.abs(a[0] + (b[0] - a[0]) * (y - a[1]) / (b[1] - a[1]) - cx));
  }
  return m;
}
/** Badan depan/belakang (boleh terbelah, mis. ritsleting cycling) → titik acuan bahu, ketiak, hem. */
function bodyOf(ps) {
  const x0 = Math.min(...ps.map(p => p.bb.minX)), x1 = Math.max(...ps.map(p => p.bb.maxX));
  const top = Math.max(...ps.map(p => p.bb.maxY)), bot = Math.min(...ps.map(p => p.bb.minY)), h = top - bot, cx = (x0 + x1) / 2;
  const step = 4, at = d => halfWidth(ps, cx, top - d);
  // ketiak = tempat lebar berhenti bertambah setelah lekuk kerung lengan
  let lo = Infinity, arm = h * .33, wide = false;
  for (let d = h * .1; d < h * .6; d += step) {
    const w = at(d); lo = Math.min(lo, w);
    if (w > lo + 15) wide = true;
    if (wide && at(d + step * 2) - w < .8) { arm = d; break; }
  }
  return { ps, cx, top, bot, arm, hw: at(arm + step) || (x1 - x0) / 2, box: { x0, w: x1 - x0, h } };
}
function sleeveOf(p) {
  const l = p.pts.reduce((a, q) => q[0] < a[0] ? q : a), r = p.pts.reduce((a, q) => q[0] > a[0] ? q : a);
  return { ps: [p], cx: (p.bb.minX + p.bb.maxX) / 2, top: p.bb.maxY, bot: p.bb.minY, arm: p.bb.maxY - (l[1] + r[1]) / 2, hw: p.w / 2, box: { x0: p.bb.minX, w: p.w, h: p.h } };
}
function geom(L) {
  if (L._panelGeo) return L._panelGeo;
  const ps = L.panels, torso = r => ps.filter(p => p.role === r && p.h > 300);
  const bodies = ['front', 'back'].map(torso).filter(a => a.length).map(bodyOf);
  const sleeves = ps.filter(p => p.role === 'sleeve' && p.w > 250 && p.h > 120).map(sleeveOf);
  const used = new Set([...bodies, ...sleeves].flatMap(g => g.ps));
  for (const s of sleeves) // potongan manset terpisah tepat di bawah lengan
    s.cuff = ps.find(p => !used.has(p) && p.h < 120 && Math.abs((p.bb.minX + p.bb.maxX) / 2 - s.cx) < 60 && s.bot - p.bb.maxY >= 0 && s.bot - p.bb.maxY < 80);
  const sides = ps.filter(p => !used.has(p) && !p.rib && p.h > 300 && p.w < 200); // potongan samping asli (cycling)
  const extra = ps.filter(p => p.role === 'sleeve' && !used.has(p) && !sides.includes(p) && !sleeves.some(s => s.cuff === p)); // potongan kecil bagian lengan (cycling)
  for (const p of ps) p._grow = grow(p.pts);
  return L._panelGeo = { bodies, sleeves, sides, extra };
}
const mapOf = g => (s, u, v) => [g.cx + s * u * g.hw, v < 1 ? g.top - v * g.arm : g.top - g.arm - (v - 1) * (g.top - g.arm - g.bot)];

/** Tepi bawah panel sebagai fungsi x (mengikuti hem melengkung). */
function hemPath(p) {
  if (p._hem) return p._hem;
  const tol = Math.min(25, p.h * .2), low = p.pts.filter(q => q[1] < p.bb.minY + tol), a = Math.min(...low.map(q => q[0])), b = Math.max(...low.map(q => q[0]));
  const yAt = x => { let m = Infinity; for (let i = 0, n = p.pts.length; i < n; i++) { const q = p.pts[i], r = p.pts[(i + 1) % n]; if ((q[0] - x) * (r[0] - x) <= 0) m = Math.min(m, q[0] === r[0] ? Math.min(q[1], r[1]) : q[1] + (r[1] - q[1]) * (x - q[0]) / (r[0] - q[0])); } return m; };
  const o = [];
  for (let i = 0; i <= 40; i++) { const x = p.bb.minX - 10 + (p.w + 20) * i / 40; o.push([x, yAt(Math.min(b - .5, Math.max(a + .5, x)))]); }
  return p._hem = o;
}
const hemBand = (ctx, p, d0, d1) => { const e = hemPath(p); ctx.beginPath(); trace(ctx, [...e.map(q => [q[0], q[1] + d0]), ...[...e].reverse().map(q => [q[0], q[1] + d1])]); ctx.closePath(); };

const active = P => P && P.on && (P.side.id !== 'none' || P.sleeve.id !== 'none' || P.cuff.id !== 'none' || P.trim.at.arm || P.trim.at.hem);

/** Gambar seluruh layer panel ke atlas. Dipanggil setelah pattern, sebelum teks/logo. */
export function drawPanelLayer(ctx, L, P, sc) {
  if (!active(P)) return;
  const G = geom(L), at = P.trim.at;
  // ruang gambar = mm DXF (y ke atas); semua titik absolut
  const within = (p, fn) => { ctx.save(); ctx.setTransform(sc, 0, 0, -sc, -L.uMin * sc, L.vTop * sc); ctx.beginPath(); trace(ctx, p._grow); ctx.closePath(); ctx.clip(); fn(); ctx.restore(); };
  const whole = p => { ctx.beginPath(); trace(ctx, p._grow); paint(ctx, P.sleeve, 'a', P, { x: p.bb.minX, y: p.bb.minY, w: p.w, h: p.h }); };
  const full = P.sleeve.id === 'penuh' || P.sleeve.id === 'raglan';
  const boxOf = g => ({ x: g.box.x0, y: g.bot, w: g.box.w, h: g.box.h });
  for (const g of G.bodies) for (const p of g.ps) within(p, () => {
    drawBodyPanels(ctx, P, mapOf(g), boxOf(g));
    if (at.hem) { hemBand(ctx, p, -10, (p.fold || 0) + P.trim.w * 1.6); ctx.fillStyle = P.trim.color; ctx.fill(); }
  });
  if (P.side.id !== 'none' && SIDE[P.side.id].fills.length) for (const p of G.sides) within(p, () => { ctx.beginPath(); trace(ctx, p._grow); paint(ctx, P.side, 'a', P, { x: p.bb.minX, y: p.bb.minY, w: p.w, h: p.h }); });
  if (full) for (const p of G.extra) within(p, () => whole(p));
  for (const g of G.sleeves) {
    const p = g.ps[0], ch = g.cuff ? g.cuff.h : 0;
    within(p, () => {
      drawDesign(ctx, SLEEVE[P.sleeve.id], P.sleeve, P, mapOf(g), { box: boxOf(g), trimOn: at.sleeve });
      drawCuff(ctx, p, P, (p.fold || 0) - ch); // diukur dari garis lipat kelim
      if (at.arm) { // lis di jahitan lengan: tepi panel di atas garis ketiak
        ctx.beginPath(); ctx.rect(p.bb.minX - 9, g.top - g.arm, p.w + 18, g.arm + 9); ctx.clip();
        ctx.beginPath(); trace(ctx, p.pts); ctx.closePath(); strokeTrim(ctx, { ...P.trim, w: P.trim.w * 2 });
      }
    });
    if (g.cuff) within(g.cuff, () => {
      if (full) whole(g.cuff);
      drawCuff(ctx, g.cuff, P, 0);
    });
  }
}
function drawCuff(ctx, p, P, off) {
  const st = P.cuff, bands = CUFF[st.id].bands;
  for (const [c, a, b] of bands) { hemBand(ctx, p, a ? off + a * st.w : -10, off + b * st.w); paint(ctx, st, c, P, { x: p.bb.minX, y: p.bb.minY, w: p.w, h: p.h }); }
  if (bands.length && P.trim.at.cuff) { ctx.beginPath(); trace(ctx, hemPath(p).map(q => [q[0], q[1] + off + st.w])); strokeTrim(ctx, P.trim); }
}
function drawBodyPanels(ctx, P, map, box, unit = 1) {
  drawDesign(ctx, SIDE[P.side.id], P.side, P, map, { box, trimOn: P.trim.at.side, size: P.side.size, unit });
  const b = SLEEVE[P.sleeve.id].body;
  if (b) drawDesign(ctx, b, P.sleeve, P, map, { box, trimOn: P.trim.at.sleeve, unit });
}

/** Layer panel badan depan di kanvas pattern 60 × 80 cm (ruang mm, y ke bawah). guide: garis bantu pola depan. */
export function drawPanelCanvas(ctx, L, P, W, H, guide) {
  if (!L || !active(P)) return;
  const g = geom(L).bodies[0]; if (!g) return;
  ctx.save(); ctx.translate(W / 2 - g.cx, H / 2 + (g.top + g.bot) / 2); ctx.scale(1, -1);
  drawBodyPanels(ctx, P, mapOf(g), { x: g.cx - W / 2, y: (g.top + g.bot) / 2 - H / 2, w: W, h: H });
  if (guide) { ctx.setLineDash([9, 7]); ctx.lineWidth = 1.6; for (const [c, o] of [['#ffffff', 0], ['#000000', 8]]) { ctx.strokeStyle = c; ctx.lineDashOffset = o; for (const p of g.ps) { ctx.beginPath(); trace(ctx, p.pts); ctx.closePath(); ctx.stroke(); } } }
  ctx.restore();
}

/** Thumbnail: jersey datar mini dengan satu bagian saja (side / sleeve / cuff). */
export function drawPanelThumb(canvas, part, id, P) {
  const ctx = canvas.getContext('2d'), k = canvas.width / 100, lerp = (a, b, t) => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t];
  ctx.setTransform(k, 0, 0, k, 0, 0); ctx.clearRect(0, 0, 100, 100);
  const body = (s, u, v) => [50 + s * u * 25, v < 1 ? 14 + v * 25 : 39 + (v - 1) * 49];
  const sleeve = side => {
    const T = body(side, .84, .1), U = body(side, 1, 1), C0 = [50 + side * 45, 37], C1 = [50 + side * 34, 48];
    return { quad: [T, C0, C1, U], map: (s, u, v) => lerp(lerp(T, C0, v / 2), v < 1 ? lerp(T, U, v) : lerp(U, C1, v - 1), u) };
  };
  const shape = [[.3, 0], [.84, .1], [.82, .55], [1, 1], [1, 2]], out = [...shape.map(q => body(1, ...q)), ...[...shape].reverse().map(q => body(-1, ...q))];
  const Q = { ...P, [part]: { ...P[part], id, fill: 'solid' } };
  const clipTo = (pts, fn) => {
    ctx.save(); ctx.beginPath(); trace(ctx, pts); ctx.closePath(); ctx.fillStyle = '#b9c1c7'; ctx.fill(); ctx.clip(); fn(); ctx.restore();
    ctx.beginPath(); trace(ctx, pts); ctx.closePath(); ctx.strokeStyle = '#3b454c'; ctx.lineWidth = 1.4; ctx.lineJoin = 'round'; ctx.stroke();
  };
  for (const side of [-1, 1]) {
    const S = sleeve(side);
    clipTo(S.quad, () => {
      if (part === 'sleeve') drawDesign(ctx, SLEEVE[id], Q.sleeve, Q, S.map, {});
      if (part === 'cuff') for (const [c, a, b] of CUFF[id].bands) { const v0 = 2 - a * .7, v1 = 2 - b * .7; ctx.beginPath(); trace(ctx, [S.map(1, 0, v0), S.map(1, 1, v0), S.map(1, 1, v1), S.map(1, 0, v1)]); ctx.fillStyle = Q.cuff[c]; ctx.fill(); }
    });
  }
  clipTo(out, () => {
    if (part === 'side') drawDesign(ctx, SIDE[id], Q.side, Q, body, { unit: .5 });
    if (part === 'sleeve' && SLEEVE[id].body) drawDesign(ctx, SLEEVE[id].body, Q.sleeve, Q, body, {});
  });
}
