# FinPulse AI — Platform Analisis & Visualisasi Keuangan Perusahaan

Aplikasi web full-stack siap deploy ke **Vercel** untuk visualisasi laporan keuangan, analisis otomatis file Excel perusahaan, simulasi BEP, dan konsultasi langsung dengan **CFO AI (Google Gemini)**.

## Fitur Utama
1. **Login & Profil Usaha**: Input identitas akun, nama perusahaan, sektor bisnis, saldo kas awal, dan target margin laba.
2. **Beranda & Navigasi Fitur**: Ringkasan KPI utama (Total Pemasukan, Pengeluaran, Laba Bersih, Margin, dan Runway Kas).
3. **Upload & Analisis Excel Otomatis**: Mendukung `.xlsx`, `.xls`, dan `.csv` lengkap dengan tombol unduh template Excel standar.
4. **Visualisasi Grafik Interaktif**: Grafik batang pemasukan vs pengeluaran, diagram lingkaran struktur biaya, dan tren laba bersih.
5. **Kalkulator BEP & Simulasi Laba**: Menghitung titik impas (Break-Even Point) dan proyeksi keuntungan.
6. **Akses AI Langsung (Vercel Serverless Function)**: Endpoint `/api/analyze` menggunakan `@google/genai` untuk menganalisis data keuangan perusahaan secara real-time.

## Cara Deploy ke Vercel
1. Ekstrak file ZIP ini dan upload ke repository **GitHub** Anda (atau gunakan Vercel CLI `vercel --prod`).
2. Masuk ke dashboard **Vercel** -> **Add New Project** -> pilih repository ini.
3. Pada bagian **Environment Variables**, tambahkan:
   - Name: `GEMINI_API_KEY`
   - Value: *(Masukkan API Key dari Google AI Studio)*
4. Klik **Deploy**.

> **Catatan:** Pengguna juga dapat memasukkan Gemini API Key langsung dari dalam aplikasi melalui ikon **Pengaturan (⚙️)** di pojok kanan atas tanpa perlu mengubah kode.
