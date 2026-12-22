'use client';

import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import type { CartItem } from '@/lib/types';

type CartState = {
  items: CartItem[];
  addItem: (item: CartItem) => void;
  removeItem: (id: string, size?: string, color?: string) => void;
  updateQuantity: (id: string, quantity: number, size?: string, color?: string) => void;
  clearCart: () => void;
  getCartTotal: () => number;
  getCartCount: () => number;
};

const isSameLine = (item: CartItem, id: string, size?: string, color?: string) =>
  item.id === id && item.size === size && item.color === color;

export const useCartStore = create<CartState>()(
  persist(
    (set, get) => ({
      items: [],
      addItem: (item) =>
        set((state) => {
          const existing = state.items.findIndex((line) => isSameLine(line, item.id, item.size, item.color));
          return existing >= 0
            ? {
                items: state.items.map((line, index) =>
                  index === existing ? { ...line, quantity: line.quantity + item.quantity } : line,
                ),
              }
            : { items: [...state.items, item] };
        }),
      removeItem: (id, size, color) =>
        set((state) => ({ items: state.items.filter((line) => !isSameLine(line, id, size, color)) })),
      updateQuantity: (id, quantity, size, color) =>
        set((state) => ({
          items: state.items.map((line) =>
            isSameLine(line, id, size, color) ? { ...line, quantity } : line,
          ),
        })),
      clearCart: () => set({ items: [] }),
      getCartTotal: () => get().items.reduce((sum, line) => sum + line.price * line.quantity, 0),
      getCartCount: () => get().items.reduce((sum, line) => sum + line.quantity, 0),
    }),
    { name: 'kumoo-cart-storage', version: 1 },
  ),
);
