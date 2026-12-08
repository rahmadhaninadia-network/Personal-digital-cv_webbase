# Personal Digital CV — Rahmadhani Nadia Novansa

CV digital interaktif untuk tugas *Manajemen Jaringan Telekomunikasi — Vibe Coding*. Konsepnya **RAHMA.FM**: CV yang dikemas seperti studio radio, menggabungkan dua dunia Rahma, yaitu jaringan telekomunikasi dan siaran.

## Fitur
- **Radio tuner interaktif**: geser dial frekuensi untuk pindah "stasiun" (Intro, Jaringan, Siaran, 2031). Angka frekuensi bergulir, gelombang suara di canvas bereaksi, dan teks diketik live.
- **Roadmap karier 2027–2031** dengan progress bar per tahun.
- **Filter** untuk skill dan sertifikat.
- **Mode terang / gelap**, tersimpan di `localStorage` dan mengikuti preferensi sistem.
- **Form kontak** yang menyalin pesan ke clipboard lalu membuka LinkedIn (tanpa backend).
- Animasi muncul saat di-scroll, navigasi aktif otomatis, responsif desktop dan HP, menghormati `prefers-reduced-motion`.
- 8 bagian wajib: Profile, About, Education, Skills, Experience, Projects, Certificates, Contact.

## Teknologi
- HTML5 semantik + ikon SVG sprite
- CSS3: custom properties, Grid/Flexbox, `color-mix`, media query
- JavaScript (vanilla): Canvas API, IntersectionObserver, Clipboard API, localStorage
- Font: Instrument Serif, Geist, Geist Mono (Google Fonts)

## Foto
Simpan foto di `assets/foto.jpg` (rasio 4:5). Kalau belum ada, tampil inisial "R".

## Menjalankan lokal
```bash
npx live-server
```

## Deploy
Push ke repository GitHub publik, lalu import di [vercel.com/new](https://vercel.com/new) tanpa build command (static site).

## AI Coding
Dibuat dengan metode vibe coding menggunakan Claude Code.
