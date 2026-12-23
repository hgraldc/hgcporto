# Panduan desain portofolio Hafizh

Panduan ini mencatat desain dan perilaku situs saat ini untuk agen yang mengerjakan revisi berikutnya. Mulai dari komponen yang relevan dengan permintaan, cek implementasinya, lalu uji hasilnya di desktop dan HP.

## Identitas visual

- Dasar gelap `--background` (`#13131a`), permukaan `--panel` (`#201b2b`), teks utama `--text` (`#f5f1f7`), dan teks sekunder `--muted` (`#c2b9cd`). Gunakan warna aksen lavender, mint, rose, peach, dan amber dari `:root` di `styles.css`.
- Latar biru dan ungu bergerak di seluruh halaman. Pertahankan perpaduan warna yang halus saat kedua sorot berpapasan dan kontras teks sepanjang animasi.
- Gunakan Segoe UI untuk antarmuka dan font monospace untuk kode, metadata, dan label teknis. Pakai gradasi warna pada aksen dan tombol utama secukupnya.
- Foto pembuka tampil besar tanpa frame, dengan kartu `profile.ts` berlapis di sekitarnya. Nama diketik sekali saat halaman dibuka atau dimuat ulang, lalu kursor tetap berkedip setelah titik. Animasi ketik dan hapus berulang ada pada cuplikan `profile.ts`.

## Struktur dan tata letak

- Urutan halaman dari pembuka, Tentang Saya dan Keahlian & tools, Sertifikasi, Proyek, Riwayat, Pencapaian, lalu footer kontak.
- Keahlian menggunakan kategori dengan ikon yang konsisten. Sertifikasi tampil sebagai kartu terpisah dengan penerbit dan tahun sesuai sumber. Riwayat memakai timeline pendidikan, pengalaman, dan organisasi dengan rentang tanggal serta label “Saat ini” untuk entri aktif.
- Di desktop, manfaatkan ruang lebar untuk komposisi berdampingan. Di HP, navigasi memakai ikon buka/tutup dengan panel beranimasi, tombol utama berada di atas foto, dan proyek mobile pada lebar hingga 480 px memakai satu baris per proyek dengan preview di kiri.
- Tautan CV dan foto dikelola di `site-config.js`. Gunakan placeholder yang sudah tersedia saat data belum diberikan.

## Proyek dan galeri

- STIQR adalah proyek unggulan. Pertahankan label “Web & mobile · React · React Native”, tombol “Lihat kontribusi saya”, serta tiga pasang screenshot di frame HP dan laptop berdampingan. Urutan screenshot web adalah Katalog, Ringkasan Pesanan, dan Tambah Custom Order.
- e-FTIK memakai satu frame HP dengan dua screenshot, Beranda dan Login. Preview STIQR dan e-FTIK berganti otomatis saat terlihat, dengan indikator titik di bawah preview kartu.
- Tombol “Lihat tampilan” dan preview membuka satu dialog galeri bersama. STIQR selalu menampilkan pasangan HP dan laptop pada indeks yang sama. e-FTIK menampilkan satu screenshot HP per slide. Gunakan panah di bawah frame pada HP dan di sisi frame pada desktop. Galeri multi-slide juga menerima geser sentuh dan tombol panah keyboard. STIQR mendukung seret mouse.
- Galeri multi-slide memakai panah dan gestur tanpa tab nama layar. Galeri satu gambar memakai dialog yang sama dengan panah disembunyikan. Pertahankan transisi buka/tutup, tombol Tutup, Escape, dan klik area luar gambar.
- Simpan aset galeri di `assets/project-previews/`. Saat menambah screenshot, tulis `alt` yang menjelaskan isi layar, isi dimensi asli, dan gunakan `data-screen` sebagai label slide. Letakkan screenshot web STIQR dalam urutan yang sama dengan pasangan mobile. Deskripsi proyek merangkum cara kerja dan fitur yang dapat dicek dari kode atau sumber proyek.

## Gerakan dan aksesibilitas

- Orbit kode memakai Three.js dengan fallback Canvas 2D. Jaga wajah tetap terlihat saat kartu melewati lapisan di depan dan di belakang foto. Efek scroll mengikuti arah gulir, dan dekorasi merespons gerakan secara halus.
- Kartu sertifikasi dan pencapaian boleh miring mengikuti pointer. Kartu riwayat tetap datar dengan sorot warna yang mengikuti pointer.
- Hormati `prefers-reduced-motion`, pertahankan fokus keyboard yang terlihat, dan sediakan target sentuh minimal 44 px untuk kontrol galeri dan navigasi.

## File dan verifikasi

| File | Peran |
| --- | --- |
| `index.html` | Konten, urutan bagian, markup galeri, dan tautan |
| `styles.css` | Token warna, layout responsif, animasi CSS, dan tampilan kontrol |
| `script.js` | Navigasi, galeri, interaksi kartu, dan perilaku scroll |
| `orbit-3d.js` | Perspektif dan pergerakan kartu kode di hero |
| `site-config.js` | Foto dan tautan CV |

Buka `index.html` di browser atau gunakan Live Server. Untuk revisi responsif, periksa HP pada sekitar 320 dan 390 px, orientasi landscape, dan desktop. Untuk revisi galeri, uji kedua arah panah, geser dari gambar, siklus dari slide terakhir ke awal, tampilan proyek satu slide, dan penutupan dialog. Jalankan `node --check script.js` setelah mengubah JavaScript.
