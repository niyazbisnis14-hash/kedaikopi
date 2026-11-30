import { businessConfig } from '../config/business';
import { CoffeeImage } from './CoffeeImage';

const ABOUT_PILLARS = [
  {
    number: '01.',
    title: 'Identitas Kedai',
    description: `${businessConfig.namaBisnis} merupakan UMKM kedai kopi yang hadir di Jeulingke, Banda Aceh untuk menyajikan ragam minuman kopi pilihan bagi penikmat kopi harian maupun pencinta seduhan manual.`,
  },
  {
    number: '02.',
    title: 'Konsep & Suasana',
    description:
      'Kami mengusung suasana kedai yang bersih, modern, dan hangat—ruang yang nyaman untuk bersantai, berbincang bersama rekan, maupun menemani aktivitas kerja Anda sehari-hari.',
  },
  {
    number: '03.',
    title: 'Komitmen Kualitas',
    description:
      'Setiap cangkir diracik secara teliti saat pesanan masuk dengan takaran yang konsisten, mulai dari ekstraksi espresso, racikan signature gula aren, cold brew, hingga manual brew.',
  },
  {
    number: '04.',
    title: 'Pelayanan Pelanggan',
    description:
      'Kami mengutamakan pelayanan yang ramah, informasi harga yang transparan sudah termasuk PPN, serta kemudahan pemesanan online untuk dinikmati di tempat, dibawa pulang, atau diantar.',
  },
] as const;

export function AboutSection() {
  return (
    <section
      id="tentang"
      className="border-b border-[#1C1512]/10 bg-[#FCFAF7] py-20 sm:py-24"
    >
      <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 gap-10 lg:grid-cols-12 lg:items-stretch lg:gap-12">
          {/* Editorial Coffee Craftsmanship Image */}
          <div className="lg:col-span-5">
            <div className="relative h-80 overflow-hidden rounded-xl bg-[#F3ECE2] sm:h-96 lg:h-full">
              <CoffeeImage
                src={businessConfig.aboutImage}
                alt={`Proses penyeduhan kopi manual di ${businessConfig.namaBisnis}`}
                className="h-full w-full object-cover object-center"
              />
            </div>
          </div>

          {/* Structured Business Profile Content */}
          <div className="flex flex-col justify-between lg:col-span-7">
            <div>
              <p className="text-sm font-medium text-[#66584E]">Tentang Kami</p>
              <h2 className="mt-2 font-display text-3xl font-semibold tracking-tight text-[#1C1512] sm:text-4xl [text-wrap:balance]">
                Ruang Kopi Modern yang Mengutamakan Rasa dan Kenyamanan
              </h2>
              <p className="mt-4 max-w-2xl text-base leading-relaxed text-[#5A4C43]">
                {businessConfig.deskripsiSingkat}
              </p>
            </div>

            <div className="mt-10 grid grid-cols-1 gap-x-8 gap-y-7 border-t border-[#1C1512]/10 pt-8 sm:grid-cols-2">
              {ABOUT_PILLARS.map((pillar) => (
                <div key={pillar.number}>
                  <h3 className="text-base font-semibold text-[#1C1512]">
                    <span className="mr-1.5 font-display text-[#4A2E1F]">
                      {pillar.number}
                    </span>
                    {pillar.title}
                  </h3>
                  <p className="mt-2 text-sm leading-relaxed text-[#66584E]">
                    {pillar.description}
                  </p>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
