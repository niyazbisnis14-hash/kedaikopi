import { Clock, ExternalLink, MapPin } from 'lucide-react';
import { businessConfig } from '../config/business';

export function LocationSection() {
  return (
    <section
      id="lokasi"
      className="bg-[#FCFAF7] py-20 sm:py-24"
    >
      <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 gap-10 lg:grid-cols-12 lg:items-stretch lg:gap-12">
          {/* Address & Visit Information */}
          <div className="flex flex-col justify-between lg:col-span-5">
            <div>
              <p className="text-sm font-medium text-[#66584E]">Lokasi Usaha</p>
              <h2 className="mt-2 font-display text-3xl font-semibold tracking-tight text-[#1C1512] sm:text-4xl [text-wrap:balance]">
                Kunjungi {businessConfig.namaBisnis} di Jeulingke
              </h2>
              <p className="mt-4 text-base leading-relaxed text-[#5A4C43]">
                Temukan kami di kawasan Jeulingke, Banda Aceh. Anda dapat menikmati kopi langsung di tempat, mengambil pesanan takeaway, atau memesan pengantaran melalui formulir pemesanan online kami.
              </p>

              <div className="mt-8 space-y-5 border-t border-[#1C1512]/10 pt-6">
                <div>
                  <p className="text-xs font-medium text-[#7A6A5F]">Alamat Wilayah</p>
                  <p className="mt-1 flex items-start gap-2 text-base font-medium text-[#1C1512]">
                    <MapPin
                      className="mt-1 h-4 w-4 shrink-0 text-[#4A2E1F]"
                      aria-hidden="true"
                    />
                    <span>{businessConfig.lokasi}</span>
                  </p>
                </div>

                <div>
                  <p className="text-xs font-medium text-[#7A6A5F]">Jam Operasional</p>
                  <p className="mt-1 flex items-center gap-2 text-base font-medium tabular-nums text-[#1C1512]">
                    <Clock
                      className="h-4 w-4 shrink-0 text-[#4A2E1F]"
                      aria-hidden="true"
                    />
                    <span>{businessConfig.jamOperasional}</span>
                  </p>
                </div>

                <div>
                  <p className="text-xs font-medium text-[#7A6A5F]">Layanan Tersedia</p>
                  <p className="mt-1 text-sm text-[#5A4C43]">
                    Makan di tempat (Dine-in) <span aria-hidden="true">·</span> Ambil di tempat (Takeaway) <span aria-hidden="true">·</span> Diantar (Delivery)
                  </p>
                </div>
              </div>
            </div>

            <div className="mt-8 pt-2">
              <a
                href={businessConfig.googleMapsUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center justify-center gap-2 rounded-lg bg-[#4A2E1F] px-6 py-3 text-sm font-semibold text-[#FCFAF7] transition-colors duration-150 hover:bg-[#352015] active:scale-[0.98] whitespace-nowrap shrink-0 min-h-[44px] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#4A2E1F] focus-visible:ring-offset-2"
              >
                <span>Lihat Lokasi</span>
                <ExternalLink className="h-4 w-4" aria-hidden="true" />
              </a>
            </div>
          </div>

          {/* Embedded Google Map for Jeulingke, Banda Aceh */}
          <div className="lg:col-span-7">
            <div className="h-80 w-full overflow-hidden rounded-xl border border-[#1C1512]/10 bg-[#F3ECE2] sm:h-96 lg:h-full lg:min-h-[380px]">
              <iframe
                title={`Peta lokasi ${businessConfig.namaBisnis} di ${businessConfig.lokasi}`}
                src={businessConfig.googleMapsEmbedUrl}
                className="h-full w-full border-0"
                loading="lazy"
                referrerPolicy="no-referrer-when-downgrade"
                allowFullScreen
              />
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
