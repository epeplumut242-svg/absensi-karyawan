# HadirKu — Sistem Absensi Karyawan Modern

🚀 **Buka Aplikasi Live:** [https://epeplumut242-svg.github.io/absensi-karyawan/](https://epeplumut242-svg.github.io/absensi-karyawan/)

Aplikasi web sistem absensi karyawan modern yang responsif (**mobile-first** untuk karyawan dan **desktop dashboard** untuk Admin/HRD), dibangun dengan **React + TypeScript + Vite + Tailwind CSS + Lucide React**.

## Fitur Utama

### Portal Karyawan (Mobile-First)
- **Dashboard Real-time:** Sapaan otomatis sesuai waktu, jam digital dengan detik berjalan, dan status kehadiran harian (*Belum Check-in / Sudah Check-in / Sudah Check-out*).
- **Check-in & Check-out Cerdas:**
  - Validasi lokasi berbasis GPS (*Geolocation API* + rumus Haversine) terhadap koordinat kantor & radius maksimal.
  - Toggle simulasi **GPS Asli / Dalam Radius / Luar Radius** untuk kemudahan pengujian.
  - Verifikasi foto selfie langsung via kamera perangkat (*WebRTC*) atau kamera HP/galeri + mode simulasi selfie.
  - Deteksi keterlambatan otomatis jika Check-in melewati jam masuk standar kantor.
- **Pengajuan Izin / Sakit / Cuti:** Form pengajuan lengkap dengan rentang tanggal, alasan, upload bukti surat, dan pelacakan status persetujuan.
- **Riwayat Absensi Pribadi:** Filter per bulan lengkap dengan detail jam masuk/pulang, jarak GPS, dan foto selfie.

### Panel Admin / HRD
- **KPI Cards:** Total Karyawan, Hadir Hari Ini, Terlambat, dan Izin/Sakit/Cuti.
- **Monitoring Absensi Real-time:** Filter tanggal, pencarian nama/departemen, filter status, preview foto selfie, serta radar geofencing & tautan Google Maps.
- **Approval Izin & Cuti:** Tinjau dokumen lampiran serta setujui/tolak pengajuan dengan sinkronisasi otomatis ke data absensi.
- **Pengaturan Kantor:** Atur nama kantor, koordinat Latitude/Longitude, batas radius maksimal (meter), dan jam masuk/pulang standar.
- **Export Laporan CSV / Excel:** Unduh rekap absensi bulanan dalam format CSV (UTF-8 BOM, siap dibuka di Microsoft Excel).

### Autentikasi & Persistensi
- **Login Bebas (LocalStorage Mock Auth):** Terima email valid & kata sandi apa saja, dengan pilihan role *Karyawan / Admin* serta deteksi otomatis role Admin jika email mengandung kata `admin`.
- **Demo Login Cepat:** Tombol sekali klik untuk **Demo Login Karyawan** dan **Demo Login Admin**.

## Cara Menjalankan

```bash
# 1. Install dependensi
npm install

# 2. Jalankan server pengembangan
npm run dev

# 3. Build produksi (menghasilkan file mandiri dist/index.html)
npm run build
```
