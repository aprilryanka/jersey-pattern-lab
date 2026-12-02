import { langButton } from './i18n.js';
import { getMe, planOf, isAdmin, signOut } from './supabase.js';
import { E } from './ui.js';
import { themeButton } from './theme.js';
import { trackView } from './track.js';
import { DEMO, BRAND, BRAND_NAME, dt } from './demo.js';
import { GUEST, guestLogout } from './guest.js';

export const JPL_LOGO = '<svg viewBox="0 0 64 64" aria-hidden="true"><rect width="64" height="64" rx="16" fill="var(--accent)"/><path d="M20 14l-10 7 5 9 5-3v23h24V27l5 3 5-9-10-7h-6a6 6 0 0 1-12 0z" fill="var(--accent-ink)"/><path d="M26 30l6 8 6-8" fill="none" stroke="var(--accent)" stroke-width="3" stroke-linejoin="round"/></svg>';
export const LOGO_SVG = DEMO && BRAND.logo ? `<img class="brand-logo" src="${BRAND.logo}" alt="">` : JPL_LOGO;
const brandName = () => (DEMO ? BRAND_NAME : 'Jersey Pattern Lab');
const logoName = () => (DEMO && BRAND.logo && !BRAND.showName ? '' : `<b></b>`);
const setName = el => { const b = el.querySelector('b'); if (b) b.textContent = brandName(); return el; };

/**
 * Navbar pill mengambang di tengah atas.
 * @param {string} current  id halaman aktif: home | studio | billing | admin
 */
/** Markup loading screen, dipakai saat pindah ke Studio dan saat Studio memuat. */
export function bootLoader(text = 'Menyiapkan Studio…') {
  const el = document.createElement('div');
  el.className = 'boot'; el.setAttribute('role', 'status'); el.setAttribute('aria-live', 'polite');
  el.innerHTML = `<div class="boot-in"><div class="boot-logo">${LOGO_SVG}</div><h2></h2><div class="boot-bar"><i></i></div><div class="boot-stitch"></div><p></p></div>`;
  el.querySelector('h2').textContent = brandName(); el.querySelector('p').textContent = text;
  return el;
}

// Tampilkan loading screen seketika saat menuju Studio (halaman berat), agar tidak terasa diam.
document.addEventListener('click', e => {
  const a = e.target.closest && e.target.closest('a[href]');
  if (!a || e.defaultPrevented || e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey || a.target === '_blank') return;
  const u = new URL(a.href, location.href);
  if (u.origin !== location.origin || !/\/studio(\.html)?$/.test(u.pathname) || /\/studio(\.html)?$/.test(location.pathname)) return;
  const b = bootLoader('Membuka Studio…'); document.body.append(b);
  requestAnimationFrame(() => { b.querySelector('.boot-bar i').style.width = '35%'; });
});
addEventListener('pageshow', e => { if (e.persisted) document.querySelectorAll('body > .boot').forEach(b => b.remove()); });

export async function mountNav(current, { tag } = {}) {
  trackView();
  if (DEMO) return mountDemoNav(current, tag);
  if (GUEST) return mountGuestNav(tag);
  const me = await getMe().catch(() => null);
  const plan = planOf(me);
  const links = [
    ['home', '/', 'Beranda'],
    ['studio', '/studio', 'Studio'],
    ['pricing', '/#harga', 'Harga'],
    ['faq', '/#faq', 'FAQ'],
  ];
  if (me) links.push(['account', '/akun', 'Akun'], ['billing', '/billing', 'Langganan']);
  if (isAdmin(me)) links.push(['admin', '/admin', 'Admin']);

  const nav = E('nav', { 'aria-label': 'Navigasi utama' },
    links.map(([id, href, label]) => E('a', { href, text: label, 'aria-current': id === current ? 'page' : null })));

  const act = E('div', { className: 'act' }, langButton(), themeButton());
  if (me) {
    act.append(
      E('span', { className: 'chip', text: plan === 'pro' ? (isAdmin(me) ? 'ADMIN' : 'PRO') : 'GRATIS' }),
      E('a', { className: 'who', href: '/akun', text: me.user.email, title: 'Akun saya' }),
      E('button', { className: 'btn sm ghost', text: 'Keluar', on: { click: signOut } }),
    );
    if (current !== 'studio') act.append(E('a', { className: 'btn sm primary', href: '/studio', text: 'Buka Studio' }));
  } else {
    act.append(
      E('a', { className: 'btn sm ghost', href: '/login?next=' + encodeURIComponent(location.pathname), text: 'Masuk' }),
      E('a', { className: 'btn sm primary', href: '/studio', text: 'Mulai desain' }),
    );
  }
  const menu = E('button', { className: 'btn sm ghost menu-btn', text: 'Menu', 'aria-expanded': 'false' });
  const pill = E('div', { className: 'pill' },
    setName(E('a', { className: 'logo', href: '/', html: LOGO_SVG + logoName() + (tag ? `<span class="tag">${tag}</span>` : '') })),
    nav, act, menu);
  menu.onclick = () => { const o = pill.classList.toggle('open'); menu.setAttribute('aria-expanded', String(o)); };
  const wrap = E('div', { className: 'navwrap' }, pill);
  document.body.prepend(wrap);
  if (import.meta.env.VITE_PREVIEW) {
    document.body.append(E('div', { className: 'preview-note', role: 'note', text: 'Mode pratinjau: tampilan saja. Login, langganan, dan data database aktif setelah deploy.' }));
  }
  return me;
}

/** Navbar situs demo: tanpa login, langganan, dan pilihan bahasa. */
function mountDemoNav(current, tag) {
  const links = [['home', '/', dt('Home', 'Beranda')], ['studio', '/studio', dt('Live demo', 'Demo langsung')], ['admin', '/demo-admin', 'Admin'], ['license', '/license', dt('License', 'Lisensi')]];
  const nav = E('nav', { 'aria-label': 'Main navigation' },
    links.map(([id, href, label]) => E('a', { href, text: label, 'aria-current': id === current ? 'page' : null })));
  const act = E('div', { className: 'act' }, themeButton(),
    E('a', { className: 'btn sm primary', href: '/license#pricing', text: dt('Buy the source code', 'Beli source code') }));
  const menu = E('button', { className: 'btn sm ghost menu-btn', text: 'Menu', 'aria-expanded': 'false' });
  const pill = E('div', { className: 'pill' },
    setName(E('a', { className: 'logo', href: '/', html: LOGO_SVG + logoName() + (tag ? `<span class="tag">${tag}</span>` : '') })),
    nav, act, menu);
  menu.onclick = () => { const o = pill.classList.toggle('open'); menu.setAttribute('aria-expanded', String(o)); };
  document.body.prepend(E('div', { className: 'navwrap' }, pill));
  return null;
}

/** Navbar tamu vendor: tanpa menu akun, hanya nama klien dan tombol keluar. */
function mountGuestNav(tag) {
  const act = E('div', { className: 'act' }, themeButton(),
    E('span', { className: 'chip', text: 'TAMU' }), E('span', { className: 'who', text: GUEST.label || '' }),
    E('button', { className: 'btn sm ghost', text: 'Keluar', on: { click: () => guestLogout() } }));
  const pill = E('div', { className: 'pill' },
    setName(E('a', { className: 'logo', href: '/studio', html: LOGO_SVG + logoName() + (tag ? `<span class="tag">${tag}</span>` : '') })), act);
  document.body.prepend(E('div', { className: 'navwrap' }, pill));
  return null;
}
