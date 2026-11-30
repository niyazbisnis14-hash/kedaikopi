export type MenuCategory =
  | 'Espresso Based'
  | 'Signature'
  | 'Cold Coffee'
  | 'Manual Brew';

export interface MenuItem {
  id: number;
  kode_menu: string;
  nama_menu: string;
  kategori: MenuCategory;
  harga: number;
  gambar: string;
  deskripsi: string;
}

export interface CartItem {
  menu: MenuItem;
  quantity: number;
}

export type OrderMethod = 'takeaway' | 'dine_in' | 'delivery';

export interface OrderFormData {
  namaPelanggan: string;
  nomorWhatsApp: string;
  metodePemesanan: OrderMethod;
  alamatPengantaran: string;
  catatanTambahan: string;
}

export interface OrderFormErrors {
  namaPelanggan?: string;
  nomorWhatsApp?: string;
  alamatPengantaran?: string;
}
