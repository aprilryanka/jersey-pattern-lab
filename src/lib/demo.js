// Mode demo untuk calon pembeli lisensi source code (pasar luar negeri).
// Aktif di domain demo (jpl-demo.*, demo.*, *-live-demo.*) atau saat dibuka dengan ?demo=1 (untuk uji).
// Di mode demo: bahasa Inggris saja, semua fitur Pro terbuka, file ekspor diberi watermark,
// dan semua jalur langganan/login/WhatsApp diganti ajakan membeli lisensi.
// Branding demo (nama, logo, warna, pasar ID/global, nomor admin) diatur di halaman /settings (dengan passkey).
// Satu record per klien di settings.demo_brand:<slug>; demo klien dibuka di /<slug> (mis. /ozverlig).
// Record settings.demo_brand tanpa slug dipakai sebagai tampilan demo umum. Tahap terakhir export selalu mengarah ke harga lisensi.

import { sb } from './supabase.js';

const KEY = 'jpl-demo', SLUG_KEY = 'jpl-demo-slug';
const RESERVED = new Set(['studio', 'license', 'login', 'billing', 'admin', 'akun', 'settings', 'tamu', 'demo-admin', 'index']);
/** Slug klien dari URL: /ozverlig membuka demo klien "ozverlig". Halaman bawaan tidak dihitung. */
function pathSlug() {
  const m = /^\/([a-z0-9-]{2,40})\/?$/i.exec(location.pathname);
  return m && !RESERVED.has(m[1].toLowerCase()) ? m[1].toLowerCase() : '';
}
function detect() {
  try {
    const q = new URLSearchParams(location.search).get('demo');
    if (q === '0') { sessionStorage.removeItem(KEY); sessionStorage.removeItem(SLUG_KEY); return false; }
    const slug = pathSlug();
    if (slug) { sessionStorage.setItem(KEY, '1'); sessionStorage.setItem(SLUG_KEY, slug); return true; }
    if (/^(jpl-demo|demo)[.-]|-live-demo\./i.test(location.hostname)) return true;
    if (q === '1') { sessionStorage.setItem(KEY, '1'); return true; }
    return sessionStorage.getItem(KEY) === '1';
  } catch { return false; }
}

export const DEMO = detect();
export const GUMROAD_BASIC = 'https://aprilryan.gumroad.com/l/wahhpe';
export const GUMROAD_PRO = 'https://aprilryan.gumroad.com/l/jpl-pro';

if (DEMO && typeof document !== 'undefined') document.documentElement.classList.add('demo');

// Harga lisensi source code. Pasar 'id' dalam Rupiah (transfer + WhatsApp), pasar 'my' (Malaysia) dalam RM dengan halaman berbahasa Inggris (WhatsApp; kurs acuan Rp4.340 per RM, 1 Rp1 jt = RM230),
// pasar 'global' dalam USD (Gumroad).
export const PRICING = {
  id: {
    addon: 'Tambahan opsional: request model 3D baru Rp500.000 per model.',
    plans: [
      { name: 'Source Code', price: 'Rp3.000.000', note: 'Sekali bayar', items: [
        'Source code lengkap aplikasi web', 'Tutorial pemasangan tertulis, Anda pasang sendiri', 'Rebrand bebas: logo, warna, domain',
        'Hanya untuk dipakai tim Anda sendiri', 'Tidak boleh dijual atau dibagikan ulang', 'Tidak boleh dijadikan layanan berlangganan'] },
      { name: 'Source Code + Pemasangan', price: 'Rp4.000.000', note: 'Rp3 jt + Rp1 jt', items: [
        'Semua isi paket Source Code', 'Pemasangan dan maintenance Rp1.000.000 (sekali bayar, opsional): kami bantu pasang Supabase, Vercel, dan domain', 'Bantuan teknis setelah pemasangan',
        'Aturan pemakaian sama: untuk tim sendiri, tanpa jual ulang, tanpa berlangganan'] },
    ],
  },
  my: {
    addon: 'Optional extra: a new 3D jersey model made for you, RM230 per model.',
    plans: [
      { name: 'Source Code', price: 'RM2,300', note: 'One-time', items: [
        'Full source code of the web app', 'Written setup guide, you install it yourself', 'Rebrand freely: logo, colors, domain',
        'For your own team or company only', 'No reselling or sharing of the source code', 'No subscription or membership service for third parties'] },
      { name: 'Source Code + Installation', price: 'RM2,530', note: 'RM2,300 + RM230', items: [
        'Everything in the Source Code package', 'Installation and maintenance RM230 (one-time, optional): we help set up Supabase, Vercel and your domain', 'Technical help after installation',
        'Same usage rules: your own team only, no reselling, no subscription service'] },
    ],
  },
  global: {
    plans: [
      { name: 'Basic', price: '$1,190', note: 'one-time' },
      { name: 'Pro', price: '$1,990', note: 'one-time' },
    ],
  },
};

// Branding demo. Default: JPL asli. Gagal baca / lambat > 2,5 dtk = pakai default, demo tidak boleh macet.
// slug = klien yang record-nya ditemukan (demo klien: default Acid, logo apparel, sponsor, tombol cetak ke nomor admin klien).
export const BRAND = { slug: '', name: '', logo: '', color: '', market: 'global', showName: true, wa: '', price: 0, install: 0 };
if (DEMO) {
  const get = async key => { const r = await Promise.race([sb.from('settings').select('value').eq('key', key).maybeSingle(), new Promise(res => setTimeout(res, 2500))]); return r && r.data && r.data.value; };
  try {
    let slug = ''; try { slug = pathSlug() || sessionStorage.getItem(SLUG_KEY) || ''; } catch { /* abaikan */ }
    let v = slug ? await get('demo_brand:' + slug) : null;
    if (v && typeof v === 'object') BRAND.slug = slug; else v = await get('demo_brand');
    if (v && typeof v === 'object') {
      BRAND.name = String(v.name || '').slice(0, 60); BRAND.color = /^#[0-9a-f]{6}$/i.test(v.color) ? v.color : '';
      BRAND.logo = /^data:image\//.test(v.logo || '') ? v.logo : ''; BRAND.market = v.market === 'id' || v.market === 'my' ? v.market : 'global';
      BRAND.showName = v.showName !== false; BRAND.wa = String(v.wa || '').replace(/\D/g, '').slice(0, 15);
      // Harga khusus per klien (opsional, dalam mata uang pasarnya): source code dan biaya pemasangan.
      const num = x => { const n = Math.round(Number(x)); return Number.isFinite(n) && n > 0 ? n : 0; };
      BRAND.price = num(v.price); BRAND.install = num(v.install);
    }
  } catch { /* pakai default */ }
}
/** Paket lisensi untuk pasar 'id' / 'my', memakai harga khusus klien bila admin mengisinya. */
export function plansFor(market) {
  const base = PRICING[market];
  if (!base || !(BRAND.price || BRAND.install) || market === 'global') return base;
  const id = market === 'id';
  const def = id ? { price: 3000000, install: 1000000 } : { price: 2300, install: 230 };
  const price = BRAND.price || def.price, install = BRAND.install || def.install;
  const money = n => (id ? 'Rp' + n.toLocaleString('id-ID') : 'RM' + n.toLocaleString('en-US'));
  const short = n => (id && n >= 1e6 && n % 1e5 === 0 ? 'Rp' + (n / 1e6).toLocaleString('id-ID') + ' jt' : money(n));
  const swapInstall = t => t.replace(money(def.install), money(install));
  const [src, inst] = base.plans;
  return { ...base, plans: [
    { ...src, price: money(price) },
    { ...inst, price: money(price + install), note: short(price) + ' + ' + short(install), items: inst.items.map(swapInstall) },
  ] };
}
export const BRAND_NAME = BRAND.name || 'Jersey Pattern Lab';
/** Teks sesuai pasar demo: dt(inggris, indonesia). */
export const dt = (en, id) => (BRAND.market === 'id' ? id : en);

const mix = (a, b, t) => a.map((v, i) => Math.round(v + (b[i] - v) * t));
const rgb = h => [1, 3, 5].map(i => parseInt(h.slice(i, i + 2), 16));
const hex = c => '#' + c.map(v => v.toString(16).padStart(2, '0')).join('');
const lum = c => (.299 * c[0] + .587 * c[1] + .114 * c[2]) / 255;
/** Turunkan token aksen terang dan gelap dari satu warna brand. */
function brandCss(h) {
  const c = rgb(h), W = [255, 255, 255], K = [0, 0, 0];
  const lt = `--accent:${h};--accent-2:${hex(mix(c, K, .25))};--accent-ink:${lum(c) > .6 ? '#111111' : '#ffffff'};--accent-soft:${hex(mix(c, W, .86))};`;
  const d = lum(c) < .45 ? mix(c, W, .4) : c;
  const dk = `--accent:${hex(d)};--accent-2:${hex(mix(d, W, .3))};--accent-ink:${lum(d) > .55 ? '#0b0f0f' : '#ffffff'};--accent-soft:${hex(mix(d, [20, 29, 28], .82))};`;
  return `:root:root{${lt}}@media (prefers-color-scheme:dark){:root:root:not([data-theme="light"]){${dk}}}:root:root[data-theme="dark"]{${dk}}`;
}
if (DEMO && typeof document !== 'undefined') {
  if (BRAND.color) document.head.append(Object.assign(document.createElement('style'), { textContent: brandCss(BRAND.color) }));
  if (BRAND.logo) { const ic = document.querySelector('link[rel~="icon"]'); if (ic) { ic.href = BRAND.logo; ic.removeAttribute('type'); } }
  if (BRAND.name && !/^\/license/.test(location.pathname)) {
    const re = /Jersey Pattern Lab/g, swap = () => {
      document.title = document.title.replace(re, BRAND.name);
      const w = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT);
      for (let n = w.nextNode(); n; n = w.nextNode()) if (re.test(n.nodeValue)) n.nodeValue = n.nodeValue.replace(re, BRAND.name);
    };
    document.readyState === 'loading' ? document.addEventListener('DOMContentLoaded', swap) : swap();
  }
}

