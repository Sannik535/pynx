"use client";

import React, { createContext, useContext, useEffect, useState } from "react";

export interface CartItem {
  id: string;
  name: string;
  color: string;
  size?: string;
  image?: string;
  price: number;
  quantity: number;
  availableStock?: number;
}

interface CartContextType {
  cartItems: CartItem[];
  addToCart: (item: CartItem) => void;
  removeFromCart: (id: string) => void;
  updateQuantity: (id: string, quantity: number) => void;
  clearCart: () => void;
  cartCount: number;
  isReady: boolean;
}

const STORAGE_KEY = "pynx-cart";
const CartContext = createContext<CartContextType | undefined>(undefined);

export function CartProvider({ children }: { children: React.ReactNode }) {
  const [cartItems, setCartItems] = useState<CartItem[]>([]);
  const [isReady, setIsReady] = useState(false);

  useEffect(() => {
    try {
      const stored = localStorage.getItem(STORAGE_KEY);
      if (stored) {
        const parsed: unknown = JSON.parse(stored);
        if (Array.isArray(parsed)) {
          // Loading browser-persisted state is the one-time hydration sync for the cart.
          // eslint-disable-next-line react-hooks/set-state-in-effect
          setCartItems(parsed.filter((item): item is CartItem =>
            item && typeof item.id === "string" &&
            typeof item.name === "string" &&
            typeof item.price === "number" && Number.isFinite(item.price) && item.price >= 0 &&
            Number.isInteger(item.quantity) && item.quantity > 0 && item.quantity <= 20 &&
            (item.availableStock === undefined || (Number.isInteger(item.availableStock) && item.availableStock >= 0))
          ));
        }
      }
    } catch {
      try { localStorage.removeItem(STORAGE_KEY); } catch { /* Storage may be unavailable in private browsing. */ }
    } finally {
      setIsReady(true);
    }
  }, []);

  useEffect(() => {
    if (!isReady) return;
    try { localStorage.setItem(STORAGE_KEY, JSON.stringify(cartItems)); } catch { /* Keep the in-memory cart usable if storage is full or blocked. */ }
  }, [cartItems, isReady]);

  const addToCart = (item: CartItem) => {
    setCartItems((previous) => {
      const existing = previous.find((entry) => entry.id === item.id);
      const maxQuantity = Math.min(20, Math.max(0, item.availableStock ?? 20));
      if (maxQuantity === 0) return previous;
      if (existing) {
        return previous.map((entry) =>
          entry.id === item.id ? { ...entry, quantity: Math.min(maxQuantity, entry.quantity + item.quantity), availableStock: item.availableStock ?? entry.availableStock } : entry
        );
      }
      return [...previous, { ...item, quantity: Math.min(maxQuantity, item.quantity) }];
    });
  };

  const removeFromCart = (id: string) => setCartItems((previous) => previous.filter((item) => item.id !== id));

  const updateQuantity = (id: string, quantity: number) => {
    if (quantity <= 0) {
      removeFromCart(id);
      return;
    }
    setCartItems((previous) => previous.map((item) => item.id === id ? { ...item, quantity: Math.min(quantity, 20, item.availableStock ?? 20) } : item));
  };

  const clearCart = () => setCartItems([]);
  const cartCount = cartItems.reduce((sum, item) => sum + item.quantity, 0);

  return (
    <CartContext.Provider value={{ cartItems, addToCart, removeFromCart, updateQuantity, clearCart, cartCount, isReady }}>
      {children}
    </CartContext.Provider>
  );
}

export function useCart() {
  const context = useContext(CartContext);
  if (!context) throw new Error("useCart must be used within CartProvider");
  return context;
}
