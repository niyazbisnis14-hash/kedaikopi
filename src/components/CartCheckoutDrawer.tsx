import { FormEvent, useEffect, useState } from 'react';
import {
  AlertCircle,
  ArrowLeft,
  Check,
  Copy,
  Info,
  MessageCircle,
  Minus,
  Plus,
  ShoppingBag,
  Trash2,
  X,
} from 'lucide-react';
import {
  businessConfig,
  isWhatsAppConfigured,
  PLACEHOLDER_WHATSAPP,
} from '../config/business';
import {
  CartItem,
  OrderFormData,
  OrderFormErrors,
  OrderMethod,
} from '../types';
import {
  buildWhatsAppOrderMessage,
  buildWhatsAppUrl,
  formatRupiah,
  ORDER_METHOD_LABELS,
  validateIndonesianWhatsApp,
} from '../utils/format';
import { CoffeeImage } from './CoffeeImage';

export type DrawerStep = 'cart' | 'checkout' | 'confirmation';

interface CartCheckoutDrawerProps {
  isOpen: boolean;
  initialStep: DrawerStep;
  onClose: () => void;
  items: CartItem[];
  totalItems: number;
  subtotal: number;
  onIncrementItem: (menuId: number) => void;
  onDecrementItem: (menuId: number) => void;
  onRemoveItem: (menuId: number) => void;
  onClearCart: () => void;
}

const INITIAL_FORM: OrderFormData = {
  namaPelanggan: '',
  nomorWhatsApp: '',
  metodePemesanan: 'takeaway',
  alamatPengantaran: '',
  catatanTambahan: '',
};

const ORDER_METHODS: { value: OrderMethod; label: string; hint: string }[] = [
  {
    value: 'takeaway',
    label: 'Ambil di tempat (Takeaway)',
    hint: 'Siap diambil langsung di kasir kedai.',
  },
  {
    value: 'dine_in',
    label: 'Makan di tempat (Dine-in)',
    hint: 'Nikmati sajian kopi langsung di area kedai.',
  },
  {
    value: 'delivery',
    label: 'Diantar (Delivery)',
    hint: 'Pesanan diantar ke alamat tujuan Anda.',
  },
];

export function CartCheckoutDrawer({
  isOpen,
  initialStep,
  onClose,
  items,
  totalItems,
  subtotal,
  onIncrementItem,
  onDecrementItem,
  onRemoveItem,
  onClearCart,
}: CartCheckoutDrawerProps) {
  const [step, setStep] = useState<DrawerStep>(initialStep);
  const [formData, setFormData] = useState<OrderFormData>(INITIAL_FORM);
  const [errors, setErrors] = useState<OrderFormErrors>({});
  const [confirmedMessage, setConfirmedMessage] = useState('');
  const [confirmedTotal, setConfirmedTotal] = useState(0);
  const [copied, setCopied] = useState(false);

  // Sinkronkan langkah awal ketika drawer dibuka
  useEffect(() => {
    if (isOpen) {
      if (items.length === 0 && initialStep === 'checkout') {
        setStep('cart');
      } else {
        setStep(initialStep);
      }
      setCopied(false);
    }
  }, [isOpen, initialStep, items.length]);

  // Kunci scroll halaman saat drawer terbuka dan dukung tombol Escape
  useEffect(() => {
    if (!isOpen) return;

    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        onClose();
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => {
      document.body.style.overflow = previousOverflow;
      window.removeEventListener('keydown', handleKeyDown);
    };
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  const validateForm = (): OrderFormErrors => {
    const nextErrors: OrderFormErrors = {};

    if (!formData.namaPelanggan.trim()) {
      nextErrors.namaPelanggan = 'Nama pelanggan wajib diisi.';
    } else if (formData.namaPelanggan.trim().length < 2) {
      nextErrors.namaPelanggan = 'Nama pelanggan minimal 2 karakter.';
    }

    if (!formData.nomorWhatsApp.trim()) {
      nextErrors.nomorWhatsApp = 'Nomor WhatsApp wajib diisi.';
    } else if (!validateIndonesianWhatsApp(formData.nomorWhatsApp)) {
      nextErrors.nomorWhatsApp =
        'Masukkan nomor WhatsApp yang valid (contoh: 081234567890 atau 6281234567890).';
    }

    if (formData.metodePemesanan === 'delivery') {
      if (!formData.alamatPengantaran.trim()) {
        nextErrors.alamatPengantaran =
          'Alamat pengantaran wajib diisi untuk metode Delivery.';
      } else if (formData.alamatPengantaran.trim().length < 10) {
        nextErrors.alamatPengantaran =
          'Mohon tuliskan alamat pengantaran secara lebih lengkap.';
      }
    }

    return nextErrors;
  };

  const handleFieldChange = <K extends keyof OrderFormData>(
    field: K,
    value: OrderFormData[K]
  ) => {
    setFormData((prev) => ({ ...prev, [field]: value }));
    if (field in errors) {
      setErrors((prev) => ({ ...prev, [field]: undefined }));
    }
    if (field === 'metodePemesanan' && value !== 'delivery') {
      setErrors((prev) => ({ ...prev, alamatPengantaran: undefined }));
    }
  };

  const handleSubmitOrder = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (items.length === 0) {
      setStep('cart');
      return;
    }

    const validationErrors = validateForm();
    if (Object.keys(validationErrors).length > 0) {
      setErrors(validationErrors);
      return;
    }

    const message = buildWhatsAppOrderMessage(formData, items, subtotal);
    setConfirmedMessage(message);
    setConfirmedTotal(subtotal);
    setStep('confirmation');
  };

  const handleCopyMessage = async () => {
    if (!confirmedMessage) return;
    try {
      await navigator.clipboard.writeText(confirmedMessage);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 2500);
    } catch {
      // Abaikan jika izin clipboard tidak tersedia
    }
  };

  const handleFinishAndReset = () => {
    onClearCart();
    setFormData(INITIAL_FORM);
    setErrors({});
    setConfirmedMessage('');
    setStep('cart');
    onClose();
  };

  const whatsAppUrl = confirmedMessage ? buildWhatsAppUrl(confirmedMessage) : '#';
  const isConfigured = isWhatsAppConfigured();

  const headerTitle =
    step === 'cart'
      ? `Keranjang Belanja (${totalItems})`
      : step === 'checkout'
        ? 'Formulir Pemesanan'
        : 'Konfirmasi Pesanan';

  return (
    <div
      className="fixed inset-0 z-50 flex justify-end"
      role="dialog"
      aria-modal="true"
      aria-labelledby="drawer-title"
    >
      {/* Backdrop Overlay */}
      <div
        className="fixed inset-0 bg-[#1C1512]/55 backdrop-blur-[2px] transition-opacity"
        onClick={onClose}
        aria-hidden="true"
      />

      {/* Drawer Panel */}
      <div className="relative z-10 flex h-full w-full max-w-lg flex-col bg-[#FCFAF7] shadow-2xl">
        {/* Drawer Header */}
        <div className="flex items-center justify-between gap-4 border-b border-[#1C1512]/10 px-5 py-4 sm:px-6">
          <div className="flex items-center gap-2.5">
            {step === 'checkout' && (
              <button
                type="button"
                onClick={() => setStep('cart')}
                aria-label="Kembali ke keranjang"
                className="inline-flex h-9 w-9 items-center justify-center rounded-lg text-[#5A4C43] transition-colors hover:bg-[#F3ECE2] hover:text-[#1C1512] cursor-pointer"
              >
                <ArrowLeft className="h-4 w-4" aria-hidden="true" />
              </button>
            )}
            {step === 'confirmation' && (
              <button
                type="button"
                onClick={() => setStep('checkout')}
                aria-label="Kembali ubah data pesanan"
                className="inline-flex h-9 w-9 items-center justify-center rounded-lg text-[#5A4C43] transition-colors hover:bg-[#F3ECE2] hover:text-[#1C1512] cursor-pointer"
              >
                <ArrowLeft className="h-4 w-4" aria-hidden="true" />
              </button>
            )}
            <h2
              id="drawer-title"
              className="font-display text-xl font-semibold tracking-tight text-[#1C1512]"
            >
              {headerTitle}
            </h2>
          </div>

          <button
            type="button"
            onClick={onClose}
            aria-label="Tutup panel"
            className="inline-flex h-10 w-10 items-center justify-center rounded-lg text-[#5A4C43] transition-colors hover:bg-[#F3ECE2] hover:text-[#1C1512] cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#4A2E1F]"
          >
            <X className="h-5 w-5" aria-hidden="true" />
          </button>
        </div>

        {/* STEP 1: KERANJANG BELANJA */}
        {step === 'cart' && (
          <>
            <div className="flex-1 overflow-y-auto px-5 py-5 sm:px-6">
              {items.length === 0 ? (
                <div className="flex h-full flex-col items-center justify-center py-16 text-center">
                  <div className="flex h-14 w-14 items-center justify-center rounded-xl bg-[#F3ECE2] text-[#4A2E1F]">
                    <ShoppingBag className="h-6 w-6" aria-hidden="true" />
                  </div>
                  <h3 className="mt-4 font-display text-lg font-semibold text-[#1C1512]">
                    Keranjang Anda masih kosong
                  </h3>
                  <p className="mt-2 max-w-xs text-sm leading-relaxed text-[#66584E]">
                    Pilih kopi favorit Anda dari katalog menu untuk memulai pemesanan online.
                  </p>
                  <a
                    href="#menu"
                    onClick={onClose}
                    className="mt-6 inline-flex items-center justify-center rounded-lg bg-[#4A2E1F] px-5 py-2.5 text-sm font-semibold text-[#FCFAF7] transition-colors hover:bg-[#352015] min-h-[44px]"
                  >
                    Lihat Katalog Menu
                  </a>
                </div>
              ) : (
                <div className="space-y-4">
                  <div className="flex items-center justify-between text-xs text-[#66584E]">
                    <span>{items.length} jenis menu dipilih</span>
                    <button
                      type="button"
                      onClick={onClearCart}
                      className="font-medium text-[#7A3E2B] underline-offset-2 hover:underline cursor-pointer"
                    >
                      Kosongkan Keranjang
                    </button>
                  </div>

                  <ul className="divide-y divide-[#1C1512]/10 border-t border-b border-[#1C1512]/10">
                    {items.map((entry) => {
                      const lineSubtotal = entry.menu.harga * entry.quantity;
                      return (
                        <li
                          key={entry.menu.id}
                          className="flex gap-4 py-4"
                        >
                          <div className="h-20 w-20 shrink-0 overflow-hidden rounded-lg bg-[#EFE7DA]">
                            <CoffeeImage
                              src={entry.menu.gambar}
                              alt={entry.menu.nama_menu}
                              fallbackTitle={entry.menu.nama_menu}
                              className="h-full w-full object-cover"
                            />
                          </div>

                          <div className="flex flex-1 flex-col justify-between min-w-0">
                            <div className="flex items-start justify-between gap-2">
                              <div className="min-w-0">
                                <p className="text-xs text-[#7A6A5F]">
                                  {entry.menu.kategori} · {entry.menu.kode_menu}
                                </p>
                                <h3 className="truncate text-sm font-semibold text-[#1C1512]">
                                  {entry.menu.nama_menu}
                                </h3>
                                <p className="mt-0.5 text-xs tabular-nums text-[#66584E]">
                                  {formatRupiah(entry.menu.harga)} / gelas
                                </p>
                              </div>

                              <button
                                type="button"
                                onClick={() => onRemoveItem(entry.menu.id)}
                                aria-label={`Hapus ${entry.menu.nama_menu} dari keranjang`}
                                className="inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-md text-[#8C7A6E] transition-colors hover:bg-[#F3ECE2] hover:text-[#7A3E2B] cursor-pointer"
                              >
                                <Trash2 className="h-4 w-4" aria-hidden="true" />
                              </button>
                            </div>

                            <div className="mt-3 flex items-center justify-between gap-3">
                              <div className="inline-flex items-center gap-1 rounded-lg border border-[#1C1512]/15 bg-[#FCFAF7] p-0.5">
                                <button
                                  type="button"
                                  onClick={() => onDecrementItem(entry.menu.id)}
                                  aria-label={`Kurangi jumlah ${entry.menu.nama_menu}`}
                                  className="inline-flex h-7 w-7 items-center justify-center rounded-md text-[#1C1512] transition-colors hover:bg-[#F3ECE2] cursor-pointer"
                                >
                                  <Minus className="h-3.5 w-3.5" aria-hidden="true" />
                                </button>
                                <span className="min-w-[1.75rem] text-center text-xs font-semibold tabular-nums text-[#1C1512]">
                                  {entry.quantity}
                                </span>
                                <button
                                  type="button"
                                  onClick={() => onIncrementItem(entry.menu.id)}
                                  aria-label={`Tambah jumlah ${entry.menu.nama_menu}`}
                                  className="inline-flex h-7 w-7 items-center justify-center rounded-md text-[#1C1512] transition-colors hover:bg-[#F3ECE2] cursor-pointer"
                                >
                                  <Plus className="h-3.5 w-3.5" aria-hidden="true" />
                                </button>
                              </div>

                              <span className="text-sm font-semibold tabular-nums text-[#1C1512]">
                                {formatRupiah(lineSubtotal)}
                              </span>
                            </div>
                          </div>
                        </li>
                      );
                    })}
                  </ul>
                </div>
              )}
            </div>

            {items.length > 0 && (
              <div className="border-t border-[#1C1512]/10 bg-[#F3ECE2]/65 px-5 py-5 sm:px-6">
                <div className="space-y-1.5 text-sm">
                  <div className="flex items-center justify-between text-[#5A4C43]">
                    <span>Subtotal ({totalItems} item)</span>
                    <span className="tabular-nums font-medium">
                      {formatRupiah(subtotal)}
                    </span>
                  </div>
                  <div className="flex items-center justify-between text-base font-semibold text-[#1C1512]">
                    <span>Total Pembayaran</span>
                    <span className="tabular-nums">{formatRupiah(subtotal)}</span>
                  </div>
                  <p className="text-xs text-[#66584E]">
                    {businessConfig.catatanHarga}
                  </p>
                </div>

                <button
                  type="button"
                  onClick={() => setStep('checkout')}
                  className="mt-4 flex w-full items-center justify-center rounded-lg bg-[#4A2E1F] px-5 py-3 text-sm font-semibold text-[#FCFAF7] transition-colors hover:bg-[#352015] active:scale-[0.99] min-h-[46px] cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#4A2E1F] focus-visible:ring-offset-2"
                >
                  Lanjut ke Formulir Pemesanan
                </button>
              </div>
            )}
          </>
        )}

        {/* STEP 2: FORMULIR PEMESANAN */}
        {step === 'checkout' && (
          <form
            onSubmit={handleSubmitOrder}
            noValidate
            className="flex flex-1 flex-col overflow-hidden"
          >
            <div className="flex-1 space-y-5 overflow-y-auto px-5 py-5 sm:px-6">
              {/* Nama Pelanggan */}
              <div>
                <label
                  htmlFor="nama-pelanggan"
                  className="block text-sm font-medium text-[#1C1512]"
                >
                  Nama Pelanggan <span className="text-[#9E2A2B]">*</span>
                </label>
                <input
                  id="nama-pelanggan"
                  type="text"
                  autoComplete="name"
                  value={formData.namaPelanggan}
                  onChange={(e) => handleFieldChange('namaPelanggan', e.target.value)}
                  placeholder="Masukkan nama lengkap Anda"
                  aria-invalid={Boolean(errors.namaPelanggan)}
                  aria-describedby={errors.namaPelanggan ? 'err-nama' : undefined}
                  className={`mt-1.5 w-full rounded-lg border bg-[#FFFFFF] px-3.5 py-2.5 text-sm text-[#1C1512] placeholder:text-[#8C7A6E] transition-colors focus:outline-none focus:ring-2 min-h-[44px] ${
                    errors.namaPelanggan
                      ? 'border-[#9E2A2B] focus:border-[#9E2A2B] focus:ring-[#9E2A2B]/20'
                      : 'border-[#1C1512]/20 focus:border-[#4A2E1F] focus:ring-[#4A2E1F]/20'
                  }`}
                />
                {errors.namaPelanggan && (
                  <p
                    id="err-nama"
                    role="alert"
                    className="mt-1.5 flex items-center gap-1.5 text-xs font-medium text-[#9E2A2B]"
                  >
                    <AlertCircle className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                    <span>{errors.namaPelanggan}</span>
                  </p>
                )}
              </div>

              {/* Nomor WhatsApp */}
              <div>
                <label
                  htmlFor="nomor-whatsapp"
                  className="block text-sm font-medium text-[#1C1512]"
                >
                  Nomor WhatsApp <span className="text-[#9E2A2B]">*</span>
                </label>
                <input
                  id="nomor-whatsapp"
                  type="tel"
                  autoComplete="tel"
                  value={formData.nomorWhatsApp}
                  onChange={(e) => handleFieldChange('nomorWhatsApp', e.target.value)}
                  placeholder="Contoh: 081234567890"
                  aria-invalid={Boolean(errors.nomorWhatsApp)}
                  aria-describedby={errors.nomorWhatsApp ? 'err-wa' : undefined}
                  className={`mt-1.5 w-full rounded-lg border bg-[#FFFFFF] px-3.5 py-2.5 text-sm text-[#1C1512] placeholder:text-[#8C7A6E] transition-colors focus:outline-none focus:ring-2 min-h-[44px] ${
                    errors.nomorWhatsApp
                      ? 'border-[#9E2A2B] focus:border-[#9E2A2B] focus:ring-[#9E2A2B]/20'
                      : 'border-[#1C1512]/20 focus:border-[#4A2E1F] focus:ring-[#4A2E1F]/20'
                  }`}
                />
                {errors.nomorWhatsApp && (
                  <p
                    id="err-wa"
                    role="alert"
                    className="mt-1.5 flex items-center gap-1.5 text-xs font-medium text-[#9E2A2B]"
                  >
                    <AlertCircle className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                    <span>{errors.nomorWhatsApp}</span>
                  </p>
                )}
              </div>

              {/* Metode Pemesanan */}
              <fieldset>
                <legend className="block text-sm font-medium text-[#1C1512]">
                  Metode Pemesanan <span className="text-[#9E2A2B]">*</span>
                </legend>
                <div className="mt-2 space-y-2">
                  {ORDER_METHODS.map((option) => {
                    const selected = formData.metodePemesanan === option.value;
                    return (
                      <label
                        key={option.value}
                        className={`flex cursor-pointer items-start gap-3 rounded-lg border p-3.5 transition-colors ${
                          selected
                            ? 'border-[#4A2E1F] bg-[#F3ECE2]/80'
                            : 'border-[#1C1512]/15 bg-[#FFFFFF] hover:border-[#4A2E1F]/40'
                        }`}
                      >
                        <input
                          type="radio"
                          name="metodePemesanan"
                          value={option.value}
                          checked={selected}
                          onChange={() =>
                            handleFieldChange('metodePemesanan', option.value)
                          }
                          className="mt-0.5 h-4 w-4 accent-[#4A2E1F]"
                        />
                        <div className="text-sm">
                          <span className="font-medium text-[#1C1512]">
                            {option.label}
                          </span>
                          <p className="mt-0.5 text-xs text-[#66584E]">
                            {option.hint}
                          </p>
                        </div>
                      </label>
                    );
                  })}
                </div>
              </fieldset>

              {/* Alamat Pengantaran (khusus Delivery) */}
              {formData.metodePemesanan === 'delivery' && (
                <div>
                  <label
                    htmlFor="alamat-pengantaran"
                    className="block text-sm font-medium text-[#1C1512]"
                  >
                    Alamat Pengantaran <span className="text-[#9E2A2B]">*</span>
                  </label>
                  <textarea
                    id="alamat-pengantaran"
                    rows={3}
                    value={formData.alamatPengantaran}
                    onChange={(e) =>
                      handleFieldChange('alamatPengantaran', e.target.value)
                    }
                    placeholder="Tuliskan alamat lengkap, patokan lokasi, dan area pengantaran..."
                    aria-invalid={Boolean(errors.alamatPengantaran)}
                    aria-describedby={
                      errors.alamatPengantaran ? 'err-alamat' : undefined
                    }
                    className={`mt-1.5 w-full rounded-lg border bg-[#FFFFFF] px-3.5 py-2.5 text-sm text-[#1C1512] placeholder:text-[#8C7A6E] transition-colors focus:outline-none focus:ring-2 ${
                      errors.alamatPengantaran
                        ? 'border-[#9E2A2B] focus:border-[#9E2A2B] focus:ring-[#9E2A2B]/20'
                        : 'border-[#1C1512]/20 focus:border-[#4A2E1F] focus:ring-[#4A2E1F]/20'
                    }`}
                  />
                  {errors.alamatPengantaran && (
                    <p
                      id="err-alamat"
                      role="alert"
                      className="mt-1.5 flex items-center gap-1.5 text-xs font-medium text-[#9E2A2B]"
                    >
                      <AlertCircle className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                      <span>{errors.alamatPengantaran}</span>
                    </p>
                  )}
                </div>
              )}

              {/* Catatan Tambahan */}
              <div>
                <label
                  htmlFor="catatan-tambahan"
                  className="block text-sm font-medium text-[#1C1512]"
                >
                  Catatan Tambahan{' '}
                  <span className="font-normal text-[#7A6A5F]">(Opsional)</span>
                </label>
                <textarea
                  id="catatan-tambahan"
                  rows={2}
                  value={formData.catatanTambahan}
                  onChange={(e) =>
                    handleFieldChange('catatanTambahan', e.target.value)
                  }
                  placeholder="Contoh: sedikit es, kurang manis, atau permintaan lainnya"
                  className="mt-1.5 w-full rounded-lg border border-[#1C1512]/20 bg-[#FFFFFF] px-3.5 py-2.5 text-sm text-[#1C1512] placeholder:text-[#8C7A6E] transition-colors focus:border-[#4A2E1F] focus:outline-none focus:ring-2 focus:ring-[#4A2E1F]/20"
                />
              </div>

              {/* Ringkasan Pesanan */}
              <div className="border-t border-[#1C1512]/10 pt-5">
                <h3 className="text-sm font-semibold text-[#1C1512]">
                  Ringkasan Pesanan
                </h3>
                <ul className="mt-3 space-y-2 text-sm">
                  {items.map((entry) => (
                    <li
                      key={entry.menu.id}
                      className="flex items-start justify-between gap-3 text-[#5A4C43]"
                    >
                      <span>
                        <span className="font-medium text-[#1C1512]">
                          {entry.quantity}x
                        </span>{' '}
                        {entry.menu.nama_menu}{' '}
                        <span className="text-xs text-[#7A6A5F]">
                          ({formatRupiah(entry.menu.harga)})
                        </span>
                      </span>
                      <span className="tabular-nums font-medium text-[#1C1512] shrink-0">
                        {formatRupiah(entry.menu.harga * entry.quantity)}
                      </span>
                    </li>
                  ))}
                </ul>

                <div className="mt-4 flex items-center justify-between border-t border-[#1C1512]/10 pt-3 text-base font-semibold text-[#1C1512]">
                  <span>Total Pembayaran</span>
                  <span className="tabular-nums">{formatRupiah(subtotal)}</span>
                </div>
                <p className="mt-1 text-xs text-[#66584E]">
                  {businessConfig.catatanHarga}
                </p>
              </div>
            </div>

            {/* Submit Bar */}
            <div className="border-t border-[#1C1512]/10 bg-[#F3ECE2]/65 px-5 py-4 sm:px-6">
              <button
                type="submit"
                className="flex w-full items-center justify-center gap-2 rounded-lg bg-[#4A2E1F] px-5 py-3 text-sm font-semibold text-[#FCFAF7] transition-colors hover:bg-[#352015] active:scale-[0.99] min-h-[46px] cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#4A2E1F] focus-visible:ring-offset-2"
              >
                <span>Konfirmasi Pesanan</span>
              </button>
            </div>
          </form>
        )}

        {/* STEP 3: KONFIRMASI & PENGIRIMAN WHATSAPP */}
        {step === 'confirmation' && (
          <>
            <div className="flex-1 space-y-5 overflow-y-auto px-5 py-5 sm:px-6">
              <div>
                <p className="text-xs font-medium text-[#4A2E1F]">
                  Siap Dikirim via WhatsApp
                </p>
                <h3 className="mt-1 font-display text-xl font-semibold text-[#1C1512]">
                  Ringkasan Pesanan Anda
                </h3>
                <p className="mt-1.5 text-sm leading-relaxed text-[#66584E]">
                  Periksa kembali detail pesanan di bawah ini, lalu tekan tombol kirim untuk meneruskan pesanan ke WhatsApp {businessConfig.namaBisnis}.
                </p>
              </div>

              {/* Detail Metode & Total */}
              <div className="grid grid-cols-2 gap-4 border-y border-[#1C1512]/10 py-4 text-sm">
                <div>
                  <p className="text-xs text-[#7A6A5F]">Metode Pemesanan</p>
                  <p className="mt-0.5 font-medium text-[#1C1512]">
                    {ORDER_METHOD_LABELS[formData.metodePemesanan]}
                  </p>
                </div>
                <div>
                  <p className="text-xs text-[#7A6A5F]">Total Pembayaran</p>
                  <p className="mt-0.5 font-semibold tabular-nums text-[#1C1512]">
                    {formatRupiah(confirmedTotal)}
                  </p>
                </div>
              </div>

              {/* Notice jika nomor WA bisnis masih placeholder */}
              {!isConfigured && (
                <div className="flex items-start gap-2.5 rounded-lg border border-[#4A2E1F]/20 bg-[#F3ECE2] p-3.5 text-xs leading-relaxed text-[#4A2E1F]">
                  <Info className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />
                  <div>
                    <p className="font-semibold">
                      Nomor WhatsApp bisnis masih menggunakan placeholder ({PLACEHOLDER_WHATSAPP}).
                    </p>
                    <p className="mt-1 text-[#5A4C43]">
                      Atur nomor resmi melalui variabel lingkungan{' '}
                      <code className="font-mono text-[#1C1512]">VITE_WHATSAPP_NUMBER</code>{' '}
                      atau file <code className="font-mono text-[#1C1512]">src/config/business.ts</code>. Anda tetap dapat menyalin pesan atau membuka WhatsApp untuk memilih kontak tujuan.
                    </p>
                  </div>
                </div>
              )}

              {/* Pratinjau Format Pesan WhatsApp */}
              <div>
                <div className="flex items-center justify-between">
                  <span className="text-xs font-medium text-[#7A6A5F]">
                    Format Pesan Otomatis
                  </span>
                  <button
                    type="button"
                    onClick={handleCopyMessage}
                    className="inline-flex items-center gap-1.5 text-xs font-medium text-[#4A2E1F] hover:text-[#1C1512] cursor-pointer"
                  >
                    {copied ? (
                      <>
                        <Check className="h-3.5 w-3.5" aria-hidden="true" />
                        <span>Tersalin</span>
                      </>
                    ) : (
                      <>
                        <Copy className="h-3.5 w-3.5" aria-hidden="true" />
                        <span>Salin Pesan</span>
                      </>
                    )}
                  </button>
                </div>
                <pre className="mt-2 whitespace-pre-wrap rounded-lg border border-[#1C1512]/10 bg-[#FFFFFF] p-4 font-sans text-xs leading-relaxed text-[#1C1512]">
                  {confirmedMessage}
                </pre>
              </div>
            </div>

            <div className="space-y-2.5 border-t border-[#1C1512]/10 bg-[#F3ECE2]/65 px-5 py-4 sm:px-6">
              <a
                href={whatsAppUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="flex w-full items-center justify-center gap-2 rounded-lg bg-[#256D43] px-5 py-3 text-sm font-semibold text-[#FFFFFF] transition-colors hover:bg-[#1D5735] min-h-[46px] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#256D43] focus-visible:ring-offset-2"
              >
                <MessageCircle className="h-4 w-4" aria-hidden="true" />
                <span>Kirim Pesanan via WhatsApp</span>
              </a>

              <button
                type="button"
                onClick={handleFinishAndReset}
                className="flex w-full items-center justify-center rounded-lg border border-[#1C1512]/15 bg-[#FCFAF7] px-5 py-2.5 text-sm font-medium text-[#1C1512] transition-colors hover:bg-[#EFE7DA] min-h-[42px] cursor-pointer"
              >
                Selesai &amp; Kosongkan Keranjang
              </button>
            </div>
          </>
        )}
      </div>
    </div>
  );
}
