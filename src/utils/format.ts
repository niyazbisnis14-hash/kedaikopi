import { businessConfig, isWhatsAppConfigured } from '../config/business';
import { CartItem, OrderFormData, OrderMethod } from '../types';

export function formatRupiah(amount: number): string {
  return `Rp${new Intl.NumberFormat('id-ID').format(amount)}`;
}

export const ORDER_METHOD_LABELS: Record<OrderMethod, string> = {
  takeaway: 'Ambil di tempat (Takeaway)',
  dine_in: 'Makan di tempat (Dine-in)',
  delivery: 'Diantar (Delivery)',
};

export function validateIndonesianWhatsApp(phone: string): boolean {
  const cleaned = phone.replace(/[\s\-()+]/g, '');
  if (!/^\d+$/.test(cleaned)) return false;
  if (cleaned.length < 9 || cleaned.length > 15) return false;
  return cleaned.startsWith('08') || cleaned.startsWith('628') || cleaned.startsWith('8');
}

export function buildWhatsAppOrderMessage(
  form: OrderFormData,
  items: CartItem[],
  totalAmount: number
): string {
  const itemLines = items
    .map((item, idx) => {
      const subtotalItem = item.menu.harga * item.quantity;
      return (
        `${idx + 1}. ${item.menu.nama_menu} (${item.menu.kode_menu})\n` +
        `   Jumlah: ${item.quantity} x ${formatRupiah(item.menu.harga)}\n` +
        `   Subtotal: ${formatRupiah(subtotalItem)}`
      );
    })
    .join('\n');

  const lines: string[] = [
    `Halo ${businessConfig.namaBisnis}, saya ingin memesan:`,
    '',
    '*DATA PELANGGAN*',
    `Nama: ${form.namaPelanggan.trim()}`,
    `No. WhatsApp: ${form.nomorWhatsApp.trim()}`,
    `Metode Pemesanan: ${ORDER_METHOD_LABELS[form.metodePemesanan]}`,
  ];

  if (form.metodePemesanan === 'delivery' && form.alamatPengantaran.trim()) {
    lines.push(`Alamat Pengantaran: ${form.alamatPengantaran.trim()}`);
  }

  lines.push(
    '',
    '*DETAIL PESANAN*',
    itemLines,
    '',
    `Subtotal Pesanan: ${formatRupiah(totalAmount)}`,
    `*Total Pembayaran: ${formatRupiah(totalAmount)}*`,
    `_(${businessConfig.catatanHarga})_`
  );

  if (form.catatanTambahan.trim()) {
    lines.push('', '*CATATAN TAMBAHAN*', form.catatanTambahan.trim());
  }

  lines.push('', 'Terima kasih.');

  return lines.join('\n');
}

export function buildWhatsAppUrl(message: string): string {
  const encodedText = encodeURIComponent(message);
  if (isWhatsAppConfigured()) {
    const cleanNumber = businessConfig.whatsappNumber.replace(/\D/g, '');
    return `https://wa.me/${cleanNumber}?text=${encodedText}`;
  }
  return `https://api.whatsapp.com/send?text=${encodedText}`;
}
