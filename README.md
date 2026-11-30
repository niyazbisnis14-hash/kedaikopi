# Website Profil UMKM Kedai Kopi

Website profil dan pemesanan online modern untuk UMKM **Kedai Kopi** yang berlokasi di **Jeulingke, Banda Aceh, Aceh, Indonesia**. Dibangun menggunakan React, TypeScript, Vite, dan Tailwind CSS serta siap dihubungkan ke GitHub dan di-deploy melalui Vercel.

## Fitur Utama

- **Navigasi Responsif**: Menu Beranda, Tentang Kami, Menu Kopi, Lokasi, dan Keranjang dengan dukungan hamburger menu pada perangkat mobile.
- **Katalog 12 Menu Kopi Resmi**: Dilengkapi kode menu (`KOP-001` hingga `KOP-012`), kategori (`Espresso Based`, `Signature`, `Cold Coffee`, `Manual Brew`), pencarian, filter kategori, dan format harga Rupiah (sudah termasuk PPN).
- **Keranjang Belanja Interaktif**: Tambah, ubah jumlah, hapus item, hitung subtotal dan total pembayaran otomatis, serta tersimpan otomatis di `localStorage` agar tidak hilang saat halaman dimuat ulang.
- **Formulir Pemesanan Online**: Mendukung metode *Ambil di tempat (Takeaway)*, *Makan di tempat (Dine-in)*, dan *Diantar (Delivery)* dengan kolom alamat pengantaran kondisional serta validasi formulir.
- **Integrasi WhatsApp Otomatis**: Menyusun format pesan pesanan lengkap beserta pratinjau pesan, tombol salin, dan tautan pengiriman langsung ke WhatsApp bisnis.
- **Informasi Lokasi**: Menampilkan wilayah Jeulingke, Banda Aceh dilengkapi peta Google Maps dan tombol *Lihat Lokasi*.

## Struktur Proyek

```text
├── index.html
├── package.json
├── vercel.json
├── src/
│   ├── assets/images/        # Aset foto kopi
│   ├── components/
│   │   ├── AboutSection.tsx
│   │   ├── CartCheckoutDrawer.tsx
│   │   ├── CoffeeImage.tsx
│   │   ├── Footer.tsx
│   │   ├── HeroSection.tsx
│   │   ├── LocationSection.tsx
│   │   ├── MenuCatalog.tsx
│   │   └── Navbar.tsx
│   ├── config/
│   │   └── business.ts       # Konfigurasi nama kedai, lokasi, & nomor WhatsApp
│   ├── data/
│   │   └── menu.ts           # Data terstruktur 12 menu kopi resmi
│   ├── hooks/
│   │   └── useCart.ts        # State keranjang + persistensi localStorage
│   ├── types/
│   │   └── index.ts
│   ├── utils/
│   │   └── format.ts         # Format Rupiah, validasi, & generator pesan WhatsApp
│   ├── App.tsx
│   ├── index.css
│   └── main.tsx
```

## Kustomisasi Identitas Bisnis & Menu

1. **Mengganti Nama Kedai & Nomor WhatsApp Bisnis**
   Buka file `src/config/business.ts` dan ubah `namaBisnis` atau `whatsappNumber`.
   Anda juga dapat mengatur nomor WhatsApp melalui environment variable:
   ```env
   VITE_WHATSAPP_NUMBER=6281234567890
   ```
   *(Gunakan format kode negara internasional tanpa tanda `+` atau spasi).*

2. **Memperbarui Daftar Menu & Harga**
   Edit array `menuData` di `src/data/menu.ts`. Setiap item memiliki struktur `id`, `kode_menu`, `nama_menu`, `kategori`, `harga`, `gambar`, dan `deskripsi`.

## Instalasi & Menjalankan Secara Lokal

Pastikan Node.js versi 18 ke atas sudah terpasang.

```bash
# 1. Instal seluruh dependency
npm install

# 2. Jalankan server pengembangan (port 3000)
npm run dev

# 3. Bangun versi produksi untuk pengujian
npm run build

# 4. Pratinjau hasil build produksi
npm run preview
```

## Panduan Deployment ke GitHub & Vercel

1. **Unggah Proyek ke GitHub**
   ```bash
   git init
   git add .
   git commit -m "Initial commit: Website Profil UMKM Kedai Kopi"
   git branch -M main
   git remote add origin https://github.com/<username>/<nama-repo>.git
   git push -u origin main
   ```

2. **Deploy di Vercel**
   - Masuk ke [vercel.com](https://vercel.com) dan pilih **Add New Project**.
   - Impor repository GitHub yang baru dibuat.
   - Vercel akan otomatis mendeteksi framework **Vite** dengan konfigurasi:
     - **Build Command**: `npm run build`
     - **Output Directory**: `dist`
   - Tambahkan Environment Variable (opsional namun disarankan):
     - Name: `VITE_WHATSAPP_NUMBER`
     - Value: Nomor WhatsApp bisnis resmi (contoh `6281234567890`)
   - Klik **Deploy**. File `vercel.json` sudah disertakan agar routing SPA berjalan lancar di Vercel.
