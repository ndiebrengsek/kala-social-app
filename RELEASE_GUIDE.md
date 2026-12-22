# Panduan Rilis Aplikasi **Kala** (Android, iOS & Backend)

Dokumen ini berisi langkah lengkap untuk merilis **Kala** ke publik hingga siap diumumkan ke semua orang.

---

## 1. Deploy Backend (Supaya Bisa Diakses dari HP Mana Saja)
Backend berada di `/home/antigravity/kala/backend` dan sudah dilengkapi `Dockerfile` serta `npm run start:prod`.

1. **Siapkan Hosting** (contoh: Railway, Render, Fly.io, atau VPS dengan Docker):
   - Set environment variables (lihat `.env.example`):
     - `PORT=4000`
     - `JWT_SECRET=<string-acak-yang-panjang-dan-aman>`
     - `DATABASE_PATH=/data/kala.db` (pasang persistent volume di `/data`)
2. **Jalankan via Docker** (atau `npm run build && npm run start:prod`):
   ```bash
   docker build -t kala-backend .
   docker run -d -p 4000:4000 -v kala_data:/data -e JWT_SECRET="rahasia-kuat" kala-backend
   ```
3. Catat URL publik HTTPS backend-mu (misalnya `https://api.kala.app`).

---

## 2. Build Aplikasi Android & iOS (Expo EAS Build)
Mobile app berada di `/home/antigravity/kala/mobile` dan sudah terkonfigurasi di `app.json` (`app.kala.mobile`) serta `eas.json`.

1. Install EAS CLI & login:
   ```bash
   npm install -g eas-cli
   eas login
   ```
2. Set URL backend produksi di `.env` (atau langsung di dashboard EAS Secrets):
   ```env
   EXPO_PUBLIC_API_URL=https://api.kala.app
   ```
3. **Build APK Android (Untuk dibagikan langsung / beta tester):**
   ```bash
   cd /home/antigravity/kala/mobile
   eas build -p android --profile preview
   ```
   Setelah selesai, EAS akan memberi link download file `.apk` yang bisa langsung dibagikan ke teman-teman!
4. **Build Produksi untuk Google Play Store (`.aab`) & Apple App Store (`.ipa`):**
   ```bash
   eas build -p android --profile production
   eas build -p ios --profile production
   ```
5. **Submit ke Store:**
   ```bash
   eas submit -p android
   eas submit -p ios
   ```

---

## 3. Materi Promosi / Pengumuman Rilis (Siap Copy-Paste)

### Versi Singkat (WhatsApp / Broadcast)
> ✨ **Kenalin: Kala — Jurnal Momen untuk Lingkaran Terdekatmu!**
>
> Kangen suasana sosmed yang hangat, privat, dan nggak berisik? Sekarang ada **Kala** (tersedia untuk Android & iOS).
> - Maksimal 150 teman & fitur **Inner Circle**
> - Bagikan Pikiran, Foto, Lokasi, Musik, Film/Buku, hingga status Tidur/Bangun lewat tombol `+` radial
> - 5 Reaksi Emosi, *Seen By*, *Profile Visitors*, dan **Kala Talk** (chat pribadi)
>
> Cobain sekarang: `[LINK_DOWNLOAD_APK / PLAY_STORE / APP_STORE]`

### Versi Media Sosial (Instagram / X / LinkedIn)
> Sosial media nggak harus selalu ramai dan melelahkan. 🌿
>
> Hari ini **Kala** resmi rilis untuk **Android & iOS**! Terinspirasi dari kehangatan jurnal pribadi, Kala hadir dengan tampilan *Deep Teal* yang tenang, batas 150 teman, tombol `+` radial untuk berbagi momen harian (Musik, Film, Lokasi, Tidur/Bangun), 5 reaksi emosi, serta obrolan privat **Kala Talk**.
>
> Simpan momenmu hanya untuk orang-orang yang paling berarti.
> Download sekarang di `[LINK_STORE]` 🚀 #KalaApp #InnerCircle #SocialJournal
