// Tab Panel di Studio: pilihan side panel, panel lengan, cuff, dan lis cubit.
import { E } from '../lib/ui.js';
import { CATEGORIES } from './basic.js';
import { SIDE, SLEEVE, CUFF, PANEL_DEFAULT, drawPanelThumb } from './panels.js';

const PARTS = [['side', 'Side panel', SIDE], ['sleeve', 'Panel lengan', SLEEVE], ['cuff', 'Cuff', CUFF]];
const TRIM_AT = [['side', 'Tepi side panel'], ['sleeve', 'Tepi panel lengan'], ['cuff', 'Tepi cuff'], ['arm', 'Jahitan lengan'], ['hem', 'Hem bawah']];
const rgb = h => [1, 3, 5].map(i => parseInt(h.slice(i, i + 2), 16));
const lum = h => { const [r, g, b] = rgb(h); return r * .3 + g * .59 + b * .11; };
const pick = a => a[Math.random() * a.length | 0];

/** get(): state panel aktif; set(p): ganti seluruh state; colors(): warna pattern sekarang; onChange(): gambar ulang. */
export function initPanelUI(host, { get, set, colors, onChange }) {
  const thumbs = () => host.querySelectorAll('[data-part]').forEach(b => {
    b.setAttribute('aria-pressed', String(get()[b.dataset.part].id === b.dataset.id));
    drawPanelThumb(b.querySelector('canvas'), b.dataset.part, b.dataset.id, get());
  });
  const commit = () => { thumbs(); onChange(); };
  const color = (label, o, k) => E('label', { className: 'field' }, label, E('input', { type: 'color', value: o[k], on: { input: e => { o[k] = e.target.value; commit(); } } }));
  const range = (label, o, k, min, max, step, f) => {
    const v = E('span', { className: 'v', text: f(o[k]) });
    return E('label', { className: 'field' }, label + ' ', v, E('input', { type: 'range', min, max, step, value: o[k], on: { input: e => { o[k] = +e.target.value; v.textContent = f(o[k]); onChange(); } } }));
  };
  const check = (label, o, k) => E('label', { className: 'chk' }, E('input', { type: 'checkbox', checked: !!o[k], on: { change: e => { o[k] = e.target.checked; onChange(); } } }), ' ' + label);

  function part([key, title, defs]) {
    const st = get()[key];
    const fill = E('select', { on: { change: e => { st.fill = e.target.value; onChange(); } } },
      E('option', { value: 'solid', text: 'Warna polos', selected: st.fill === 'solid' }),
      CATEGORIES.map(c => E('optgroup', { label: c.label }, c.styles.filter(s => s[0] !== 'solid').map(([id, nm]) => E('option', { value: id, text: nm, selected: st.fill === id })))));
    return E('section', {}, E('h3', { text: title }),
      E('div', { className: 'styles' }, Object.entries(defs).map(([id, d]) => E('button', { type: 'button', 'data-part': key, 'data-id': id, on: { click: () => { st.id = id; get().on = true; render(); onChange(); } } }, E('canvas', { width: 144, height: 144 }), d.label))),
      st.id === 'none' ? null : E('div', { className: 'panel-opts' },
        E('div', { className: 'row' }, color('Warna 1', st, 'a'), color('Warna 2', st, 'b')),
        E('label', { className: 'field' }, 'Isi warna 1', fill),
        key === 'side' ? range('Lebar panel', st, 'size', .7, 1.35, .05, v => Math.round(v * 100) + '%') : null,
        key === 'cuff' ? range('Lebar cuff', st, 'w', 10, 90, 1, v => v + ' mm') : null));
  }
  function trim() {
    const t = get().trim;
    return E('section', {}, E('h3', { text: 'Trim / lis cubit' }),
      E('div', { className: 'grid2' }, TRIM_AT.map(([k, l]) => check(l, t.at, k)), check('Lis dobel (2 warna)', t, 'dbl')),
      E('div', { className: 'row' }, color('Warna lis', t, 'color'), color('Warna lis 2', t, 'color2')),
      range('Tebal lis', t, 'w', 1.5, 12, .5, v => v + ' mm'));
  }
  /** Warna panel dari palet pattern: warna tergelap (digelapkan lagi agar tidak menyatu dengan motif) + warna paling terang. */
  function recolor(P) {
    const c = [...colors()].sort((x, y) => lum(x) - lum(y)), a = '#' + rgb(c[0]).map(v => Math.round(v * .55).toString(16).padStart(2, '0')).join(''), b = c.at(-1);
    for (const k of ['side', 'sleeve', 'cuff']) Object.assign(P[k], { a, b });
    Object.assign(P.trim, { color: b, color2: a });
  }
  function shuffle() {
    const P = PANEL_DEFAULT(), any = d => pick(Object.keys(d).filter(k => k !== 'none'));
    recolor(P);
    P.side.id = any(SIDE);
    if (Math.random() < .65) P.sleeve.id = any(SLEEVE);
    if (Math.random() < .75) P.cuff.id = any(CUFF);
    P.trim.at.side = Math.random() < .6; P.trim.at.sleeve = P.trim.at.side; P.trim.at.hem = Math.random() < .2;
    set(P); render(); onChange();
  }
  function render() {
    host.replaceChildren(
      E('section', {},
        E('p', { className: 'hint', text: 'Layer kedua di atas pattern. Template dan pola jahit tidak berubah, semua panel ini grafis.' }),
        check('Tampilkan layer panel', get(), 'on'),
        E('button', { className: 'btn primary', type: 'button', text: 'Acak panel', on: { click: shuffle } }),
        E('div', { className: 'row' },
          E('button', { className: 'btn sm', type: 'button', text: 'Warna dari pattern', on: { click: () => { recolor(get()); render(); onChange(); } } }),
          E('button', { className: 'btn sm', type: 'button', text: 'Hapus panel', on: { click: () => { set(PANEL_DEFAULT()); render(); onChange(); } } }))),
      ...PARTS.map(part), trim());
    thumbs();
  }
  render();
  return { render };
}
