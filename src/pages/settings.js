// Halaman /settings di situs demo: tanpa tautan di UI, dibuka dengan passkey, untuk mengatur branding tiap klien.
// Satu klien = satu slug = satu alamat demo (/ozverlig). Slug kosong = tampilan demo umum.
import '../styles/base.css';
import '../styles/page.css';
import { sb } from '../lib/supabase.js';
import { $, E, toast, shrinkImage } from '../lib/ui.js';

const view = $('#view');
const PASS_KEY = 'jpl-settings-pass';
const card = (title, ...kids) => E('section', { className: 'card-l' }, title ? E('h2', { text: title }) : null, ...kids);
let pass = '';
try { pass = sessionStorage.getItem(PASS_KEY) || ''; } catch { /* abaikan */ }

const checkPass = async p => { const { data } = await sb.rpc('demo_brand_ok', { p_key: p }); return data === true; };

function gate(msg = '') {
  view.replaceChildren();
  const inp = E('input', { className: 'in', type: 'password', placeholder: 'Passkey', autocomplete: 'current-password', 'aria-label': 'Passkey' });
  const err = E('p', { className: 'hint', text: msg, role: 'alert' });
  const go = E('button', { className: 'btn primary', type: 'submit', text: 'Masuk' });
  const form = E('form', { className: 'formgrid', style: { maxWidth: '420px', gridTemplateColumns: '1fr' }, on: { submit: async e => {
    e.preventDefault(); go.disabled = true;
    if (await checkPass(inp.value)) { pass = inp.value; try { sessionStorage.setItem(PASS_KEY, pass); } catch { /* abaikan */ } list(); } else { err.textContent = 'Passkey salah'; inp.select(); }
    go.disabled = false;
  } } }, E('label', { className: 'field' }, 'Passkey', inp), go, err);
  view.append(card('Masuk', form));
  inp.focus();
}

async function list() {
  view.replaceChildren();
  const { data } = await sb.from('settings').select('key,value').like('key', 'demo_brand%').order('key');
  const rows = (data || []).map(r => ({ slug: r.key === 'demo_brand' ? '' : r.key.slice('demo_brand:'.length), v: r.value || {} }));
  const origin = location.origin;
  const body = rows.length ? rows.map(r => E('div', { className: 'acts', style: { alignItems: 'center', padding: '8px 0', borderBottom: '1px solid var(--line)' } },
    r.v.logo ? E('img', { src: r.v.logo, alt: '', style: { height: '28px', maxWidth: '90px', objectFit: 'contain' } }) : null,
    E('b', { text: r.v.name || '(tanpa nama)' }),
    E('span', { className: 'hint', style: { margin: 0 }, text: r.slug ? `/${r.slug}` : 'tampilan demo umum' }),
    E('span', { style: { flex: 1 } }),
    r.slug ? E('a', { className: 'btn sm', href: `${origin}/${r.slug}`, target: '_blank', rel: 'noopener', text: 'Buka demo' }) : null,
    E('button', { className: 'btn sm', type: 'button', text: 'Ubah', on: { click: () => edit(r) } }))) : [E('p', { className: 'hint', text: 'Belum ada klien.' })];
  view.append(card('Klien', ...body, E('div', { className: 'acts', style: { marginTop: '12px' } }, E('button', { className: 'btn primary', type: 'button', text: 'Tambah klien', on: { click: () => edit(null) } }))));
}

function edit(row) {
  const B = row ? row.v : {}, isNew = !row;
  let logo = /^data:image\//.test(B.logo || '') ? B.logo : '';
  const slug = E('input', { className: 'in', value: row ? row.slug : '', placeholder: 'ozverlig', disabled: !isNew || (row && row.slug === ''), maxLength: 40, 'aria-label': 'Slug alamat' });
  const name = E('input', { className: 'in', value: B.name || '', placeholder: 'Nama brand klien, mis. OZVERLIG', maxLength: 60 });
  const color = E('input', { type: 'color', value: B.color || '#0a7b75', 'aria-label': 'Warna brand', style: { height: '42px', padding: '3px', cursor: 'pointer' } });
  const market = E('select', { className: 'in' }, E('option', { value: 'id', text: 'Indonesia (Rupiah, bahasa Indonesia)', selected: B.market === 'id' }), E('option', { value: 'global', text: 'Luar negeri (USD, bahasa Inggris)', selected: B.market !== 'id' && B.market !== 'my' }), E('option', { value: 'my', text: 'Malaysia (RM, bahasa Inggris)', selected: B.market === 'my' }));
  const wa = E('input', { className: 'in', value: B.wa || '', placeholder: '62812xxxxxxx', inputMode: 'numeric', 'aria-label': 'Nomor WhatsApp admin klien' });
  const showName = E('input', { type: 'checkbox', checked: B.showName !== false });
  const price = E('input', { className: 'in', value: B.price || '', placeholder: 'kosongkan = harga standar', inputMode: 'numeric', 'aria-label': 'Harga source code khusus' });
  const install = E('input', { className: 'in', value: B.install || '', placeholder: 'kosongkan = harga standar', inputMode: 'numeric', 'aria-label': 'Biaya pemasangan khusus' });
  const file = E('input', { type: 'file', accept: 'image/png,image/jpeg,image/webp,image/svg+xml', 'aria-label': 'Logo klien' });
  const pv = E('img', { alt: 'Pratinjau logo', style: { maxHeight: '48px', maxWidth: '200px', display: logo ? 'block' : 'none', background: 'var(--panel-2)', padding: '6px', borderRadius: '8px' }, src: logo || undefined });
  const clear = E('button', { className: 'btn sm', type: 'button', text: 'Hapus logo', hidden: !logo });
  const show = d => { logo = d; pv.style.display = d ? 'block' : 'none'; if (d) pv.src = d; clear.hidden = !d; };
  file.onchange = async () => { const f = file.files[0]; if (!f) return; try { show((await shrinkImage(f, 400, 'image/png')).dataUrl); } catch { toast('Logo tidak bisa dibaca'); } };
  clear.onclick = () => { file.value = ''; show(''); };
  const save = E('button', { className: 'btn primary', type: 'button', text: 'Simpan' });
  save.onclick = async () => {
    const s = slug.value.trim().toLowerCase();
    if (isNew && !/^[a-z0-9-]{2,40}$/.test(s)) return toast('Slug 2-40 karakter: huruf kecil, angka, tanda minus');
    if (isNew && ['studio', 'license', 'login', 'billing', 'admin', 'akun', 'settings', 'tamu', 'demo-admin', 'index'].includes(s)) return toast('Slug itu dipakai halaman lain');
    save.disabled = true;
    const value = { name: name.value.trim().slice(0, 60), logo, color: color.value, market: market.value, showName: showName.checked, wa: wa.value.replace(/\D/g, '').slice(0, 15), price: Number(price.value.replace(/\D/g, '')) || 0, install: Number(install.value.replace(/\D/g, '')) || 0 };
    const { error } = await sb.rpc('demo_brand_save', { p_key: pass, p_slug: isNew ? s : row.slug, p_value: value });
    save.disabled = false;
    if (error) return toast('Gagal: ' + error.message);
    toast('Tersimpan'); list();
  };
  const del = row && row.slug ? E('button', { className: 'btn sm danger', type: 'button', text: 'Hapus klien' }) : null;
  if (del) del.onclick = async () => {
    if (del.dataset.c !== '1') { del.dataset.c = '1'; del.textContent = 'Yakin?'; setTimeout(() => { del.dataset.c = ''; del.textContent = 'Hapus klien'; }, 3000); return; }
    const { error } = await sb.rpc('demo_brand_delete', { p_key: pass, p_slug: row.slug });
    if (error) return toast('Gagal: ' + error.message);
    toast('Klien dihapus'); list();
  };
  view.replaceChildren(card(isNew ? 'Klien baru' : `Ubah: ${B.name || row.slug || 'demo umum'}`,
    E('p', { className: 'hint', text: 'Alamat demo klien: ' + location.origin + '/' + (isNew ? '<slug>' : row.slug || '') + '. Demo klien otomatis: logo apparel dari logo klien, motif Acid, sponsor bertuliskan nama brand, dan tombol cetak jersey fisik yang meminta nomor admin.' }),
    E('div', { className: 'formgrid' },
      E('label', { className: 'field' }, 'Slug alamat (huruf kecil, angka, minus)', slug),
      E('label', { className: 'field' }, 'Nama brand', name),
      E('label', { className: 'field' }, 'Warna brand', color),
      E('label', { className: 'field' }, 'Pasar klien', market),
      E('label', { className: 'field' }, 'WhatsApp admin klien (isi awal untuk tombol cetak)', wa),
      E('label', { className: 'field' }, 'Logo (PNG transparan paling bagus)', file, pv, clear),
      E('label', { className: 'field' }, 'Tampilkan nama di samping logo', showName),
      E('label', { className: 'field' }, 'Harga source code khusus (Rupiah/RM, angka saja)', price),
      E('label', { className: 'field' }, 'Biaya pemasangan khusus (Rupiah/RM, angka saja)', install)),
    E('div', { className: 'acts' }, save, E('button', { className: 'btn', type: 'button', text: 'Batal', on: { click: list } }), del)));
}

(async () => { if (pass && await checkPass(pass)) list(); else gate(); })();
