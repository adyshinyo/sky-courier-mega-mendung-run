# Balapan Motor — Cakil & Kawan (v2)

Game HTML5 satu file, offline. Buka `index.html` di browser HP/komputer, atau install APK.

- Pembalap: Cakil (kaos polos), Kaos Hitam, Rambut Abu, Selamet M (kartun)
- Motor: Road Race, Motor Sawah, Angkut Galon, Skuter Oranye Berdua (plat kosong)
- **Kontrol halus (v2):** geser 1 jari di mana saja buat belok (physics, ngikutin jari);
  nitro = tahan tombol 🔥 besar pojok kanan bawah, ATAU sentuh jari kedua di mana saja,
  ATAU ketuk 2× buat nitro nyala terus. Auto-gas, fokus belok+nitro. Keyboard tetap bisa.
- **Anti-monoton (v2):** zona berubah tiap 800 m (sawah → pasar/kota → senja pantai → malam neon),
  misi berganti + bonus, combo multiplier ×2–×5, pickup (⛽🛡️🧲🔧⭐), pola koin garis/lengkung/zigzag,
  kendaraan pindah jalur pakai sein, kerucut, lubang jalan, ayam nyebrang 🐔, gelombang trafik,
  countdown 3-2-1, rekor tersimpan, partikel + speed lines, suara mesin ngikutin kecepatan.
- Musik rock generate WebAudio, tombol 🎸
- Tes: `node test.mjs` (13/13) + smoke simulasi 60 detik headless
- APK: `android-app/build-apk.sh` (v2.0, debug-signed buat sideload)
