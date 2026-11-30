import { useCallback, useEffect, useMemo, useState } from 'react';
import { menuData } from '../data/menu';
import { CartItem, MenuItem } from '../types';

const CART_STORAGE_KEY = 'kedai_kopi_cart_v1';

interface StoredCartEntry {
  id: number;
  quantity: number;
}

function loadCartFromStorage(catalog: MenuItem[]): CartItem[] {
  if (typeof window === 'undefined') return [];
  try {
    const raw = window.localStorage.getItem(CART_STORAGE_KEY);
    if (!raw) return [];
    const parsed: unknown = JSON.parse(raw);
    if (!Array.isArray(parsed)) return [];

    const menuMap = new Map(catalog.map((item) => [item.id, item]));
    const hydrated: CartItem[] = [];

    for (const entry of parsed) {
      if (
        entry &&
        typeof entry === 'object' &&
        'id' in entry &&
        'quantity' in entry &&
        typeof (entry as StoredCartEntry).id === 'number' &&
        typeof (entry as StoredCartEntry).quantity === 'number'
      ) {
        const menu = menuMap.get((entry as StoredCartEntry).id);
        const qty = Math.floor((entry as StoredCartEntry).quantity);
        if (menu && qty > 0) {
          hydrated.push({ menu, quantity: qty });
        }
      }
    }

    return hydrated;
  } catch {
    return [];
  }
}

export function useCart(catalog: MenuItem[] = menuData) {
  const [items, setItems] = useState<CartItem[]>(() => loadCartFromStorage(catalog));

  useEffect(() => {
    const menuMap = new Map(catalog.map((item) => [item.id, item]));
    setItems((prev) =>
      prev.map((entry) => {
        const updated = menuMap.get(entry.menu.id);
        if (!updated || updated.harga === entry.menu.harga) return entry;
        return { ...entry, menu: updated };
      })
    );
  }, [catalog]);

  useEffect(() => {
    try {
      const compact: StoredCartEntry[] = items.map((item) => ({
        id: item.menu.id,
        quantity: item.quantity,
      }));
      window.localStorage.setItem(CART_STORAGE_KEY, JSON.stringify(compact));
    } catch {
      // Abaikan jika penyimpanan browser penuh atau dibatasi
    }
  }, [items]);

  const addItem = useCallback((menu: MenuItem) => {
    setItems((prev) => {
      const existingIndex = prev.findIndex((entry) => entry.menu.id === menu.id);
      if (existingIndex !== -1) {
        return prev.map((entry, idx) =>
          idx === existingIndex
            ? { ...entry, quantity: entry.quantity + 1 }
            : entry
        );
      }
      return [...prev, { menu, quantity: 1 }];
    });
  }, []);

  const incrementItem = useCallback((menuId: number) => {
    setItems((prev) =>
      prev.map((entry) =>
        entry.menu.id === menuId
          ? { ...entry, quantity: entry.quantity + 1 }
          : entry
      )
    );
  }, []);

  const decrementItem = useCallback((menuId: number) => {
    setItems((prev) =>
      prev
        .map((entry) =>
          entry.menu.id === menuId
            ? { ...entry, quantity: entry.quantity - 1 }
            : entry
        )
        .filter((entry) => entry.quantity > 0)
    );
  }, []);

  const removeItem = useCallback((menuId: number) => {
    setItems((prev) => prev.filter((entry) => entry.menu.id !== menuId));
  }, []);

  const clearCart = useCallback(() => {
    setItems([]);
  }, []);

  const totalItems = useMemo(
    () => items.reduce((sum, entry) => sum + entry.quantity, 0),
    [items]
  );

  const subtotal = useMemo(
    () => items.reduce((sum, entry) => sum + entry.menu.harga * entry.quantity, 0),
    [items]
  );

  const getItemQuantity = useCallback(
    (menuId: number) => {
      const found = items.find((entry) => entry.menu.id === menuId);
      return found ? found.quantity : 0;
    },
    [items]
  );

  return {
    items,
    totalItems,
    subtotal,
    addItem,
    incrementItem,
    decrementItem,
    removeItem,
    clearCart,
    getItemQuantity,
  };
}
