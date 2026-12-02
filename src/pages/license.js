import '../styles/base.css';
import '../styles/landing.css';
import '../styles/license.css';
import { mountNav, JPL_LOGO } from '../lib/nav.js';
import { $, $$ } from '../lib/ui.js';
import { DEMO, BRAND, PRICING } from '../lib/demo.js';
import { localizeLicense } from '../lib/license-id.js';

const WA = '6289634547665';
$('#flogo').innerHTML = JPL_LOGO;
$('#yr').textContent = new Date().getFullYear();
// Pesan WhatsApp sudah berbahasa Inggris; dipasang langsung tanpa diterjemahkan.
$$('.js-wa').forEach(a => { a.href = `https://wa.me/${WA}?text=${encodeURIComponent(a.dataset.msg)}`; });
// Demo selalu dibuka di situs demo (tanpa harga langganan Indonesia).
$$('.js-demo').forEach(a => { a.href = DEMO ? '/studio' : 'https://jpl-demo.vercel.app/studio'; });
mountNav('license');

// Pasar Indonesia (diatur admin di branding demo): halaman berbahasa Indonesia, harga Rupiah, bayar transfer + WhatsApp, bukan Gumroad.
if (DEMO && BRAND.market === 'id') {
  localizeLicense();
  const mk = (tag, cls, html) => Object.assign(document.createElement(tag), { className: cls || '', innerHTML: html || '' });
  document.body.classList.add('lic-id');
  $('.plans').replaceChildren(...PRICING.id.plans.map((p, i) => {
    const el = mk('div', 'plan' + (i ? ' pro lic-pro' : ''), `<h3>${p.name}</h3><div class="price">${p.price} <small>${p.note}</small></div><ul>${p.items.map(x => `<li>${x}</li>`).join('')}</ul>`);
    const a = mk('a', 'btn lg' + (i ? ' primary' : ''), 'Pesan lewat WhatsApp');
    a.href = `https://wa.me/${WA}?text=${encodeURIComponent('Halo, saya tertarik paket ' + p.name + ' (' + p.price + ') untuk JPL source code.')}`;
    a.target = '_blank'; a.rel = 'noopener'; el.append(a); return el;
  }));
  $('.lic-note').textContent = `Harga dalam Rupiah. ${PRICING.id.addon} Pembayaran lewat transfer bank, konfirmasi lewat WhatsApp. Hosting memakai akun Supabase dan Vercel Anda sendiri, jadi data dan biayanya Anda yang kontrol.`;
}
