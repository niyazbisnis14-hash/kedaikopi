import { useCallback, useEffect, useMemo, useState } from 'react';
import { menuData } from '../data/menu';
import { MenuItem } from '../types';

const CUSTOM_PRICES_STORAGE_KEY = 'kedai_kopi_custom_prices_v1';

type PriceOverrides = Record<number, number>;

function loadPriceOverrides(): PriceOverrides {
  if (typeof window === 'undefined') return {};
  try {
    const raw = window.localStorage.getItem(CUSTOM_PRICES_STORAGE_KEY);
    if (!raw) return {};
    const parsed: unknown = JSON.parse(raw);
    if (!parsed || typeof parsed !== 'object' || Array.isArray(parsed)) return {};

    const validIds = new Set(menuData.map((item) => item.id));
    const overrides: PriceOverrides = {};

    for (const [key, value] of Object.entries(parsed as Record<string, unknown>)) {
      const id = Number(key);
      const price = Number(value);
      if (
        Number.isInteger(id) &&
        validIds.has(id) &&
        Number.isFinite(price) &&
        price > 0
      ) {
        overrides[id] = Math.round(price);
      }
    }

    return overrides;
  } catch {
    return {};
  }
}

export function useMenuCatalog() {
  const [priceOverrides, setPriceOverrides] = useState<PriceOverrides>(() =>
    loadPriceOverrides()
  );

  useEffect(() => {
    try {
      if (Object.keys(priceOverrides).length === 0) {
        window.localStorage.removeItem(CUSTOM_PRICES_STORAGE_KEY);
      } else {
        window.localStorage.setItem(
          CUSTOM_PRICES_STORAGE_KEY,
          JSON.stringify(priceOverrides)
        );
      }
    } catch {
      // Abaikan jika penyimpanan browser tidak tersedia
    }
  }, [priceOverrides]);

  const menuItems: MenuItem[] = useMemo(
    () =>
      menuData.map((item) => {
        const override = priceOverrides[item.id];
        return override !== undefined ? { ...item, harga: override } : item;
      }),
    [priceOverrides]
  );

  const updatePrice = useCallback((menuId: number, newPrice: number) => {
    const rounded = Math.round(newPrice);
    if (!Number.isFinite(rounded) || rounded <= 0) return;

    const defaultItem = menuData.find((item) => item.id === menuId);
    if (!defaultItem) return;

    setPriceOverrides((prev) => {
      if (rounded === defaultItem.harga) {
        const next = { ...prev };
        delete next[menuId];
        return next;
      }
      return { ...prev, [menuId]: rounded };
    });
  }, []);

  const resetPrices = useCallback(() => {
    setPriceOverrides({});
  }, []);

  const hasCustomPrices = Object.keys(priceOverrides).length > 0;

  return {
    menuItems,
    updatePrice,
    resetPrices,
    hasCustomPrices,
  };
}
