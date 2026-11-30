import { useEffect, useState } from 'react';
import { Menu, ShoppingBag, X } from 'lucide-react';
import { businessConfig } from '../config/business';

interface NavbarProps {
  totalItems: number;
  onOpenCart: () => void;
}

const NAV_LINKS = [
  { label: 'Beranda', href: '#beranda' },
  { label: 'Tentang Kami', href: '#tentang' },
  { label: 'Menu Kopi', href: '#menu' },
  { label: 'Lokasi', href: '#lokasi' },
] as const;

export function Navbar({ totalItems, onOpenCart }: NavbarProps) {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);

  useEffect(() => {
    const handleScroll = () => {
      setScrolled(window.scrollY > 16);
    };
    handleScroll();
    window.addEventListener('scroll', handleScroll, { passive: true });
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  useEffect(() => {
    const handleResize = () => {
      if (window.innerWidth >= 768) {
        setMobileMenuOpen(false);
      }
    };
    window.addEventListener('resize', handleResize);
    return () => window.removeEventListener('resize', handleResize);
  }, []);

  const handleNavClick = () => {
    setMobileMenuOpen(false);
  };

  return (
    <header
      className={`sticky top-0 z-40 w-full transition-colors duration-200 ${
        scrolled || mobileMenuOpen
          ? 'bg-[#FCFAF7]/95 backdrop-blur-md border-b border-[#1C1512]/10'
          : 'bg-[#FCFAF7]/90 backdrop-blur-sm border-b border-transparent'
      }`}
    >
      <div className="mx-auto flex h-16 max-w-6xl items-center justify-between gap-8 px-4 sm:px-6 lg:px-8">
        {/* Zone 1: Single-element brand wordmark */}
        <a
          href="#beranda"
          className="font-display text-xl font-semibold tracking-tight text-[#1C1512] whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#4A2E1F] focus-visible:ring-offset-2 rounded-sm"
        >
          {businessConfig.namaBisnis}
        </a>

        {/* Zone 2: Clean single-line navigation links */}
        <nav
          aria-label="Navigasi utama"
          className="hidden md:flex items-center gap-7 text-sm font-medium text-[#5A4C43]"
        >
          {NAV_LINKS.map((link) => (
            <a
              key={link.href}
              href={link.href}
              className="relative py-1 whitespace-nowrap shrink-0 transition-colors duration-150 hover:text-[#1C1512] after:absolute after:bottom-0 after:left-0 after:h-[1.5px] after:w-0 after:bg-[#4A2E1F] after:transition-all after:duration-200 hover:after:w-full focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#4A2E1F] focus-visible:ring-offset-2 rounded-sm"
            >
              {link.label}
            </a>
          ))}
        </nav>

        {/* Zone 3: Primary action (Keranjang) + mobile hamburger */}
        <div className="flex items-center gap-2 shrink-0">
          <button
            type="button"
            onClick={onOpenCart}
            aria-label={`Buka keranjang belanja, ${totalItems} item`}
            className="inline-flex items-center gap-2 rounded-lg bg-[#4A2E1F] px-4 py-2 text-sm font-medium text-[#FCFAF7] transition-colors duration-150 hover:bg-[#352015] active:scale-[0.98] whitespace-nowrap shrink-0 min-h-[40px] cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#4A2E1F] focus-visible:ring-offset-2"
          >
            <ShoppingBag className="h-4 w-4 shrink-0" aria-hidden="true" />
            <span>Keranjang</span>
            <span
              className="tabular-nums font-semibold text-[#F3ECE2]"
              aria-live="polite"
            >
              ({totalItems})
            </span>
          </button>

          <button
            type="button"
            onClick={() => setMobileMenuOpen((prev) => !prev)}
            aria-label={mobileMenuOpen ? 'Tutup menu navigasi' : 'Buka menu navigasi'}
            aria-expanded={mobileMenuOpen}
            aria-controls="mobile-nav-menu"
            className="inline-flex md:hidden items-center justify-center rounded-lg border border-[#1C1512]/15 bg-[#FCFAF7] p-2.5 text-[#1C1512] transition-colors hover:bg-[#F3ECE2] min-h-[44px] min-w-[44px] cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#4A2E1F]"
          >
            {mobileMenuOpen ? (
              <X className="h-5 w-5" aria-hidden="true" />
            ) : (
              <Menu className="h-5 w-5" aria-hidden="true" />
            )}
          </button>
        </div>
      </div>

      {/* Mobile Navigation Panel */}
      {mobileMenuOpen && (
        <nav
          id="mobile-nav-menu"
          aria-label="Navigasi seluler"
          className="md:hidden border-t border-[#1C1512]/10 bg-[#FCFAF7] px-4 py-4 sm:px-6"
        >
          <div className="flex flex-col space-y-1">
            {NAV_LINKS.map((link) => (
              <a
                key={link.href}
                href={link.href}
                onClick={handleNavClick}
                className="flex items-center rounded-lg px-3 py-3 text-base font-medium text-[#1C1512] transition-colors hover:bg-[#F3ECE2] min-h-[44px]"
              >
                {link.label}
              </a>
            ))}
            <button
              type="button"
              onClick={() => {
                setMobileMenuOpen(false);
                onOpenCart();
              }}
              className="mt-2 flex items-center justify-between rounded-lg bg-[#F3ECE2] px-3 py-3 text-base font-medium text-[#4A2E1F] transition-colors hover:bg-[#E7DDD0] min-h-[44px] cursor-pointer"
            >
              <span>Keranjang Belanja</span>
              <span className="tabular-nums font-semibold">{totalItems} item</span>
            </button>
          </div>
        </nav>
      )}
    </header>
  );
}
