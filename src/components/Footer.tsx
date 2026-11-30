import { Clock, MapPin, MessageCircle } from 'lucide-react';
import {
  businessConfig,
  getWhatsAppDisplayLabel,
  isWhatsAppConfigured,
} from '../config/business';

interface FooterProps {
  onOpenCart: () => void;
}

export function Footer({ onOpenCart }: FooterProps) {
  const currentYear = new Date().getFullYear();
  const hasWhatsApp = isWhatsAppConfigured();
  const whatsappContactHref = hasWhatsApp
    ? `https://wa.me/${businessConfig.whatsappNumber.replace(/\D/g, '')}`
    : undefined;

  return (
    <footer className="bg-[#1C1512] text-[#E7DDD0]">
      <div className="mx-auto max-w-6xl px-4 py-14 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 gap-10 md:grid-cols-12">
          {/* Brand Summary */}
          <div className="md:col-span-5">
            <a
              href="#beranda"
              className="font-display text-2xl font-semibold tracking-tight text-[#FCFAF7]"
            >
              {businessConfig.namaBisnis}
            </a>
            <p className="mt-3 max-w-sm text-sm leading-relaxed text-[#C7B8A8]">
              {businessConfig.deskripsiSingkat}
            </p>
            <p className="mt-4 text-xs text-[#A59484]">
              {businessConfig.catatanHarga}
            </p>
          </div>

          {/* Website Navigation */}
          <div className="md:col-span-3">
            <h3 className="text-sm font-semibold text-[#FCFAF7]">Navigasi</h3>
            <ul className="mt-4 space-y-2.5 text-sm text-[#C7B8A8]">
              <li>
                <a
                  href="#beranda"
                  className="transition-colors hover:text-[#FCFAF7]"
                >
                  Beranda
                </a>
              </li>
              <li>
                <a
                  href="#tentang"
                  className="transition-colors hover:text-[#FCFAF7]"
                >
                  Tentang Kami
                </a>
              </li>
              <li>
                <a
                  href="#menu"
                  className="transition-colors hover:text-[#FCFAF7]"
                >
                  Menu Kopi
                </a>
              </li>
              <li>
                <a
                  href="#lokasi"
                  className="transition-colors hover:text-[#FCFAF7]"
                >
                  Lokasi
                </a>
              </li>
              <li>
                <button
                  type="button"
                  onClick={onOpenCart}
                  className="transition-colors hover:text-[#FCFAF7] cursor-pointer"
                >
                  Keranjang
                </button>
              </li>
            </ul>
          </div>

          {/* Location & WhatsApp Contact */}
          <div className="md:col-span-4">
            <h3 className="text-sm font-semibold text-[#FCFAF7]">
              Lokasi &amp; Kontak
            </h3>
            <div className="mt-4 space-y-4 text-sm text-[#C7B8A8]">
              <div className="flex items-start gap-2.5">
                <MapPin
                  className="mt-0.5 h-4 w-4 shrink-0 text-[#C7B8A8]"
                  aria-hidden="true"
                />
                <div>
                  <p>{businessConfig.lokasi}</p>
                  <a
                    href={businessConfig.googleMapsUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="mt-1 inline-block text-xs text-[#FCFAF7] underline underline-offset-4 hover:text-[#E7DDD0]"
                  >
                    Buka di Google Maps
                  </a>
                </div>
              </div>

              <div className="flex items-start gap-2.5">
                <MessageCircle
                  className="mt-0.5 h-4 w-4 shrink-0 text-[#C7B8A8]"
                  aria-hidden="true"
                />
                <div>
                  <p className="text-xs text-[#A59484]">WhatsApp Pemesanan</p>
                  {whatsappContactHref ? (
                    <a
                      href={whatsappContactHref}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="mt-0.5 inline-block text-[#FCFAF7] hover:underline"
                    >
                      {getWhatsAppDisplayLabel()}
                    </a>
                  ) : (
                    <p className="mt-0.5 text-[#E7DDD0]">
                      {getWhatsAppDisplayLabel()}
                    </p>
                  )}
                </div>
              </div>

              <div className="flex items-start gap-2.5">
                <Clock
                  className="mt-0.5 h-4 w-4 shrink-0 text-[#C7B8A8]"
                  aria-hidden="true"
                />
                <div>
                  <p className="text-xs text-[#A59484]">Jam Operasional</p>
                  <p className="mt-0.5 tabular-nums text-[#FCFAF7]">
                    {businessConfig.jamOperasional}
                  </p>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Copyright Row */}
        <div className="mt-12 flex flex-col items-start justify-between gap-3 border-t border-[#FCFAF7]/10 pt-6 text-xs text-[#A59484] sm:flex-row sm:items-center">
          <p>
            &copy; {currentYear} {businessConfig.namaBisnis}. Seluruh hak cipta dilindungi.
          </p>
          <p>{businessConfig.lokasi}</p>
        </div>
      </div>
    </footer>
  );
}
