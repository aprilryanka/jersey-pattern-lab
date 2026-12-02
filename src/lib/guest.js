// Akses tamu: calon klien vendor masuk dengan ID + password sementara (dibuat admin), boleh mendesain penuh
// tapi tidak bisa mengunduh; hasilnya dikirim ke tim lewat "Kirim ke tim" dan diberi kode desain (JPL-XXXXXX).
import { sb } from './supabase.js';
import { DEMO } from './demo.js';

const KEY = 'jpl-guest';
function read() {
  try {
    const g = JSON.parse(localStorage.getItem(KEY) || 'null');
    return g && g.token && new Date(g.exp) > new Date() ? g : null;
  } catch { return null; }
}
/** Sesi tamu aktif ({token, label, exp}) atau null. */
// Di demo klien: ?tamu=1 mengaktifkan mode tamu contoh (tanpa akun asli), ?tamu=0 mematikannya.
const DEMO_KEY = 'jpl-demo-guest';
function demoGuest() {
  if (!DEMO) return false;
  try {
    const q = new URLSearchParams(location.search).get('tamu');
    if (q === '1') sessionStorage.setItem(DEMO_KEY, '1');
    if (q === '0') sessionStorage.removeItem(DEMO_KEY);
    return sessionStorage.getItem(DEMO_KEY) === '1';
  } catch { return false; }
}
export const GUEST = demoGuest() ? { token: 'demo', label: 'Klien contoh', exp: '2999-01-01', demo: true } : read();
if (GUEST && typeof document !== 'undefined') document.documentElement.classList.add('guest');

export async function guestLogin(user, pass) {
  const { data, error } = await sb.rpc('guest_login', { p_user: user, p_pass: pass });
  if (error) throw new Error(error.message);
  localStorage.setItem(KEY, JSON.stringify({ token: data.token, label: data.label, exp: data.expires_at }));
}
export function guestLogout(to = '/tamu') { try { localStorage.removeItem(KEY); } catch { /* abaikan */ } location.href = to; }
/** Token masih berlaku di server (belum kedaluwarsa atau dicabut)? */
export async function guestValid() {
  if (!GUEST) return false;
  if (GUEST.demo) return true;
  const { data } = await sb.rpc('guest_check', { p_token: GUEST.token });
  return !!data;
}

// Penyimpanan kiriman contoh di demo (hanya di tab ini, tidak menyentuh database).
const SUBS_KEY = 'jpl-demo-subs';
export function demoSubs() { try { return JSON.parse(sessionStorage.getItem(SUBS_KEY) || '[]'); } catch { return []; } }
export function demoSubmit({ note, seed, thumb, config }) {
  const code = 'JPL-' + Array.from(crypto.getRandomValues(new Uint8Array(3)), b => b.toString(16).padStart(2, '0')).join('').toUpperCase();
  const rec = { code, note, seed, thumb, created: new Date().toISOString(), config };
  const keep = demoSubs();
  for (const r of [rec, { ...rec, config: null }]) { // config terlalu besar untuk sessionStorage: simpan tanpa config
    try { sessionStorage.setItem(SUBS_KEY, JSON.stringify([r, ...keep].slice(0, 10))); break; } catch { /* coba tanpa config */ }
  }
  return code;
}
