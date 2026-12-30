# Love Heart 3D

Animasi orisinal yang terinspirasi dari konsep video referensi: hati bervolume 3D tersusun dari tulisan cinta berbagai bahasa, berputar, berdenyut, dan dikelilingi kilauan bintang. Seluruh kode berjalan di browser tanpa library luar, internet, atau npm install.

## Cara 1 — paling cepat (Windows / macOS)

1. Ekstrak file ZIP.
2. Buka folder `LoveHeart3D` melalui **File → Open Folder** di VS Code.
3. Klik dua kali `index.html` melalui File Explorer untuk membuka browser. Di Windows, Anda juga dapat menjalankan `START_WINDOWS.bat`.
4. Alternatif: instal ekstensi **Live Server** di VS Code, klik kanan `index.html`, lalu pilih **Open with Live Server**.

## Cara 2 — terminal VS Code (jika sudah memiliki Node.js)

Di VS Code, pilih Terminal → New Terminal. Pastikan terminal berada di folder yang berisi package.json. Ketik:

```bash
npm start
```

Buka http://localhost:5500. Tekan Ctrl+C di terminal untuk berhenti. Tidak perlu npm install. Pada PowerShell, jika npm diblokir oleh execution policy, gunakan `node server.js` atau `npm.cmd start`.

## Mengubah isi

- Untuk mengubah nama penerima, pesan, dan warna untuk semua pengunjung, buka file `config.js` di VS Code, lalu ubah recipient, message, color, rotationSpeed atau phrases. Simpan.
- Tombol **Ulangi** memulai animasi dari awal. **Jeda** menghentikan rotasi, dan **Putar** melanjutkannya.
- Geser hati secara horizontal untuk memutar manual.
- Tombol layar penuh tersedia jika browser mendukung Fullscreen API.
- Tombol ♫ di kanan atas menyalakan atau mematikan musik. Musik mencoba diputar otomatis dan mengulang terus. Jika browser HP menolak autoplay bersuara, sentuh halaman atau tekan tombol musik. Jeda animasi tidak mematikan lagu.
- Ubah `musicVolume` (0–1) di `config.js` untuk mengatur volume dan `autoplayMusic: false` untuk memulai dalam keadaan hening. Ganti file `assets/background.mp3` dengan rekaman yang Anda miliki atau punya izin untuk digunakan jika ingin memakai lagu lain.
- Tampilan pengunjung tidak memiliki menu Edit atau Bagikan. Link publik dapat disalin langsung dari address bar browser.

## Membagikan sebagai website

Link localhost atau file komputer hanya bisa dibuka di perangkat sendiri. Publikasikan file web terlebih dahulu.

### Netlify
1. Masuk ke https://app.netlify.com/drop menggunakan akun Anda jika diminta.
2. Seret folder hasil ekstrak **LoveHeart3D** (bukan ZIP) yang berisi index.html ke area upload.
3. Setelah deploy berhasil, salin URL website yang diberikan.
4. Buka URL tersebut dan salin link dari address bar browser untuk dikirim ke penerima. Jangan bagikan URL localhost.

### GitHub Pages
1. Buat repository GitHub lalu unggah isi folder (index.html harus berada di root repository).
2. Pilih Settings → Pages, sumber Deploy from a branch, branch main dan folder / (root), lalu Save.
3. Setelah website terbit, gunakan URL yang ditampilkan. Pengaturan GitHub dapat berbeda sesuai jenis akun/repository.

### Vercel (alternatif)
1. Unggah isi folder ke repository GitHub.
2. Import repository di Vercel sebagai project static/Other; gunakan root repository sebagai direktori project.
3. Tidak ada build command yang diperlukan, dan output berisi index.html serta file CSS/JS yang menyertainya. Deploy dan gunakan domain yang diberikan.

## File utama
- index.html: struktur dan kontrol website
- style.css: responsivitas, warna, dan layout
- config.js: semua pengaturan personalisasi default
- app.js: geometri hati, proyeksi 3D, animasi, partikel, interaksi dan pemutaran musik
- assets/background.mp3: musik instrumental romantis orisinal, 35 detik
- server.js, package.json: server lokal opsional
- .vscode/extensions.json: rekomendasi ekstensi

## Pengujian opsional
Jalankan `npm test` jika Node.js sudah terinstal, untuk memeriksa logika dasar dengan Canvas/DOM simulasi. Ini bukan pengujian visual browser.

## Catatan
Animasi 3D menggunakan proyeksi perspektif matematis pada HTML Canvas, bukan Three.js; ini memungkinkan pembukaan langsung tanpa unduhan dependensi. Musik instrumental orisinal disertakan dalam project. Tampilan font bahasa asing bergantung pada font Unicode yang tersedia di perangkat; browser modern seperti Chrome, Edge, Firefox, atau Safari disarankan. Animasi mengikuti preferensi reduced motion dengan membuka dalam keadaan dijeda bila preferensi tersebut aktif.
