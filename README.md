# Manasik Kit — Pendamping Lengkap Haji & Umroh

Aplikasi web mobile-first (PWA) berbasis **Next.js + TypeScript + Tailwind CSS** untuk membantu jamaah Haji & Umroh serta Admin/Muthawwif selama di Tanah Suci.

## Fitur Utama

1. **Jadwal Sholat & Pengingat (`/sholat`)**
   - Kalkulasi offline akurat (metode Umm al-Qura untuk Makkah/Madinah/Jeddah & GPS lokal).
   - Hitung mundur menuju waktu sholat berikutnya, kalender Hijriah, notifikasi browser, dan nada pengingat.
2. **Kompas Arah Kiblat (`/kiblat`)**
   - Kalkulasi presisi sudut & jarak ke Ka'bah dilengkapi sensor kompas HP real-time serta slider simulasi manual.
3. **Pelacakan Jamaah Tersesat + Deteksi Gedung & Lantai (`/lacak`)**
   - Tombol darurat **SOS Tersesat**, auto-sync lokasi berkala, deteksi zona Haramain + estimasi lantai dari altitude GPS, pemilih cepat 1-ketuk gedung/lantai/nomor pintu, dan unggah foto sekitar terkompresi.
   - Menampilkan **Titik Kumpul Rombongan** dari Admin beserta jarak & rute Google Maps.
4. **Dashboard Admin / Muthawwif (`/admin`)**
   - Login berbasis **PIN Admin** (default demo: `1447`, dapat diubah melalui ENV `ADMIN_PIN`).
   - **Peta Live Interaktif** (OpenStreetMap / Leaflet), alarm SOS berkedip, badge gedung & lantai, sumber deteksi lantai, foto lokasi sekitar, tombol rute Google Maps, WhatsApp jamaah, serta pengatur Titik Kumpul rombongan.
5. **Destinasi & Rekomendasi Jamaah (`/destinasi`)**
   - Kurasi tempat ibadah, ziarah bersejarah, kuliner halal/Indonesia, pasar oleh-oleh, dan RS darurat di Makkah, Madinah, dan Jeddah lengkap dengan jam terbaik, tips, & rute Google Maps.
6. **Penerjemah Indonesia ↔ Arab + Audio (`/terjemahan`)**
   - Terjemahan langsung ID ↔ AR, **Buku Frasa Cepat** siap pakai (offline), audio pelafalan Arab (TTS), dan mode **Layar Penuh** untuk ditunjukkan ke petugas/warga lokal.
7. **Panduan Manasik, Counter Tawaf/Sa'i & Kumpulan Doa (`/manasik`)**
   - Alur Umroh & Haji Tamattu' langkah demi langkah + larangan ihram.
   - Penghitung digital 7 putaran Tawaf & 7 lintasan Shafa–Marwah anti salah pencet (haptic + doa per putaran).
   - Kumpulan doa & dzikir Arab berharakat, Latin, terjemahan, favorit, dan audio.
8. **Alat Bantu Tambahan (`/tools`)**
   - **Kartu ID Digital Bilingual (Indonesia + Arab)** & Hotline Darurat Arab Saudi (`911`, `997`, `999`, KJRI Jeddah).
   - **Konverter Riyal Saudi (SAR ↔ IDR)**.
   - **Checklist Perlengkapan Haji & Umroh** (Pria/Wanita + item kustom).
9. **Mode Teks Besar (Ramah Lansia)** tersedia di header seluruh halaman.

## Pengaturan Environment (Opsional untuk Produksi Vercel)

Salin `.env.example` menjadi `.env.local` (atau atur di **Project Settings → Environment Variables** di Vercel):

- `ADMIN_PIN`: PIN untuk masuk ke `/admin` (default demo: `1447`).
- `UPSTASH_REDIS_REST_URL` & `UPSTASH_REDIS_REST_TOKEN`: Opsional untuk menyimpan lokasi jamaah secara persisten lintas perangkat & serverless instance di Vercel. Jika kosong, aplikasi otomatis berjalan dalam mode demo in-memory siap uji coba.

## Menjalankan Lokal

```bash
npm install
npm run dev
```
