import '../styles/base.css';
import '../styles/landing.css';
import '../styles/license.css';
import { mountNav, JPL_LOGO } from '../lib/nav.js';
import { $, $$ } from '../lib/ui.js';
import { DEMO, BRAND, PRICING } from '../lib/demo.js';

const WA = '6289634547665';
$('#flogo').innerHTML = JPL_LOGO;
$('#yr').textContent = new Date().getFullYear();
// Pesan WhatsApp sudah berbahasa Inggris; dipasang langsung tanpa diterjemahkan.
$$('.js-wa').forEach(a => { a.href = `https://wa.me/${WA}?text=${encodeURIComponent(a.dataset.msg)}`; });
// Demo selalu dibuka di situs demo (tanpa harga langganan Indonesia).
$$('.js-demo').forEach(a => { a.href = DEMO ? '/studio' : 'https://jpl-demo.vercel.app/studio'; });
mountNav('license');

// Pasar Indonesia (diatur admin di branding demo): harga Rupiah, bayar transfer + WhatsApp, bukan Gumroad.
if (DEMO && BRAND.market === 'id') {
  const mk = (tag, cls, html) => Object.assign(document.createElement(tag), { className: cls || '', innerHTML: html || '' });
  document.body.classList.add('lic-id');
  $('#price-h').textContent = 'Harga lisensi source code';
  $('.plans').replaceChildren(...PRICING.id.plans.map((p, i) => {
    const el = mk('div', 'plan' + (i ? ' pro lic-pro' : ''), `<h3>${p.name}</h3><div class="price">${p.price} <small>${p.note}</small></div><ul>${p.items.map(x => `<li>${x}</li>`).join('')}</ul>`);
    const a = mk('a', 'btn lg' + (i ? ' primary' : ''), 'Pesan lewat WhatsApp');
    a.href = `https://wa.me/${WA}?text=${encodeURIComponent('Halo, saya tertarik paket ' + p.name + ' (' + p.price + ') untuk JPL source code.')}`;
    a.target = '_blank'; a.rel = 'noopener'; el.append(a); return el;
  }));
  $('.lic-note').textContent = 'Harga dalam Rupiah. Pembayaran lewat transfer bank, konfirmasi lewat WhatsApp. Hosting memakai akun Supabase dan Vercel Anda sendiri, jadi data dan biayanya Anda yang kontrol.';
  const steps = $$('.steps li');
  steps[0].innerHTML = '<b>Coba demo</b><span>Coba semua fitur di demo. Tahap terakhir sebelum unduh mengarah ke halaman ini.</span>';
  steps[1].innerHTML = '<b>Beli lisensi</b><span>Bayar sekali lewat transfer bank, lalu konfirmasi lewat WhatsApp. Dengan membeli, Anda menyetujui syarat lisensi.</span>';
  steps[2].innerHTML = '<b>Terima source code</b><span>Source code dan tutorial pemasangan dikirim setelah pembayaran terkonfirmasi.</span>';
  const faq = {};
  $$('.faq details').forEach(d => { faq[d.querySelector('summary').textContent] = d; });
  const put = (q, nq, ans) => { const d = faq[q]; d.querySelector('summary').textContent = nq; d.querySelector('.ans').textContent = ans; };
  put('Is support included?', 'Apakah ada bantuan pemasangan?', 'Paket Source Code dijual apa adanya dengan tutorial pemasangan tertulis. Bila Anda ingin dipasangkan dan dibantu maintenance, pilih paket Source Code + Pemasangan.');
  put('What am I not allowed to do?', 'Apa yang tidak boleh dilakukan?', 'Lisensi non-eksklusif untuk satu bisnis atau brand, dipakai oleh tim Anda sendiri. Source code tidak boleh dijual, dibagikan, atau dipublikasikan ulang, tidak boleh dijual sebagai template atau white-label, dan tidak boleh dijadikan layanan berlangganan atau SaaS.');
  faq['How do I pay from outside Indonesia?'].hidden = true;
}
