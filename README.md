# RuangDimas (React + Vite + Firebase)

Portal berita/blog bertema biru laut futuristik. Halaman publik: Beranda, Blog, Tentang, Kontak.
Admin ala WordPress ada di `/#admin` (tidak ada tombol login di situs umum).

## Menjalankan di VS Code
1. Install Node.js 18+.
2. Buka folder ini di VS Code, lalu di terminal:
   ```
   npm install
   cp .env.example .env     # (Windows: copy .env.example .env)
   ```
3. Isi `.env` dengan config Firebase (langkah di bawah), lalu `npm run dev`.

## Setup Firebase
1. console.firebase.google.com → Add project → daftarkan **Web app** → salin config ke `.env`.
2. **Authentication** → Sign-in method → Email/Password → Enable. Tab Users → Add user (akun admin). Salin **User UID**.
3. **Firestore Database** → Create (lokasi asia-southeast2/Jakarta, mode production). Tab Rules → tempel isi `firestore.rules` → Publish.
4. Di Firestore buat koleksi `admins`, dokumen dengan **Document ID = UID admin** (isi field bebas, mis. `nama: "Dimas"`). Tanpa ini login ditolak.
5. Buka `http://localhost:5173/#admin`, login, tambah penulis di menu **Penulis**, lalu tulis artikel dan klik **Terbitkan**.

## Foto
- `VITE_USE_STORAGE=false` (default): foto dikompres lalu disimpan di Firestore. Gratis, cukup untuk blog kecil.
- `VITE_USE_STORAGE=true`: pakai Firebase Storage (biasanya butuh paket Blaze). Tempel `storage.rules` di tab Rules Storage.

## Deploy (artikel tampil untuk umum)
```
npm i -g firebase-tools
firebase login
firebase init hosting     # pilih proyek; jangan timpa firebase.json / rules bila ditanya
npm run build
firebase deploy
```

## Catatan SEO
Ini SPA (render di browser). Judul, meta description, dan JSON-LD per artikel sudah dipasang dinamis,
tetapi untuk indeks Google yang optimal sebaiknya nanti migrasi ke Next.js (SSR) dengan Firebase yang sama.

## Pembaruan v2
- Kategori artikel: pilih dari daftar atau buat kategori baru langsung di editor (tanpa mengubah Firestore Rules). Blog bisa difilter per kategori.
- Editor: toolbar heading H2/H3/H4, tebal, miring, daftar, kutipan, tautan, tab Pratinjau, dan panel Struktur Heading. Halaman artikel otomatis memuat Daftar Isi dari heading.
- Dasbor admin dengan grafik (artikel per bulan, kategori, kesehatan SEO, produktivitas penulis).
- Banner portofolio di Beranda, Blog, Tentang, dan di atas setiap artikel.
- Kontak: email dan WhatsApp (tautan wa.me langsung membuka WhatsApp).
- Layout desktop lebih lebar; tampilan mobile punya navigasi tab bawah dan kartu artikel berbentuk daftar.
- Artikel lama tanpa kategori otomatis tampil sebagai "Umum"; buka lalu simpan ulang untuk memberi kategori.
