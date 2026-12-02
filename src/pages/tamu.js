// Halaman /tamu: login tamu dengan ID + password sementara dari admin.
import '../styles/base.css';
import '../styles/page.css';
import { $, E } from '../lib/ui.js';
import { GUEST, guestLogin } from '../lib/guest.js';

if (GUEST) location.replace('/studio');
const view = $('#view');
const err = E('p', { className: 'hint', role: 'alert', text: new URLSearchParams(location.search).get('expired') ? 'Akses Anda sudah berakhir. Minta ID dan password baru ke tim.' : '' });
const user = E('input', { className: 'in', autocomplete: 'username', autocapitalize: 'none', 'aria-label': 'ID' });
const pass = E('input', { className: 'in', type: 'password', autocomplete: 'current-password', 'aria-label': 'Password' });
const go = E('button', { className: 'btn primary', type: 'submit', text: 'Masuk' });
view.append(E('section', { className: 'card-l' },
  E('p', { className: 'hint', text: 'Gunakan ID dan password dari tim. Anda bisa mendesain jersey lalu mengirim hasilnya ke tim.' }),
  E('form', { className: 'formgrid', style: { gridTemplateColumns: '1fr' }, on: { submit: async e => {
    e.preventDefault(); go.disabled = true; err.textContent = '';
    try { await guestLogin(user.value, pass.value); location.href = '/studio'; } catch (x) { err.textContent = x.message; go.disabled = false; }
  } } }, E('label', { className: 'field' }, 'ID', user), E('label', { className: 'field' }, 'Password', pass), go, err)));
user.focus();
