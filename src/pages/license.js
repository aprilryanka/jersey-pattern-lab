import '../styles/base.css';
import '../styles/landing.css';
import '../styles/license.css';
import { mountNav, JPL_LOGO } from '../lib/nav.js';
import { $, $$ } from '../lib/ui.js';
import { DEMO, BRAND, PRICING, plansFor } from '../lib/demo.js';
import { localizeLicense } from '../lib/license-id.js';

const WA = '6289634547665';
$('#flogo').innerHTML = JPL_LOGO;
$('#yr').textContent = new Date().getFullYear();
// Pesan WhatsApp sudah berbahasa Inggris; dipasang langsung tanpa diterjemahkan.
$$('.js-wa').forEach(a => { a.href = `https://wa.me/${WA}?text=${encodeURIComponent(a.dataset.msg)}`; });
// Demo selalu dibuka di situs demo (tanpa harga langganan Indonesia).
$$('.js-demo').forEach(a => { a.href = DEMO ? '/studio' : 'https://jpl-demo.vercel.app/studio'; });
mountNav('license');

const mk = (tag, cls, html) => Object.assign(document.createElement(tag), { className: cls || '', innerHTML: html || '' });
const showPlans = (plans, btnText, msg) => $('.plans').replaceChildren(...plans.map((p, i) => {
  const el = mk('div', 'plan' + (i ? ' pro lic-pro' : ''), `<h3>${p.name}</h3><div class="price">${p.price} <small>${p.note}</small></div><ul>${p.items.map(x => `<li>${x}</li>`).join('')}</ul>`);
  const a = mk('a', 'btn lg' + (i ? ' primary' : ''), btnText);
  a.href = `https://wa.me/${WA}?text=${encodeURIComponent(msg(p))}`;
  a.target = '_blank'; a.rel = 'noopener'; el.append(a); return el;
}));

// Pasar Indonesia (diatur admin di branding demo): halaman berbahasa Indonesia, harga Rupiah, bayar transfer + WhatsApp, bukan Gumroad.
if (DEMO && BRAND.market === 'id') {
  localizeLicense();
  document.body.classList.add('lic-id');
  showPlans(plansFor('id').plans, 'Pesan lewat WhatsApp', p => 'Halo, saya tertarik paket ' + p.name + ' (' + p.price + ') untuk JPL source code.');
  if (BRAND.install) document.querySelectorAll('main *').forEach(el => { if (!el.children.length && el.textContent.includes('Rp1.000.000')) el.textContent = el.textContent.replace('Rp1.000.000', 'Rp' + BRAND.install.toLocaleString('id-ID')); });
  $('.lic-note').textContent = `Harga dalam Rupiah. ${PRICING.id.addon} Pembayaran lewat transfer bank, konfirmasi lewat WhatsApp. Hosting memakai akun Supabase dan Vercel Anda sendiri, jadi data dan biayanya Anda yang kontrol.`;
}

// Pasar Malaysia: halaman tetap berbahasa Inggris, harga dalam RM (Source Code dan Source Code + Installation), pesan lewat WhatsApp, bukan Gumroad.
const MY_TXT = {
  'Sign-up, free and Pro plans, project saving, payment proof upload and an admin dashboard to verify members. Running it as a public membership service needs the Pro license.': 'Sign-up, plans, project saving and an admin dashboard are in the source code. The license does not allow running it as a membership or subscription service for other parties.',
  'Pay once on Gumroad. By purchasing you accept the license terms below.': 'Pay once, then confirm on WhatsApp. By purchasing you accept the license terms below.',
  'The source package and setup guide download right after payment.': 'The source package and setup guide are sent once your payment is confirmed.',
  'The license is sold as-is, without support, updates or installation help. The written setup guide covers installation.': 'The Source Code package is sold as-is with a written setup guide. If you want us to install it and help with maintenance, choose Source Code + Installation (RM230, one-time).',
  'The license is non-exclusive and covers one business or brand. Basic is for your own use or your own company only. Pro also lets you run a membership service for your customers. With either license you may not resell, share or publish the source code, or sell it as a template or white-label product to others.': 'The license is non-exclusive and covers one business or brand, used by your own team. You may not resell, share or publish the source code, sell it as a template or white-label product, or run it as a subscription or SaaS service for others.',
  'Checkout runs on Gumroad, which takes cards and PayPal and handles sales tax. The download link arrives right after payment.': 'Prices are in Malaysian Ringgit (RM). Message us on WhatsApp and we will arrange the payment with you before anything is sent.',
  'Yes. Each model is a GLB file with UVs in pattern coordinates plus a DXF-AAMA pattern file. The admin dashboard has an import for new models.': 'Yes. Each model is a GLB file with UVs in pattern coordinates plus a DXF-AAMA pattern file. The admin dashboard has an import for new models. Want us to make it? A new 3D jersey model request is RM230 per model.',
};
if (DEMO && BRAND.market === 'my') {
  document.querySelectorAll('main *').forEach(el => { if (!el.children.length) { const k = el.textContent.trim(); if (MY_TXT[k]) el.textContent = MY_TXT[k]; } });
  showPlans(plansFor('my').plans, 'Order on WhatsApp', p => 'Hi, I am interested in the ' + p.name + ' license (' + p.price + ') for JPL, from Malaysia.');
  $('.lic-note').textContent = `Prices in Malaysian Ringgit (RM). ${PRICING.my.addon} Orders and payment are arranged through WhatsApp. Hosting runs on your own Supabase and Vercel accounts, so you control the data and the cost.`;
}
