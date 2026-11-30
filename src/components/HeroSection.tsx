import { ArrowRight, ShoppingBag } from 'lucide-react';
import { businessConfig } from '../config/business';
import { CoffeeImage } from './CoffeeImage';

interface HeroSectionProps {
  totalItems: number;
  onOrderNow: () => void;
}

export function HeroSection({ totalItems, onOrderNow }: HeroSectionProps) {
  return (
    <section
      id="beranda"
      className="relative overflow-hidden bg-[#1C1512] text-[#FCFAF7]"
    >
      {/* Background Coffee Photography with Measured Scrim */}
      <div className="absolute inset-0">
        <CoffeeImage
          src={businessConfig.heroImage}
          alt={`Suasana bar dan sajian kopi di ${businessConfig.namaBisnis}`}
          loading="eager"
          className="h-full w-full object-cover object-center"
        />
        <div
          className="absolute inset-0 bg-gradient-to-r from-[#1C1512]/90 via-[#1C1512]/72 to-[#1C1512]/35"
          aria-hidden="true"
        />
        <div
          className="absolute inset-0 bg-gradient-to-t from-[#1C1512]/70 via-transparent to-[#1C1512]/25"
          aria-hidden="true"
        />
      </div>

      <div className="relative mx-auto flex min-h-[580px] max-w-6xl flex-col justify-center px-4 py-20 sm:px-6 sm:py-28 lg:min-h-[640px] lg:px-8">
        <div className="max-w-2xl">
          <p className="text-sm font-medium tracking-wide text-[#E7DDD0]">
            {businessConfig.jenisUsaha} <span aria-hidden="true" className="mx-2 opacity-60">·</span> {businessConfig.lokasi}
          </p>

          <h1 className="mt-4 font-display text-[clamp(2.25rem,4.5vw,3.85rem)] font-semibold leading-[1.1] tracking-tight text-[#FCFAF7] [text-wrap:balance]">
            Secangkir Kopi Hangat untuk Setiap Momen Hari Anda
          </h1>

          <p className="mt-5 max-w-xl text-base leading-relaxed text-[#EFE7DA]/90 sm:text-lg">
            Nikmati racikan espresso, kopi susu gula aren, cold brew, hingga seduhan manual brew yang disiapkan segar saat dipesan. Pesan langsung secara online untuk dibawa pulang, dinikmati di tempat, maupun diantar.
          </p>

          <div className="mt-9 flex flex-wrap items-center gap-4">
            <a
              href="#menu"
              className="inline-flex items-center justify-center gap-2 rounded-lg bg-[#FCFAF7] px-6 py-3 text-sm font-semibold text-[#1C1512] transition-all duration-150 hover:bg-[#F3ECE2] active:scale-[0.98] whitespace-nowrap shrink-0 min-h-[44px] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#FCFAF7] focus-visible:ring-offset-2 focus-visible:ring-offset-[#1C1512]"
            >
              <span>Lihat Menu</span>
              <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </a>

            <button
              type="button"
              onClick={onOrderNow}
              className="inline-flex items-center justify-center gap-2 rounded-lg border border-[#FCFAF7]/40 bg-[#1C1512]/40 px-6 py-3 text-sm font-semibold text-[#FCFAF7] backdrop-blur-sm transition-all duration-150 hover:border-[#FCFAF7]/80 hover:bg-[#1C1512]/65 active:scale-[0.98] whitespace-nowrap shrink-0 min-h-[44px] cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#FCFAF7] focus-visible:ring-offset-2 focus-visible:ring-offset-[#1C1512]"
            >
              <ShoppingBag className="h-4 w-4" aria-hidden="true" />
              <span>
                {totalItems > 0 ? `Pesan Sekarang (${totalItems})` : 'Pesan Sekarang'}
              </span>
            </button>
          </div>

          {/* Clean unboxed service overview line */}
          <div className="mt-12 flex flex-wrap items-center gap-x-5 gap-y-2 border-t border-[#FCFAF7]/15 pt-6 text-xs text-[#E7DDD0]/90 sm:text-sm">
            <span>12 Pilihan Menu Kopi</span>
            <span aria-hidden="true" className="opacity-45">·</span>
            <span>Dine-in, Takeaway & Delivery</span>
            <span aria-hidden="true" className="opacity-45">·</span>
            <span>{businessConfig.catatanHarga}</span>
          </div>
        </div>
      </div>
    </section>
  );
}
