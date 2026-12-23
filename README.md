# Portofolio Hafizh Geraldy Chandra

Portofolio satu halaman dengan HTML, CSS, dan JavaScript. Seluruh gambar dan ikon disimpan di folder proyek.

Untuk melanjutkan desain situs, baca [panduan desain](DESAIN.md).

## Buka di VS Code

1. Ekstrak ZIP, lalu buka folder `portofolio-hafizh` lewat **File → Open Folder**.
2. Buka `index.html` di browser. Untuk pratinjau yang diperbarui saat menyimpan, jalankan **Open with Live Server** jika ekstensi tersebut sudah tersedia.

## Ganti foto dan URL CV

- Foto utama dimuat dari `assets/foto-hafizh.png`. Untuk memakai foto lain, isi `photoPath` di `site-config.js` dengan lokasi berkasnya.
- Isi `cvUrl` dengan tautan HTTPS Google Drive kamu.
- Agar CV bisa dibuka pengunjung, atur akses berbagi di Drive menjadi **Siapa saja yang memiliki link**, dengan peran **Pelihat**.
- Simpan perubahan dan muat ulang halaman. Tanpa URL CV, tombol menampilkan status “Link Drive menyusul”.

## File utama

- `index.html` memuat isi, tautan proyek, dan cuplikan TypeScript.
- `styles.css` mengatur palet, tata letak responsif, dan warna latar bergerak.
- `script.js` mengatur menu ponsel, ketikan nama sekali saat halaman dibuka, animasi berulang pada `profile.ts`, orbit kode 3D, parallax saat menggulir, dan tautan CV.
- `orbit-3d.js` merender kartu kode dengan kamera perspektif Three.js. Pustaka dan lisensinya tersedia di `vendor/`.
- `site-config.js` menyimpan lokasi foto dan URL CV.
- `assets/` berisi siluet sementara, diagram proyek, dan ikon teknologi.

Cuplikan TypeScript pada pembuka adalah ilustrasi profil. Situs berjalan dengan JavaScript biasa. Diagram proyek menggambarkan alur secara ringkas. Ikon teknologi berasal dari [Simple Icons](https://github.com/simple-icons/simple-icons) dan [Devicon](https://github.com/devicons/devicon). Informasi proyek dan sertifikasi mengacu pada CV dan profil [GitHub](https://github.com/hgraldc) serta [LinkedIn](https://www.linkedin.com/in/hafizhgc/).

Lisensi untuk ikon bahasa, aktivitas pengembangan, Microsoft Office, dan React Navigation tersedia di [third-party-licenses.txt](assets/icons/third-party-licenses.txt). [Lucide](https://github.com/lucide-icons/lucide), [VS Code Icons](https://github.com/vscode-icons/vscode-icons), [React Navigation](https://github.com/react-navigation/react-navigation.github.io)

Latar gradasi bergerak di seluruh halaman. Di desktop, kartu kode Three.js ikut miring saat mouse bergerak di area foto. Saat pengurangan gerak aktif di sistem, latar, orbit, ketikan, dan parallax tampil statis. Jika WebGL tidak tersedia, orbit dirender dengan Canvas 2D.
