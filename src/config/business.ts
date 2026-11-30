/**
 * Konfigurasi terpusat identitas UMKM Kedai Kopi.
 * Ubah nilai di bawah ini ketika nama usaha atau nomor WhatsApp resmi sudah ditetapkan.
 */
const envWhatsApp = (import.meta.env.VITE_WHATSAPP_NUMBER ?? '').trim();

export const PLACEHOLDER_WHATSAPP = '628XXXXXXXXXX';
const DEFAULT_WHATSAPP_NUMBER = '6289781230231';
const DEFAULT_WHATSAPP_DISPLAY = '0897-8123-0231';

export const businessConfig = {
  namaBisnis: 'Kedai Kopi',
  jenisUsaha: 'UMKM Kedai Kopi',
  lokasi: 'Jeulingke, Banda Aceh, Aceh, Indonesia',
  deskripsiSingkat:
    'Kedai kopi modern di Jeulingke, Banda Aceh yang menyajikan pilihan espresso, racikan signature, cold coffee, hingga manual brew untuk dinikmati di tempat maupun dipesan secara online.',
  catatanHarga: 'Seluruh harga sudah termasuk PPN.',
  /**
   * Nomor WhatsApp bisnis dalam format internasional tanpa tanda "+" atau spasi (contoh: 6289781230231).
   * Dapat diatur melalui environment variable VITE_WHATSAPP_NUMBER di Vercel atau langsung diubah di sini.
   */
  whatsappNumber: envWhatsApp || DEFAULT_WHATSAPP_NUMBER,
  jamOperasional: '09:00-22:00 WIB',
  googleMapsUrl:
    'https://www.google.com/maps/search/?api=1&query=Jeulingke,+Banda+Aceh,+Aceh,+Indonesia',
  googleMapsEmbedUrl:
    'https://maps.google.com/maps?q=Jeulingke,+Banda+Aceh,+Aceh,+Indonesia&t=&z=14&ie=UTF8&iwloc=&output=embed',
  heroImage: '/src/assets/images/hero_kedai_kopi_1796002125723.jpg',
  aboutImage: '/src/assets/images/menu_manual_brew_1796002126272.jpg',
} as const;

export function isWhatsAppConfigured(): boolean {
  const digitsOnly = businessConfig.whatsappNumber.replace(/\D/g, '');
  return (
    businessConfig.whatsappNumber !== PLACEHOLDER_WHATSAPP &&
    digitsOnly.length >= 10 &&
    !businessConfig.whatsappNumber.includes('X')
  );
}

export function getWhatsAppDisplayLabel(): string {
  if (!isWhatsAppConfigured()) {
    return 'Belum diatur (Konfigurasi WhatsApp Bisnis)';
  }
  const cleanDigits = businessConfig.whatsappNumber.replace(/\D/g, '');
  if (cleanDigits === DEFAULT_WHATSAPP_NUMBER) {
    return DEFAULT_WHATSAPP_DISPLAY;
  }
  return `+${cleanDigits}`;
}
