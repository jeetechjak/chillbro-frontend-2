import { useCallback, useEffect, useMemo, useState, type ReactNode } from 'react';
import type { CartItem, Product } from '../types';
import { apiRequest } from '../config/api';
import { mapProduct } from '../utils/product';
import { FALLBACK_PRODUCT_IMAGE } from '../utils/images';
import { CartContext } from './cart-context';

// v2 invalidates guest carts saved before commission changed from a fixed
// amount to a percentage, preventing stale customer prices from being shown.
const storageKey = 'chillbro-guest-cart-v2';
type CartResponse = { data: Record<string, unknown>[] };
const isProduct = (value: unknown): value is Product => Boolean(value && typeof value === 'object' && (value as Product).id !== undefined && typeof (value as Product).name === 'string');
const readCart = (): CartItem[] => { try { const value: unknown = JSON.parse(localStorage.getItem(storageKey) || '[]'); return Array.isArray(value) ? value.reduce<CartItem[]>((all, item) => { const candidate = item as Partial<CartItem>; const quantity = Number(candidate.quantity); if (isProduct(candidate.product) && Number.isInteger(quantity) && quantity > 0) all.push({ product: { ...candidate.product, price: Number(candidate.product.price), image: candidate.product.image || FALLBACK_PRODUCT_IMAGE, imageAlt: candidate.product.imageAlt || candidate.product.name }, quantity }); return all; }, []) : []; } catch { return []; } };
const apiItems = (response: CartResponse) => response.data.map((item) => ({ product: mapProduct(item), quantity: Number(item.quantity) }));

export function CartProvider({ children }: { children: ReactNode }) {
  const [items, setItems] = useState<CartItem[]>(readCart);
  const [authenticated, setAuthenticated] = useState(false);
  const [authChecked, setAuthChecked] = useState(false);
  const syncAuthenticatedCart = useCallback(async () => {
    try {
      await apiRequest('/api/auth/me');
      const guest = readCart().map((item) => ({ product_id: String(item.product.id), quantity: item.quantity }));
      const response = guest.length ? await apiRequest<CartResponse>('/api/cart/merge', { method: 'POST', body: JSON.stringify({ items: guest }) }) : await apiRequest<CartResponse>('/api/cart');
      setItems(apiItems(response)); setAuthenticated(true); localStorage.removeItem(storageKey);
    } catch { setAuthenticated(false); } finally { setAuthChecked(true); }
  }, []);
  useEffect(() => { void syncAuthenticatedCart(); }, [syncAuthenticatedCart]);
  useEffect(() => { if (!authenticated) localStorage.setItem(storageKey, JSON.stringify(items)); }, [items, authenticated]);
  const refresh = (response: CartResponse) => setItems(apiItems(response));
  const logout = useCallback(async () => {
    try { await apiRequest('/api/auth/logout', { method: 'POST' }); }
    finally { setAuthenticated(false); setItems(readCart()); }
  }, []);
  const value = useMemo(() => ({
    items, itemCount: items.reduce((sum, item) => sum + item.quantity, 0), subtotal: items.reduce((sum, item) => sum + item.product.price * item.quantity, 0), authenticated, authChecked,
    add: (product: Product, quantity = 1) => { const safe = Math.max(1, Math.floor(quantity)); if (authenticated) { const current = items.find((item) => String(item.product.id) === String(product.id)); void apiRequest<CartResponse>('/api/cart/items', { method: 'PUT', body: JSON.stringify({ product_id: String(product.id), quantity: (current?.quantity || 0) + safe }) }).then(refresh); } else setItems((current) => { const found = current.find((item) => String(item.product.id) === String(product.id)); return found ? current.map((item) => String(item.product.id) === String(product.id) ? { ...item, quantity: item.quantity + safe } : item) : [...current, { product, quantity: safe }]; }); },
    update: (id: string | number, quantity: number) => { const safe = Math.floor(quantity); if (authenticated) { const request = safe > 0 ? apiRequest<CartResponse>('/api/cart/items', { method: 'PUT', body: JSON.stringify({ product_id: String(id), quantity: safe }) }) : apiRequest<CartResponse>(`/api/cart/items/${encodeURIComponent(String(id))}`, { method: 'DELETE' }); void request.then(refresh); } else setItems((current) => safe > 0 ? current.map((item) => String(item.product.id) === String(id) ? { ...item, quantity: safe } : item) : current.filter((item) => String(item.product.id) !== String(id))); },
    remove: (id: string | number) => { if (authenticated) void apiRequest<CartResponse>(`/api/cart/items/${encodeURIComponent(String(id))}`, { method: 'DELETE' }).then(refresh); else setItems((current) => current.filter((item) => String(item.product.id) !== String(id))); },
    clear: () => setItems([]), syncAuthenticatedCart, logout,
  }), [items, authenticated, authChecked, syncAuthenticatedCart, logout]);
  return <CartContext.Provider value={value}>{children}</CartContext.Provider>;
}
