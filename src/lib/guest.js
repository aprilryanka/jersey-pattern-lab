// Akses tamu: calon klien vendor masuk dengan ID + password sementara (dibuat admin), boleh mendesain penuh
// tapi tidak bisa mengunduh; hasilnya dikirim ke tim lewat "Kirim ke tim" dan diberi kode desain (JPL-XXXXXX).
import { sb } from './supabase.js';

const KEY = 'jpl-guest';
function read() {
  try {
    const g = JSON.parse(localStorage.getItem(KEY) || 'null');
    return g && g.token && new Date(g.exp) > new Date() ? g : null;
  } catch { return null; }
}
/** Sesi tamu aktif ({token, label, exp}) atau null. */
export const GUEST = read();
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
  const { data } = await sb.rpc('guest_check', { p_token: GUEST.token });
  return !!data;
}
