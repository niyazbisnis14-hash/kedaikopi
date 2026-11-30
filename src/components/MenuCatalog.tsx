import { useMemo, useState } from 'react';
import { Minus, Plus, Search, ShoppingBag, X } from 'lucide-react';
import { businessConfig } from '../config/business';
import { MENU_CATEGORIES, menuData } from '../data/menu';
import { MenuCategory, MenuItem } from '../types';
import { formatRupiah } from '../utils/format';
import { CoffeeImage } from './CoffeeImage';

interface MenuCatalogProps {
  onAddItem: (menu: MenuItem) => void;
  onIncrementItem: (menuId: number) => void;
  onDecrementItem: (menuId: number) => void;
  getItemQuantity: (menuId: number) => number;
  onOpenCart: () => void;
  totalItems: number;
}

export function MenuCatalog({
  onAddItem,
  onIncrementItem,
  onDecrementItem,
  getItemQuantity,
  onOpenCart,
  totalItems,
}: MenuCatalogProps) {
  const [selectedCategory, setSelectedCategory] = useState<'Semua' | MenuCategory>('Semua');
  const [searchQuery, setSearchQuery] = useState('');

  const categoryCounts = useMemo(() => {
    const counts: Record<string, number> = { Semua: menuData.length };
    for (const item of menuData) {
      counts[item.kategori] = (counts[item.kategori] ?? 0) + 1;
    }
    return counts;
  }, []);

  const filteredMenu = useMemo(() => {
    const normalizedQuery = searchQuery.trim().toLowerCase();
    return menuData.filter((item) => {
      const matchesCategory =
        selectedCategory === 'Semua' || item.kategori === selectedCategory;
      const matchesQuery =
        !normalizedQuery ||
        item.nama_menu.toLowerCase().includes(normalizedQuery) ||
        item.kategori.toLowerCase().includes(normalizedQuery) ||
        item.kode_menu.toLowerCase().includes(normalizedQuery);
      return matchesCategory && matchesQuery;
    });
  }, [selectedCategory, searchQuery]);

  return (
    <section
      id="menu"
      className="border-b border-[#1C1512]/10 bg-[#F3ECE2]/55 py-20 sm:py-24"
    >
      <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
        {/* Section Header */}
        <div className="flex flex-col gap-6 md:flex-row md:items-end md:justify-between">
          <div className="max-w-2xl">
            <p className="text-sm font-medium text-[#66584E]">Katalog Menu Kopi</p>
            <h2 className="mt-2 font-display text-3xl font-semibold tracking-tight text-[#1C1512] sm:text-4xl [text-wrap:balance]">
              Pilihan Racikan Kopi Kami
            </h2>
            <p className="mt-3 text-sm leading-relaxed text-[#66584E] sm:text-base">
              Pilih kategori minuman favorit Anda dan tambahkan langsung ke keranjang untuk pemesanan online.{' '}
              <span className="font-medium text-[#1C1512]">
                {businessConfig.catatanHarga}
              </span>
            </p>
          </div>

          {totalItems > 0 && (
            <button
              type="button"
              onClick={onOpenCart}
              className="inline-flex items-center justify-center gap-2 self-start rounded-lg border border-[#4A2E1F]/25 bg-[#FCFAF7] px-4 py-2.5 text-sm font-medium text-[#4A2E1F] transition-colors hover:bg-[#4A2E1F] hover:text-[#FCFAF7] whitespace-nowrap shrink-0 min-h-[44px] cursor-pointer md:self-auto"
            >
              <ShoppingBag className="h-4 w-4" aria-hidden="true" />
              <span>Lihat Keranjang ({totalItems})</span>
            </button>
          )}
        </div>

        {/* Filter Controls & Search Bar */}
        <div className="mt-8 flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
          <div
            role="tablist"
            aria-label="Filter kategori menu kopi"
            className="flex items-center gap-1.5 overflow-x-auto pb-1 lg:pb-0"
          >
            {MENU_CATEGORIES.map((category) => {
              const isActive = selectedCategory === category;
              return (
                <button
                  key={category}
                  type="button"
                  role="tab"
                  aria-selected={isActive}
                  onClick={() => setSelectedCategory(category)}
                  className={`inline-flex items-center gap-1.5 rounded-lg px-4 py-2 text-sm font-medium transition-colors duration-150 whitespace-nowrap shrink-0 min-h-[40px] cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#4A2E1F] ${
                    isActive
                      ? 'bg-[#4A2E1F] text-[#FCFAF7]'
                      : 'bg-[#FCFAF7] text-[#5A4C43] border border-[#1C1512]/10 hover:border-[#4A2E1F]/40 hover:text-[#1C1512]'
                  }`}
                >
                  <span>{category}</span>
                  <span
                    className={`tabular-nums text-xs ${
                      isActive ? 'text-[#E7DDD0]' : 'text-[#8C7A6E]'
                    }`}
                  >
                    {categoryCounts[category] ?? 0}
                  </span>
                </button>
              );
            })}
          </div>

          {/* Search Input */}
          <div className="relative w-full lg:w-72 shrink-0">
            <Search
              className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-[#8C7A6E]"
              aria-hidden="true"
            />
            <input
              type="search"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Cari menu kopi..."
              aria-label="Cari menu kopi"
              className="w-full rounded-lg border border-[#1C1512]/15 bg-[#FCFAF7] py-2.5 pl-10 pr-9 text-sm text-[#1C1512] placeholder:text-[#8C7A6E] transition-colors focus:border-[#4A2E1F] focus:outline-none focus:ring-2 focus:ring-[#4A2E1F]/20 min-h-[42px]"
            />
            {searchQuery && (
              <button
                type="button"
                onClick={() => setSearchQuery('')}
                aria-label="Hapus pencarian"
                className="absolute right-2.5 top-1/2 -translate-y-1/2 rounded p-1 text-[#8C7A6E] hover:text-[#1C1512] cursor-pointer"
              >
                <X className="h-4 w-4" aria-hidden="true" />
              </button>
            )}
          </div>
        </div>

        {/* Product Grid */}
        {filteredMenu.length === 0 ? (
          <div className="mt-12 rounded-xl border border-[#1C1512]/10 bg-[#FCFAF7] px-6 py-14 text-center">
            <p className="font-display text-lg font-medium text-[#1C1512]">
              Menu tidak ditemukan
            </p>
            <p className="mt-2 text-sm text-[#66584E]">
              Tidak ada menu kopi yang cocok dengan pencarian &ldquo;{searchQuery}&rdquo;.
            </p>
            <button
              type="button"
              onClick={() => {
                setSelectedCategory('Semua');
                setSearchQuery('');
              }}
              className="mt-5 inline-flex items-center justify-center rounded-lg bg-[#4A2E1F] px-5 py-2.5 text-sm font-medium text-[#FCFAF7] transition-colors hover:bg-[#352015] cursor-pointer"
            >
              Tampilkan Semua Menu
            </button>
          </div>
        ) : (
          <div className="mt-10 grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3 lg:gap-7">
            {filteredMenu.map((item) => {
              const quantityInCart = getItemQuantity(item.id);
              return (
                <article
                  key={item.id}
                  className="group flex flex-col overflow-hidden rounded-xl border border-[#1C1512]/10 bg-[#FCFAF7] transition-transform duration-200 hover:-translate-y-0.5 hover:border-[#4A2E1F]/30"
                >
                  {/* 4:3 Uniform Studio Product Photo */}
                  <div className="relative aspect-[4/3] w-full overflow-hidden bg-[#EFE7DA]">
                    <CoffeeImage
                      src={item.gambar}
                      alt={`${item.nama_menu} — ${item.kategori}`}
                      fallbackTitle={item.nama_menu}
                      className="h-full w-full object-cover object-center transition-transform duration-300 group-hover:scale-[1.03]"
                    />
                  </div>

                  {/* Card Body with Identical Field Order */}
                  <div className="flex flex-1 flex-col p-5">
                    {/* Unboxed Clean Metadata (Zero-Pill Discipline) */}
                    <div className="flex items-center gap-2 text-xs font-medium text-[#7A6A5F]">
                      <span>{item.kategori}</span>
                      <span aria-hidden="true">·</span>
                      <span className="tabular-nums">{item.kode_menu}</span>
                    </div>

                    <h3 className="mt-1.5 font-display text-xl font-semibold tracking-tight text-[#1C1512]">
                      {item.nama_menu}
                    </h3>

                    <p className="mt-2 mb-5 line-clamp-2 text-sm leading-relaxed text-[#66584E]">
                      {item.deskripsi}
                    </p>

                    {/* Aligned Bottom Row: Price + Add to Cart / Quantity Control */}
                    <div className="mt-auto flex items-center justify-between gap-3 border-t border-[#1C1512]/10 pt-4">
                      <div>
                        <p className="text-base font-semibold tabular-nums text-[#1C1512]">
                          {formatRupiah(item.harga)}
                        </p>
                      </div>

                      {quantityInCart === 0 ? (
                        <button
                          type="button"
                          onClick={() => onAddItem(item)}
                          className="inline-flex items-center justify-center gap-1.5 rounded-lg bg-[#4A2E1F] px-3.5 py-2 text-xs font-semibold text-[#FCFAF7] transition-colors duration-150 hover:bg-[#352015] active:scale-[0.98] whitespace-nowrap shrink-0 min-h-[40px] cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#4A2E1F] focus-visible:ring-offset-2"
                        >
                          <Plus className="h-3.5 w-3.5" aria-hidden="true" />
                          <span>Tambah ke Keranjang</span>
                        </button>
                      ) : (
                        <div className="flex items-center gap-1 rounded-lg border border-[#4A2E1F]/25 bg-[#F3ECE2] p-1">
                          <button
                            type="button"
                            onClick={() => onDecrementItem(item.id)}
                            aria-label={`Kurangi jumlah ${item.nama_menu}`}
                            className="inline-flex h-8 w-8 items-center justify-center rounded-md bg-[#FCFAF7] text-[#1C1512] transition-colors hover:bg-[#4A2E1F] hover:text-[#FCFAF7] cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#4A2E1F]"
                          >
                            <Minus className="h-3.5 w-3.5" aria-hidden="true" />
                          </button>
                          <span
                            className="min-w-[2rem] text-center text-sm font-semibold tabular-nums text-[#1C1512]"
                            aria-label={`Jumlah ${item.nama_menu} di keranjang: ${quantityInCart}`}
                          >
                            {quantityInCart}
                          </span>
                          <button
                            type="button"
                            onClick={() => onIncrementItem(item.id)}
                            aria-label={`Tambah jumlah ${item.nama_menu}`}
                            className="inline-flex h-8 w-8 items-center justify-center rounded-md bg-[#4A2E1F] text-[#FCFAF7] transition-colors hover:bg-[#352015] cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#4A2E1F]"
                          >
                            <Plus className="h-3.5 w-3.5" aria-hidden="true" />
                          </button>
                        </div>
                      )}
                    </div>
                  </div>
                </article>
              );
            })}
          </div>
        )}

        {/* Footnote on PPN */}
        <p className="mt-8 text-xs text-[#66584E]">
          Catatan: {businessConfig.catatanHarga} Menampilkan {filteredMenu.length} dari {menuData.length} menu tersedia.
        </p>
      </div>
    </section>
  );
}
