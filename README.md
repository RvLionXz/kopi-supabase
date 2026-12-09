# Katalog Kopi Aceh — Expo + Supabase

Aplikasi React Native berbasis Expo yang berjalan di HP (Expo Go) maupun browser. Data kopi disimpan di Supabase dan dikelola lewat operasi CRUD. Cocok sebagai latihan integrasi client Expo dengan database PostgreSQL + RLS.

## Fitur

- Daftar kopi (GET)
- Tambah data kopi (INSERT)
- Ubah data kopi (UPDATE)
- Hapus data kopi (DELETE) dengan konfirmasi
- Validasi input harga
- Pull-to-refresh
- Tampil di HP dan browser

## Struktur File Penting

| File | Keterangan |
|---|---|
| `src/app/index.tsx` | Layar utama CRUD |
| `src/app/_layout.tsx` | Navigasi aplikasi |
| `src/lib/supabase.ts` | Klien Supabase |
| `.env.local` | Kredensial lokal (tidak di-commit) |
| `vercel.json` | Konfigurasi deploy Vercel |
| `netlify.toml` | Konfigurasi deploy Netlify |
| `public/_redirects` | Redirect SPA untuk Netlify |

## Menjalankan Secara Lokal

Prasyarat: Node LTS dan npm.

```bash
npm install
```

Buat `.env.local` dari `.env.example`, lalu isi:

```
EXPO_PUBLIC_SUPABASE_URL=...
EXPO_PUBLIC_SUPABASE_PUBLISHABLE_KEY=...
```

Jalankan aplikasi:

```bash
npx expo start        # scan QR di Expo Go
npm run web           # jalankan di browser
```

Build produksi web:

```bash
npx expo export -p web
npx expo serve dist
```

## Skema Database

Tabel `public.kopi`:

| Kolom | Tipe | Keterangan |
|---|---|---|
| `id` | `bigint` | identity, primary key |
| `nama` | `text` | nama kopi |
| `asal_daerah` | `text` | daerah asal |
| `harga` | `integer` | harga |
| `created_at` | `timestamptz` | default `now()` |

RLS aktif. Policy latihan memberikan akses anon untuk `select`, `insert`, `update`, dan `delete`.

## Deploy

**Vercel**

- Framework Preset: Other
- Build Command: `npx expo export -p web`
- Output Directory: `dist`
- Environment Variables: sama seperti `.env.local`

**Netlify**

- Build Command: `npx expo export -p web`
- Publish Directory: `dist`
- Redirect SPA memakai `public/_redirects`

Catatan: `app.json` harus memakai `web.output` bernilai `"single"` agar rute tidak 404.

## Keamanan

- Jangan commit `.env.local`.
- Publishable key aman dipakai di client.
- Service role / secret key jangan pernah ditaruh di client atau di-commit.

## Catatan Praktikum

Policy RLS yang terbuka pada tabel ini hanya untuk latihan. Jangan dipakai di produksi.
