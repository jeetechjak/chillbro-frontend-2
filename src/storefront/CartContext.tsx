import { useEffect, useMemo, useState, type ReactNode } from 'react';
import type { CartItem, Product } from '../types';
import { CartContext } from './cart-context';
import { FALLBACK_PRODUCT_IMAGE } from '../utils/images';

const storageKey = 'chillbro-cart';

const isProduct = (value: unknown): value is Product => {
  if (!value || typeof value !== 'object') return false;
  const product = value as Partial<Product>;
  return product.id !== undefined && typeof product.name === 'string' && Number.isFinite(Number(product.price));
};

const readCart = (): CartItem[] => {
  try {
    const parsed: unknown = JSON.parse(localStorage.getItem(storageKey) || '[]');
    if (!Array.isArray(parsed)) return [];

    return parsed.reduce<CartItem[]>((validItems, value) => {
      if (!value || typeof value !== 'object') return validItems;
      const candidate = value as Partial<CartItem>;
      const quantity = Number(candidate.quantity);
      if (!isProduct(candidate.product) || !Number.isInteger(quantity) || quantity < 1) return validItems;

      validItems.push({
        product: {
          ...candidate.product,
          price: Number(candidate.product.price),
          image: candidate.product.image || FALLBACK_PRODUCT_IMAGE,
          imageAlt: candidate.product.imageAlt || candidate.product.name,
        },
        quantity,
      });
      return validItems;
    }, []);
  } catch {
    return [];
  }
};

export function CartProvider({ children }: { children: ReactNode }) {
  const [items, setItems] = useState<CartItem[]>(readCart);

  useEffect(() => {
    localStorage.setItem(storageKey, JSON.stringify(items));
  }, [items]);

  const value = useMemo(() => ({
    items,
    itemCount: items.reduce((sum, item) => sum + item.quantity, 0),
    subtotal: items.reduce((sum, item) => sum + item.product.price * item.quantity, 0),
    add: (product: Product, quantity = 1) => setItems((current) => {
      const safeQuantity = Math.max(1, Math.floor(quantity));
      const found = current.find((item) => String(item.product.id) === String(product.id));
      return found
        ? current.map((item) => String(item.product.id) === String(product.id) ? { ...item, quantity: item.quantity + safeQuantity } : item)
        : [...current, { product, quantity: safeQuantity }];
    }),
    update: (id: string | number, quantity: number) => setItems((current) => {
      const safeQuantity = Math.floor(quantity);
      return safeQuantity > 0
        ? current.map((item) => String(item.product.id) === String(id) ? { ...item, quantity: safeQuantity } : item)
        : current.filter((item) => String(item.product.id) !== String(id));
    }),
    remove: (id: string | number) => setItems((current) => current.filter((item) => String(item.product.id) !== String(id))),
    clear: () => setItems([]),
  }), [items]);

  return <CartContext.Provider value={value}>{children}</CartContext.Provider>;
}
