# Jersey Pattern Lab v2

SaaS desain jersey: generator pattern (Basic, Advanced, Tie-dye, Strip, Vintage, Acid, Fauna), pratinjau 3D, dan export pola jahit.
Stack: Vite (vanilla JS, multi-halaman) + Three.js + Supabase (auth, database, storage).

## Halaman

| Path | Isi |
| --- | --- |
| `/` | Landing: hero, fitur, alur, harga, CTA cetak via WhatsApp, testimoni (dari admin), FAQ, footer |
| `/login` | Masuk / daftar / lupa password (Supabase Auth email + password) |
| `/studio` | Editor: pola jahit 2D, 3D, Basic & Advanced, edit pattern, teks/logo/sponsor, export, guide tour, simpan project |
| `/billing` | Langganan Pro Rp150.000/30 hari: transfer BCA + upload bukti |
| `/admin` | Dashboard admin: ringkasan, verifikasi pembayaran, pengguna, model 3D (import GLB+DXF), pesanan, testimoni, FAQ, pengaturan |

## Bahasa (ID / EN)

Semua teks sumber ditulis dalam bahasa Indonesia. `src/lib/i18n.js` menerjemahkan halaman ke bahasa Inggris
saat EN aktif, termasuk teks yang dibuat JS belakangan (lewat MutationObserver).

- Pemilihan bahasa: `?lang=en` / `?lang=id` di URL → pilihan tersimpan (tombol ID/EN di navbar) →
  otomatis: browser berbahasa Indonesia atau zona waktu WIB/WITA/WIT = ID, selain itu EN.
- Menambah teks baru: tulis dalam bahasa Indonesia seperti biasa, lalu tambahkan pasangannya di objek `EN`
  (teks persis) atau `RULES` (teks yang memuat angka/nama dinamis). Teks yang tidak ada di kamus tampil apa adanya.
- Elemen `data-lang="en"` hanya tampil di EN (dan sebaliknya); `data-no-i18n` untuk teks yang tidak boleh diterjemahkan.
- Halaman Admin belum diterjemahkan.

## Jalankan lokal

```bash
npm install
cp .env.example .env   # sudah berisi URL & publishable key Supabase project jersey-pattern-lab
npm run dev
```

## Deploy ke Vercel

1. Import repo ini di vercel.com → New Project. Framework: **Vite** (otomatis). Build `npm run build`, output `dist`.
2. Environment variables:
   - `VITE_SUPABASE_URL` = `https://wltmdqmlhvlbdzxurntz.supabase.co`
   - `VITE_SUPABASE_ANON_KEY` = publishable key (lihat `.env.example`)
3. Setelah dapat domain (mis. `jersey-pattern-lab.vercel.app`), buka Supabase → Authentication → URL Configuration:
   - **Site URL**: domain Vercel kamu
   - **Redirect URLs**: `https://DOMAIN/**`
   Tanpa ini, link konfirmasi email dan reset password akan mengarah ke localhost.

## Database (Supabase)

Tabel utama: `profiles` (role, plan, plan_until), `projects`, `payments` (status pending/approved/rejected),
`plans`, `settings`, `faqs`, `testimonials`, `garment_models`, `orders`.
Fungsi admin: `review_payment(id, approve, note)`, `admin_users()`, `admin_stats()` (semua mengecek `is_admin()`).
Email di `settings.admin_emails` otomatis menjadi admin saat mendaftar.

## Model 3D baru (oleh admin)

Dari CLO3D ekspor dua file untuk satu garmen:
- **GLB** (glTF) dengan UV pola (Unified/Pattern UV) → koordinat UV = koordinat pola dalam mm.
- **DXF** pola (DXF-AAMA/ASTM) → garis potong tiap panel di layer 1.

Upload di Admin → Model 3D → Import. Panel dicocokkan otomatis ke mesh (bbox UV) dan perannya ditebak
dari posisi 3D (depan/belakang/lengan/rib); bisa dikoreksi sebelum disimpan.

## Kategori pattern (Studio)

Basic, Tie-dye, Strip, dan Fauna memakai satu mesin gambar (`drawBasic` di `src/studio/basic.js`); Advanced punya generator noise sendiri.
Daftar kategori, motif, dan palet ada di `CATEGORIES` (`basic.js`). Motif Strip (29, termasuk `stripex.js`), Vintage (13, `vintage.js`), Acid (6, `acid.js`, gradient cair bergrain), dan Fauna (17, 6 di antaranya tekstur per-piksel di `faunax.js`) ada di `src/studio/motifs.js`; Tie-dye (7) ada di `src/studio/dye.js` (field pewarna per piksel,
di-cache sebagai tile seamless 640 px; ganti warna tidak menghitung ulang). Menambah motif: tambahkan `[id, label]` di daftar style, palet di daftar palet, lalu satu `case` di fungsi gambar kategorinya
(id berawalan `td_`, `st_`, `fa_`). Tambahkan terjemahan EN label baru di `src/lib/i18n.js`.

## Layer panel (Studio, tab Panel)

`src/studio/panels.js` menggambar side panel, panel lengan, cuff, dan lis cubit sebagai layer grafis di atas pattern (sebelum teks/logo). Pola jahit dan GLB tidak berubah.
Bentuk ditulis dalam koordinat garmen (u: 0 tengah → 1 jahitan sisi, v: 0 bahu → 1 ketiak → 2 hem) yang dihitung dari poligon panel, jadi berlaku untuk semua model.
Menambah bentuk: tambahkan satu entri di `SIDE`, `SLEEVE`, atau `CUFF`, lalu terjemahan labelnya di `i18n.js`. Kanvas pattern bawaan 60 × 80 cm (`CANVAS` di `atlas.js`).
