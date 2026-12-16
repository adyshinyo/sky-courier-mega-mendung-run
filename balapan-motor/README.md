# Balapan Motor — Cakil & Kawan (v3 Horizontal + Bengkel)

Game HTML5 satu file, offline. Buka `index.html` di browser HP/komputer (landscape), atau install APK.

- **Track horizontal (v3):** canvas 960×540, jalan mendatar kiri→kanan, 3 jalur.
  Geser jari atas/bawah buat pindah jalur (physics halus), nitro tombol 🔥 pojok kanan bawah /
  jari kedua / ketuk 2×. Di HP portrait muncul pengingat putar HP. APK landscape.
- **Bengkel (v3):** 8 bodi (Standar, Sport Fairing, Trail Sawah, Café Racer, Chopper,
  Skuter Retro, Drag Race, Adventure) + 12 warna bodi, gratis diganti dan ngaruh statistik.
  Upgrade 4 jalur × 5 level pakai koin balapan (dompet tersimpan): Mesin (+kencang),
  Nitro (boost galak & irit), Ban & Handling (lincah), Rangka (nyawa +1 di level 2 & 4).
  Modal awal 🪙1000, koin di track +🪙25, misi beres +🪙100.
- Pembalap: Cakil (kaos polos), Kaos Hitam, Rambut Abu, Selamet M (kartun)
- Motor dasar: Road Race, Motor Sawah, Angkut Galon, Skuter Oranye (plat kosong)
- Zona berubah tiap 800 m (sawah → pasar/kota → senja pantai → malam neon), misi, combo ×2–×5,
  pickup (⛽🛡️🧲🔧⭐), pola koin, kendaraan pindah jalur pakai sein, kerucut, lubang, ayam nyebrang 🐔
- Musik rock generate WebAudio, tombol 🎸
- Tes: `node test.mjs` (10/10) + simulasi headless
- Web: https://adyshinyo.github.io/sky-courier-mega-mendung-run/balapan-motor/
- APK: `android-app/build-apk.sh` (v3.0 landscape, debug-signed buat sideload)
- **Download APK dari web:** buka halaman game di atas, tekan tombol hijau
  "📥 Download APK Android (v3.0)". File `balapan-motor.apk.b64.txt` di folder ini
  adalah APK v3.0 yang di-encode base64 (connector GitHub hanya menerima teks UTF-8,
  bukan biner); tombol di halaman game men-decode-nya di browser jadi
  `balapan-motor.apk` utuh (365.117 byte, SHA-256
  `67c11a7d66160be62867f49cee789cc1163cf699a2970d673489bf85930a5313`).
  Saat install izinkan "install dari sumber tidak dikenal".
