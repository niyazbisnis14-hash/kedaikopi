import { useCallback, useEffect, useRef, useState } from 'react';
import { Check, ShoppingBag } from 'lucide-react';
import { AboutSection } from './components/AboutSection';
import { CartCheckoutDrawer, DrawerStep } from './components/CartCheckoutDrawer';
import { ChatWidget } from './components/ChatWidget';
import { Footer } from './components/Footer';
import { HeroSection } from './components/HeroSection';
import { LocationSection } from './components/LocationSection';
import { MenuCatalog } from './components/MenuCatalog';
import { Navbar } from './components/Navbar';
import { useCart } from './hooks/useCart';
import { useMenuCatalog } from './hooks/useMenuCatalog';
import { MenuItem } from './types';
import { formatRupiah } from './utils/format';

export default function App() {
  const { menuItems, updatePrice, resetPrices, hasCustomPrices } = useMenuCatalog();

  const {
    items,
    totalItems,
    subtotal,
    addItem,
    incrementItem,
    decrementItem,
    removeItem,
    clearCart,
    getItemQuantity,
  } = useCart(menuItems);

  const [drawerOpen, setDrawerOpen] = useState(false);
  const [drawerStep, setDrawerStep] = useState<DrawerStep>('cart');
  const [toastMessage, setToastMessage] = useState<string | null>(null);
  const toastTimerRef = useRef<number | null>(null);

  useEffect(() => {
    return () => {
      if (toastTimerRef.current !== null) {
        window.clearTimeout(toastTimerRef.current);
      }
    };
  }, []);

  const showToast = useCallback((message: string) => {
    setToastMessage(message);
    if (toastTimerRef.current !== null) {
      window.clearTimeout(toastTimerRef.current);
    }
    toastTimerRef.current = window.setTimeout(() => {
      setToastMessage(null);
    }, 2600);
  }, []);

  const handleAddItem = useCallback(
    (menu: MenuItem) => {
      addItem(menu);
      showToast(`${menu.nama_menu} ditambahkan ke keranjang`);
    },
    [addItem, showToast]
  );

  const handleUpdatePrice = useCallback(
    (menuId: number, newPrice: number) => {
      const target = menuItems.find((item) => item.id === menuId);
      updatePrice(menuId, newPrice);
      if (target) {
        showToast(`Harga ${target.nama_menu} diubah menjadi ${formatRupiah(newPrice)}`);
      }
    },
    [menuItems, updatePrice, showToast]
  );

  const handleResetPrices = useCallback(() => {
    resetPrices();
    showToast('Seluruh harga dikembalikan ke harga awal');
  }, [resetPrices, showToast]);

  const handleOpenCart = useCallback(() => {
    setDrawerStep('cart');
    setDrawerOpen(true);
  }, []);

  const handleOrderNow = useCallback(() => {
    if (totalItems > 0) {
      setDrawerStep('checkout');
      setDrawerOpen(true);
    } else {
      const menuSection = document.getElementById('menu');
      if (menuSection) {
        menuSection.scrollIntoView({ behavior: 'smooth' });
      }
      showToast('Pilih menu kopi terlebih dahulu untuk mulai memesan');
    }
  }, [totalItems, showToast]);

  return (
    <div className="flex min-h-screen flex-col bg-[#FCFAF7] text-[#1C1512]">
      <Navbar totalItems={totalItems} onOpenCart={handleOpenCart} />

      <main className="flex-1">
        <HeroSection totalItems={totalItems} onOrderNow={handleOrderNow} />

        <AboutSection />

        <MenuCatalog
          menuItems={menuItems}
          onUpdatePrice={handleUpdatePrice}
          onResetPrices={handleResetPrices}
          hasCustomPrices={hasCustomPrices}
          onAddItem={handleAddItem}
          onIncrementItem={incrementItem}
          onDecrementItem={decrementItem}
          getItemQuantity={getItemQuantity}
          onOpenCart={handleOpenCart}
          totalItems={totalItems}
        />

        <LocationSection />
      </main>

      <Footer onOpenCart={handleOpenCart} />

      <CartCheckoutDrawer
        isOpen={drawerOpen}
        initialStep={drawerStep}
        onClose={() => setDrawerOpen(false)}
        items={items}
        totalItems={totalItems}
        subtotal={subtotal}
        onIncrementItem={incrementItem}
        onDecrementItem={decrementItem}
        onRemoveItem={removeItem}
        onClearCart={clearCart}
      />

      <ChatWidget
        hidden={drawerOpen}
        menuItems={menuItems}
        onAddMenuItem={handleAddItem}
        getItemQuantity={getItemQuantity}
        onOpenCart={handleOpenCart}
        totalCartItems={totalItems}
      />

      {/* Non-intrusive Add-to-Cart Feedback Toast */}
      {toastMessage && !drawerOpen && (
        <div
          role="status"
          aria-live="polite"
          className="fixed bottom-5 left-5 z-30 flex max-w-[calc(100vw-9.5rem)] items-center gap-3 rounded-lg bg-[#1C1512] px-4 py-3 text-sm text-[#FCFAF7] shadow-lg"
        >
          <Check className="h-4 w-4 shrink-0 text-[#E7DDD0]" aria-hidden="true" />
          <span className="truncate">{toastMessage}</span>
          {totalItems > 0 && (
            <button
              type="button"
              onClick={handleOpenCart}
              className="ml-1 inline-flex items-center gap-1 border-l border-[#FCFAF7]/20 pl-3 text-xs font-semibold text-[#E7DDD0] hover:text-[#FCFAF7] cursor-pointer whitespace-nowrap shrink-0"
            >
              <ShoppingBag className="h-3.5 w-3.5" aria-hidden="true" />
              <span>Lihat ({totalItems})</span>
            </button>
          )}
        </div>
      )}
    </div>
  );
}
