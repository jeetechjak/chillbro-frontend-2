import { useCallback, useEffect, useMemo, useState, type ReactNode } from 'react';
import type { CartItem, Product } from '../types';
import { apiRequest } from '../config/api';
import { mapProduct } from '../utils/product';
import { CartContext } from './cart-context';

type CartResponse = { data: Record<string, unknown>[] };
const apiItems = (response: CartResponse) => response.data.map((item) => ({ product: mapProduct(item), quantity: Number(item.quantity) }));

export function CartProvider({ children }: { children: ReactNode }) {
  const [items, setItems] = useState<CartItem[]>([]);
  const [authenticated, setAuthenticated] = useState(false);
  const [customerName, setCustomerName] = useState('');
  const [authChecked, setAuthChecked] = useState(false);
  const [loginOpen, setLoginOpen] = useState(false);
  const [loginEmail, setLoginEmail] = useState('');
  const [loginPassword, setLoginPassword] = useState('');
  const [loginError, setLoginError] = useState('');
  const [loginLoading, setLoginLoading] = useState(false);
  const syncAuthenticatedCart = useCallback(async () => {
    try {
      const session = await apiRequest<{ data?: { user?: { fullName?: string } } }>('/api/auth/me');
      const response = await apiRequest<CartResponse>('/api/cart');
      setItems(apiItems(response));
      setAuthenticated(true);
      setCustomerName(session.data?.user?.fullName?.trim() || 'Customer');
    } catch {
      setItems([]);
      setAuthenticated(false);
      setCustomerName('');
    } finally { setAuthChecked(true); }
  }, []);
  useEffect(() => { void syncAuthenticatedCart(); }, [syncAuthenticatedCart]);
  const refresh = (response: CartResponse) => setItems(apiItems(response));
  const logout = useCallback(async () => {
    try { await apiRequest('/api/auth/logout', { method: 'POST' }); }
    finally { setAuthenticated(false); setCustomerName(''); setItems([]); }
  }, []);
  const value = useMemo(() => ({
    items, itemCount: new Set(items.map((item) => String(item.product.id))).size, subtotal: items.reduce((sum, item) => sum + item.product.price * item.quantity, 0), authenticated, authChecked, customerName,
    add: async (product: Product, quantity = 1) => {
      if (!authenticated) {
        setLoginError('');
        setLoginOpen(true);
        return;
      }
      const safe = Math.max(1, Math.floor(quantity));
      const currentQuantity = items.find((item) => String(item.product.id) === String(product.id))?.quantity || 0;
      if (product.status !== 'in_stock' && product.stock !== undefined && currentQuantity + safe > product.stock) {
        throw new Error(`Only ${product.stock} units are currently available.`);
      }
      const existingVendorId = items[0]?.product.vendorId;
      const productVendorId = product.vendorId;
      const isDifferentVendor = existingVendorId !== undefined && productVendorId !== undefined && String(existingVendorId) !== String(productVendorId);
      if (isDifferentVendor) {
        const reset = window.confirm('Your cart contains products from another vendor. Would you like to reset the cart and add this product?');
        if (!reset) return;
        await apiRequest('/api/cart', { method: 'DELETE' });
        const response = await apiRequest<CartResponse>('/api/cart/items', { method: 'PUT', body: JSON.stringify({ product_id: String(product.id), quantity: safe }) });
        refresh(response);
        return;
      }
      const current = items.find((item) => String(item.product.id) === String(product.id));
      const response = await apiRequest<CartResponse>('/api/cart/items', {
        method: 'PUT',
        body: JSON.stringify({ product_id: String(product.id), quantity: (current?.quantity || 0) + safe }),
      });
      refresh(response);
    },
    update: (id: string | number, quantity: number) => { if (!authenticated) return; const safe = Math.floor(quantity); const request = safe > 0 ? apiRequest<CartResponse>('/api/cart/items', { method: 'PUT', body: JSON.stringify({ product_id: String(id), quantity: safe }) }) : apiRequest<CartResponse>(`/api/cart/items/${encodeURIComponent(String(id))}`, { method: 'DELETE' }); void request.then(refresh); },
    remove: (id: string | number) => { if (authenticated) void apiRequest<CartResponse>(`/api/cart/items/${encodeURIComponent(String(id))}`, { method: 'DELETE' }).then(refresh); },
    clear: () => setItems([]), syncAuthenticatedCart, logout,
  }), [items, authenticated, authChecked, customerName, syncAuthenticatedCart, logout]);
  const submitLogin = async (event: React.FormEvent) => {
    event.preventDefault();
    setLoginLoading(true);
    setLoginError('');
    try {
      await apiRequest('/api/auth/login', { method: 'POST', body: JSON.stringify({ email: loginEmail, password: loginPassword, rememberMe: true, portal: 'storefront' }) });
      await syncAuthenticatedCart();
      setLoginOpen(false);
      setLoginPassword('');
      window.location.reload();
    } catch (error) {
      setLoginError(error instanceof Error ? error.message : 'Unable to sign in.');
    } finally {
      setLoginLoading(false);
    }
  };
  return <CartContext.Provider value={value}>{children}{loginOpen && <div className="login-required-overlay" role="dialog" aria-modal="true" aria-labelledby="login-required-title"><form className="auth-card login-required-modal" onSubmit={submitLogin}><button type="button" className="login-required-modal__close" aria-label="Close sign in" onClick={() => setLoginOpen(false)}>×</button><span className="eyebrow">Secure checkout</span><h1 id="login-required-title">Sign in to add to cart</h1><p>Please sign in to your Chillbro customer account before adding products to your cart.</p><label>Email<input type="email" required autoComplete="email" value={loginEmail} onChange={(event) => setLoginEmail(event.target.value)} /></label><label>Password<input type="password" required autoComplete="current-password" value={loginPassword} onChange={(event) => setLoginPassword(event.target.value)} /></label>{loginError && <div className="form-error">{loginError}</div>}<button className="btn btn-wine" type="submit" disabled={loginLoading}>{loginLoading ? 'Signing in…' : 'Sign In'}</button><p className="login-required-modal__signup">New to Chillbro? <a href="/store/signup">Create a customer account</a></p><p><a href="/store/reset-password">Forgot password?</a></p></form></div>}</CartContext.Provider>;
}
