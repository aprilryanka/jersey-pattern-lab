// Template scene motion untuk pratinjau 3D dan export video.
// Tiap template adalah fungsi waktu: f(t 0..1) → keadaan kamera/efek. Viewer3D menerapkannya
// tiap frame, jadi pratinjau dan hasil rekaman selalu sama.
//
// Keadaan: yaw (rad, 0 = depan), pitch (rad), dist (kali jarak normal), tx/ty (geser target,
// pecahan tinggi model), wind (0..1 kekuatan angin), light (sudut lampu utama, rad) atau null.

const ease = t => t < .5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2; // easeInOutCubic
const back = t => { const c = 1.9; return 1 + (c + 1) * Math.pow(t - 1, 3) + c * Math.pow(t - 1, 2); }; // easeOutBack
const lerp = (a, b, t) => a + (b - a) * t;
const seg = (t, a, b) => Math.min(1, Math.max(0, (t - a) / (b - a)));
const TAU = Math.PI * 2;
const base = { yaw: 0, pitch: .08, dist: 1, tx: 0, ty: 0, wind: 0, light: null };

export const MOTIONS = [
  { id: 'rotate', label: 'Rotate 360°', dur: 8, f: t => ({ yaw: TAU * t }) },
  { id: 'wind', label: 'Wind', dur: 8, f: t => ({ yaw: .35 + .3 * Math.sin(TAU * t), wind: 1 }) },
  {
    id: 'pose', label: 'Pose', dur: 10, f: t => { // berhenti di tiap pose, pindah dengan halus
      const P = [0, .75, Math.PI, TAU - .75, TAU], n = P.length - 1, i = Math.min(n - 1, Math.floor(t * n)), u = t * n - i;
      return { yaw: lerp(P[i], P[i + 1], ease(seg(u, .45, 1))), pitch: .08 + .05 * Math.sin(TAU * t) };
    },
  },
  { id: 'zoomin', label: 'Zoom in', dur: 5, f: t => { const e = ease(t); return { dist: lerp(1.3, .5, e), ty: lerp(0, .14, e), yaw: lerp(.35, 0, e) }; } },
  { id: 'zoomout', label: 'Zoom out', dur: 5, f: t => { const e = ease(t); return { dist: lerp(.5, 1.3, e), ty: lerp(.14, 0, e), yaw: lerp(0, -.35, e) }; } },
  { id: 'pan', label: 'Panning', dur: 7, f: t => { const e = ease(t); return { dist: .55, ty: lerp(.32, -.3, e), tx: .06 * Math.sin(Math.PI * t), yaw: lerp(-.15, .15, e) }; } },
  { id: 'texture', label: 'Texture detail', dur: 8, f: t => ({ dist: .42, ty: .12, tx: lerp(-.08, .08, ease(t)), yaw: .12 * Math.sin(TAU * t), light: -.9 + 1.8 * ease(t) }) },
  { id: 'ease', label: 'Ease motion', dur: 6, f: t => { const u = t < .5 ? t * 2 : 2 - t * 2; return { yaw: lerp(-.8, .8, ease(u)), dist: lerp(1, .9, ease(u)) }; } },
  {
    id: 'kinetic', label: 'Kinetic motion', dur: 6, f: t => {
      if (t < .4) return { yaw: TAU * back(seg(t, 0, .4)), dist: lerp(1.25, 1, ease(seg(t, 0, .4))) };
      if (t < .7) { const u = seg(t, .4, .7); return { yaw: TAU, dist: 1 - .4 * Math.sin(Math.PI * back(u) * .5), ty: .12 * Math.sin(Math.PI * u) }; }
      const u = seg(t, .7, 1); return { yaw: TAU + .7 * Math.sin(Math.PI * u) * (1 - u), dist: lerp(.8, 1, back(u)) };
    },
  },
  { id: 'light', label: 'Lighting effect', dur: 8, f: t => ({ yaw: .3 + .15 * Math.sin(TAU * t), dist: .9, light: TAU * t }) },
  {
    id: 'showcase', label: 'Showcase (gabungan)', dur: 16, f: t => { // satu scene berisi beberapa shot
      const shots = [['zoomin', .25], ['texture', .2], ['rotate', .3], ['light', .25]];
      let a = 0;
      for (const [id, w] of shots) { if (t < a + w || id === 'light') return motionState(id, seg(t, a, a + w)); a += w; }
    },
  },
];

export const motionById = id => MOTIONS.find(m => m.id === id);

/** Keadaan lengkap untuk template `id` pada t (0..1). */
export function motionState(id, t) {
  const m = motionById(id) || MOTIONS[0];
  return { ...base, ...m.f(Math.min(1, Math.max(0, t))) };
}

/** Format video terbaik yang bisa direkam browser ini (MP4 bila didukung, selain itu WebM). */
export function videoType() {
  if (typeof MediaRecorder === 'undefined') return null;
  const list = ['video/mp4;codecs=avc1.640028', 'video/mp4;codecs=avc1', 'video/mp4', 'video/webm;codecs=vp9', 'video/webm;codecs=vp8', 'video/webm'];
  const mime = list.find(t => MediaRecorder.isTypeSupported(t));
  return mime ? { mime, ext: mime.startsWith('video/mp4') ? 'mp4' : 'webm' } : null;
}
