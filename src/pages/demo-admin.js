// Admin contoh untuk demo klien: dashboard tiruan dengan data fiktif, tidak menyentuh database.
// Tab "Klien tamu" bisa dicoba: buat akses contoh, masuk sebagai tamu, desain, Kirim ke tim, lalu kiriman muncul di sini.
import '../styles/base.css';
import '../styles/page.css';
import { mountNav } from '../lib/nav.js';
import { $, E, toast } from '../lib/ui.js';
import { DEMO, BRAND, BRAND_NAME, dt } from '../lib/demo.js';
import { demoSubs } from '../lib/guest.js';

if (!DEMO) location.replace('/');
const view = $('#view');
const card = (title, ...kids) => E('section', { className: 'card-l' }, title ? E('h2', { text: title }) : null, ...kids);
const tbl = (head, rows) => E('div', { className: 'tw' }, E('table', { className: 'tbl' }, E('thead', {}, E('tr', {}, head.map(h => E('th', { text: h })))), E('tbody', {}, rows.map(r => E('tr', {}, r.map(c => E('td', { text: c })))))));
const kpi = (label, value) => E('div', { className: 'kpi' }, E('span', { text: label }), E('b', { text: String(value) }));
const when = d => new Date(d).toLocaleString(dt('en-US', 'id-ID'), { dateStyle: 'medium', timeStyle: 'short' });
const studioUrl = (q = '') => `/${BRAND.slug || 'studio'}${q}`;

$('#dEyebrow').textContent = dt('Admin dashboard · sample data', 'Dashboard admin · data contoh');
$('#dTitle').textContent = BRAND_NAME;

/* ---- akses tamu contoh (hanya di tab ini) ---- */
const GKEY = 'jpl-demo-guests';
const guestsList = () => { try { return JSON.parse(sessionStorage.getItem(GKEY) || 'null') || [{ label: 'Persija Fans', username: 'persija1', exp: Date.now() + 864e5, revoked: false }]; } catch { return []; } };
const saveGuests = l => { try { sessionStorage.setItem(GKEY, JSON.stringify(l)); } catch { /* abaikan */ } };

const TABS = {
  overview: [dt('Overview', 'Ringkasan'), () => {
    const subs = demoSubs().length;
    view.append(card(dt('This month', 'Bulan ini'),
      E('div', { className: 'kpis', style: { display: 'grid', gridTemplateColumns: 'repeat(auto-fit,minmax(150px,1fr))', gap: '10px' } },
        kpi(dt('Designs made', 'Desain dibuat'), 128), kpi(dt('Print orders', 'Pesanan cetak'), 17), kpi(dt('Active guest access', 'Akses tamu aktif'), guestsList().filter(g => !g.revoked && g.exp > Date.now()).length), kpi(dt('New client submissions', 'Kiriman klien baru'), subs)),
      E('p', { className: 'hint', text: dt('Sample numbers for demonstration. The real dashboard shows your own data.', 'Angka contoh untuk demonstrasi. Dashboard asli menampilkan data Anda sendiri.') })));
  }],
  models: [dt('3D models', 'Model 3D'), () => view.append(card(dt('3D models', 'Model 3D'),
    tbl([dt('Model', 'Model'), dt('Sizes', 'Ukuran'), dt('Status', 'Status')], [['Jersey Basic V-Neck', 'S, M, L, XL', dt('Active', 'Aktif')], ['Jersey Basic O-Neck Long', 'S, M, L, XL', dt('Active', 'Aktif')], ['Jersey Vintage Collar', 'M, L', dt('Active', 'Aktif')], ['Jersey Cycling', 'S, M, L', dt('Active', 'Aktif')]]),
    E('p', { className: 'hint', text: dt('Add your own models by importing a GLB file and its DXF sewing pattern.', 'Tambah model sendiri dengan mengimpor file GLB dan pola jahit DXF-nya.') })))],
  orders: [dt('Orders', 'Pesanan'), () => view.append(card(dt('Print orders', 'Pesanan cetak'),
    tbl([dt('Customer', 'Pelanggan'), dt('Qty', 'Jumlah'), dt('Status', 'Status')], [['Persija Fans', '24', dt('Production', 'Produksi')], ['SMA 3 Bandung', '36', dt('Paid', 'Lunas')], ['Komunitas Futsal', '12', dt('Waiting payment', 'Belum bayar')], ['Kantor Pos', '60', dt('Shipped', 'Dikirim')], ['Tim Voli Putri', '15', dt('Done', 'Selesai')]])))],
  guests: [dt('Guest clients', 'Klien tamu'), () => {
    const label = E('input', { className: 'in', placeholder: dt('Client name, e.g. Persija Fans', 'Nama klien, mis. Persija Fans'), maxLength: 60 });
    const user = E('input', { className: 'in', placeholder: dt('Login ID, e.g. persija2', 'ID login, mis. persija2'), autocapitalize: 'none' });
    const pass = E('input', { className: 'in', value: Array.from(crypto.getRandomValues(new Uint8Array(8)), b => 'abcdefghjkmnpqrstuvwxyz23456789'[b % 31]).join('') });
    const hours = E('select', { className: 'in' }, [[1, dt('1 hour', '1 jam')], [24, dt('1 day', '1 hari')], [72, dt('3 days', '3 hari')], [168, dt('7 days', '7 hari')]].map(([v, t]) => E('option', { value: v, text: t, selected: v === 24 })));
    const mk = E('button', { className: 'btn primary', text: dt('Create access', 'Buat akses') });
    const out = E('div'), accList = E('div'), subList = E('div', { style: { display: 'grid', gap: '10px' } });
    const drawAcc = () => {
      const l = guestsList();
      accList.replaceChildren(...l.map((g, i) => {
        const live = !g.revoked && g.exp > Date.now();
        return E('div', { className: 'acts', style: { alignItems: 'center', padding: '8px 0', borderBottom: '1px solid var(--line)' } }, E('b', { text: g.label || g.username }),
          E('span', { className: 'hint', style: { margin: 0 }, text: `ID ${g.username} · ${live ? dt('active until ', 'aktif sampai ') + when(g.exp) : g.revoked ? dt('revoked', 'dicabut') : dt('expired', 'kedaluwarsa')}` }),
          E('span', { style: { flex: 1 } }),
          live ? E('button', { className: 'btn sm danger', text: dt('Revoke', 'Cabut'), on: { click: () => { l[i].revoked = true; saveGuests(l); drawAcc(); } } }) : null);
      }));
    };
    mk.onclick = () => {
      const u = user.value.trim().toLowerCase();
      if (!/^[a-z0-9._-]{3,30}$/.test(u)) return toast(dt('ID: 3-30 characters, lowercase letters, digits, dot, dash', 'ID 3-30 karakter: huruf kecil, angka, titik, minus'));
      const l = guestsList(); l.unshift({ label: label.value.trim() || u, username: u, exp: Date.now() + (+hours.value) * 36e5, revoked: false }); saveGuests(l);
      const txt = `${BRAND_NAME} Studio\n${dt('Open', 'Buka')}: ${location.origin}/tamu\nID: ${u}\nPassword: ${pass.value}`;
      out.replaceChildren(E('pre', { className: 'hint', text: txt, style: { whiteSpace: 'pre-wrap', margin: '10px 0 6px' } }));
      user.value = ''; label.value = ''; drawAcc();
    };
    const drawSubs = () => {
      const s = demoSubs();
      subList.replaceChildren(...(s.length ? s.map(r => E('div', { className: 'card-l', style: { padding: '12px', display: 'flex', gap: '12px', alignItems: 'flex-start', flexWrap: 'wrap' } },
        r.thumb ? E('img', { src: r.thumb, alt: 'Preview ' + r.code, style: { width: '96px', height: '96px', objectFit: 'cover', borderRadius: '10px' } }) : null,
        E('div', { style: { flex: 1, minWidth: '200px', display: 'grid', gap: '4px' } },
          E('b', { text: `${r.code} · ${dt('Guest client', 'Klien tamu')}` }),
          E('span', { className: 'hint', style: { margin: 0 }, text: `${when(r.created)}${r.seed ? ' · seed ' + r.seed : ''}` }),
          r.note ? E('span', { text: r.note }) : null,
          E('div', { className: 'acts' },
            r.config ? E('a', { className: 'btn sm primary', href: studioUrl('?dg=' + r.code), text: dt('Open in Studio', 'Buka di Studio') }) : null,
            E('button', { className: 'btn sm', text: dt('Copy code', 'Salin kode'), on: { click: () => navigator.clipboard?.writeText(r.code).then(() => toast(dt('Code copied', 'Kode tersalin'))) } }))))) :
        [E('p', { className: 'hint', text: dt('No submissions yet. Press "Try as guest client", design something, then press Send to team.', 'Belum ada kiriman. Tekan "Coba sebagai klien tamu", desain sesuatu, lalu tekan Kirim ke tim.') })]));
    };
    view.append(
      card(dt('Create guest access', 'Buat akses tamu'),
        E('p', { className: 'hint', text: dt('Give a client a temporary ID and password. They can design fully in the Studio but cannot download; their result is sent to your team with a design code.', 'Beri calon klien ID dan password sementara. Mereka bisa mendesain penuh di Studio tapi tidak bisa mengunduh; hasilnya dikirim ke tim dengan kode desain.') }),
        E('div', { className: 'formgrid' }, E('label', { className: 'field' }, dt('Client name', 'Nama klien'), label), E('label', { className: 'field' }, dt('Login ID', 'ID login'), user), E('label', { className: 'field' }, 'Password', pass), E('label', { className: 'field' }, dt('Valid for', 'Masa aktif'), hours)),
        mk, out),
      card(dt('Try the client side', 'Coba sisi klien'),
        E('p', { className: 'hint', text: dt('Opens the Studio as a guest client would see it: Export becomes "Send to team".', 'Membuka Studio seperti yang dilihat klien tamu: tombol Export menjadi "Kirim ke tim".') }),
        E('div', { className: 'acts' }, E('a', { className: 'btn primary', href: studioUrl('?tamu=1'), text: dt('Try as guest client', 'Coba sebagai klien tamu') }), E('a', { className: 'btn', href: studioUrl('?tamu=0'), text: dt('Leave guest mode', 'Keluar mode tamu') }))),
      card(dt('Guest access', 'Akses tamu'), accList), card(dt('Client submissions', 'Kiriman klien'), subList));
    drawAcc(); drawSubs();
  }],
};

const tabs = $('#dTabs');
function go(t) {
  tabs.querySelectorAll('button').forEach(b => b.setAttribute('aria-selected', String(b.dataset.t === t)));
  view.replaceChildren(); TABS[t][1](); history.replaceState(null, '', '/demo-admin#' + t);
}
Object.entries(TABS).forEach(([id, [label]]) => tabs.append(E('button', { role: 'tab', 'data-t': id, 'aria-selected': 'false', text: label, on: { click: () => go(id) } })));
mountNav('admin');
go(TABS[location.hash.slice(1)] ? location.hash.slice(1) : 'overview');
