import { createContext } from 'react';
import type { CartItem, Product } from '../types';
export interface CartContextValue { items: CartItem[]; itemCount: number; subtotal: number; authenticated: boolean; authChecked: boolean; customerName: string; add: (product: Product, quantity?: number) => Promise<void>; update: (id: string | number, quantity: number) => void; remove: (id: string | number) => void; clear: () => void; syncAuthenticatedCart: () => Promise<void>; logout: () => Promise<void>; }
export const CartContext = createContext<CartContextValue | null>(null);
