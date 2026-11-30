import { MenuCategory, MenuItem } from '../types';

export const MENU_CATEGORIES: readonly ('Semua' | MenuCategory)[] = [
  'Semua',
  'Espresso Based',
  'Signature',
  'Cold Coffee',
  'Manual Brew',
] as const;

/**
 * Daftar resmi 12 menu kopi sesuai katalog harga (seluruh harga sudah termasuk PPN).
 * Ganti properti `gambar` dengan foto produk masing-masing kapan saja diperlukan.
 */
export const menuData: MenuItem[] = [
  // Kategori Espresso Based
  {
    id: 1,
    kode_menu: 'KOP-001',
    nama_menu: 'Espresso',
    kategori: 'Espresso Based',
    harga: 18000,
    gambar: '/src/assets/images/menu_espresso_dark_1796002125511.jpg',
    deskripsi: 'Ekstraksi kopi murni berkarakter pekat dengan lapisan krema keemasan yang kaya aroma.',
  },
  {
    id: 2,
    kode_menu: 'KOP-002',
    nama_menu: 'Americano',
    kategori: 'Espresso Based',
    harga: 22000,
    gambar: '/src/assets/images/menu_espresso_dark_1796002125511.jpg',
    deskripsi: 'Paduan espresso segar dan air mineral yang menghasilkan rasa kopi hitam bersih dan seimbang.',
  },
  {
    id: 3,
    kode_menu: 'KOP-003',
    nama_menu: 'Caffe Latte',
    kategori: 'Espresso Based',
    harga: 26000,
    gambar: '/src/assets/images/menu_latte_art_1796002125720.jpg',
    deskripsi: 'Espresso lembut berpadu dengan susu steamed bertekstur halus dan lapisan microfoam tipis.',
  },
  {
    id: 4,
    kode_menu: 'KOP-004',
    nama_menu: 'Cappuccino',
    kategori: 'Espresso Based',
    harga: 26000,
    gambar: '/src/assets/images/menu_latte_art_1796002125720.jpg',
    deskripsi: 'Komposisi seimbang antara espresso, susu hangat, dan buih susu yang padat nan creamy.',
  },
  {
    id: 7,
    kode_menu: 'KOP-007',
    nama_menu: 'Caffe Mocha',
    kategori: 'Espresso Based',
    harga: 27000,
    gambar: '/src/assets/images/menu_latte_art_1796002125720.jpg',
    deskripsi: 'Perpaduan espresso, cokelat berkualitas, dan susu steamed lembut dengan sentuhan manis yang pas.',
  },
  {
    id: 11,
    kode_menu: 'KOP-011',
    nama_menu: 'Flat White',
    kategori: 'Espresso Based',
    harga: 26000,
    gambar: '/src/assets/images/menu_latte_art_1796002125720.jpg',
    deskripsi: 'Karakter espresso yang lebih tegas disatukan dengan susu velvety microfoam yang halus.',
  },

  // Kategori Signature
  {
    id: 5,
    kode_menu: 'KOP-005',
    nama_menu: 'Kopi Susu Gula Aren',
    kategori: 'Signature',
    harga: 23000,
    gambar: '/src/assets/images/menu_signature_aren_1796002125211.jpg',
    deskripsi: 'Racikan khas espresso, susu creamy, dan manis alami gula aren yang legit dan menyegarkan.',
  },
  {
    id: 6,
    kode_menu: 'KOP-006',
    nama_menu: 'Caramel Macchiato',
    kategori: 'Signature',
    harga: 28000,
    gambar: '/src/assets/images/menu_signature_aren_1796002125211.jpg',
    deskripsi: 'Lapisan susu lembut dengan espresso aromatik dan sentuhan saus karamel yang hangat.',
  },

  // Kategori Cold Coffee
  {
    id: 8,
    kode_menu: 'KOP-008',
    nama_menu: 'Cold Brew',
    kategori: 'Cold Coffee',
    harga: 25000,
    gambar: '/src/assets/images/menu_cold_brew_1796002126257.jpg',
    deskripsi: 'Kopi seduh dingin melalui proses ekstraksi perlahan untuk rasa yang ringan, halus, dan menyegarkan.',
  },

  // Kategori Manual Brew
  {
    id: 9,
    kode_menu: 'KOP-009',
    nama_menu: 'Kopi Tubruk',
    kategori: 'Manual Brew',
    harga: 15000,
    gambar: '/src/assets/images/menu_espresso_dark_1796002125511.jpg',
    deskripsi: 'Seduhan kopi hitam klasik khas Nusantara dengan aroma kuat dan karakter rasa autentik.',
  },
  {
    id: 10,
    kode_menu: 'KOP-010',
    nama_menu: 'V60 Manual Brew',
    kategori: 'Manual Brew',
    harga: 25000,
    gambar: '/src/assets/images/menu_manual_brew_1796002126272.jpg',
    deskripsi: 'Seduhan pour-over presisi menggunakan dripper V60 untuk menonjolkan kejernihan rasa dan aroma kopi.',
  },
  {
    id: 12,
    kode_menu: 'KOP-012',
    nama_menu: 'Vietnam Drip',
    kategori: 'Manual Brew',
    harga: 20000,
    gambar: '/src/assets/images/menu_manual_brew_1796002126272.jpg',
    deskripsi: 'Tetesan kopi perlahan menggunakan saringan phin yang berpadu manis dengan susu kental.',
  },
];
