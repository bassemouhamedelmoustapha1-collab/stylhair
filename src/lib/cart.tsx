import { createContext, useContext, useEffect, useMemo, useState, type ReactNode } from 'react';
import { products, type Product } from '../data/site';

export type CartLine = { id: string; qty: number };

type CartContextValue = {
  lines: { product: Product; qty: number }[];
  count: number;
  total: number;
  add: (id: string, qty?: number) => void;
  setQty: (id: string, qty: number) => void;
  remove: (id: string) => void;
  clear: () => void;
};

const STORAGE_KEY = 'styl-hair-panier';
const MAX_QTY = 10;

const CartContext = createContext<CartContextValue | null>(null);

function readStored(): CartLine[] {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    const parsed = raw ? (JSON.parse(raw) as CartLine[]) : [];
    return parsed.filter((l) => products.some((p) => p.id === l.id) && l.qty >= 1 && l.qty <= MAX_QTY);
  } catch {
    return [];
  }
}

/** Panier mémorisé dans le navigateur (localStorage). */
export function CartProvider({ children }: { children: ReactNode }) {
  const [items, setItems] = useState<CartLine[]>(readStored);

  useEffect(() => {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(items));
  }, [items]);

  const value = useMemo<CartContextValue>(() => {
    const lines = items
      .map((l) => ({ product: products.find((p) => p.id === l.id)!, qty: l.qty }))
      .filter((l) => l.product);
    const count = lines.reduce((sum, l) => sum + l.qty, 0);
    const total = lines.reduce((sum, l) => sum + l.product.price * l.qty, 0);

    return {
      lines,
      count,
      total,
      add: (id, qty = 1) =>
        setItems((prev) => {
          const current = prev.find((l) => l.id === id);
          const next = Math.min((current?.qty ?? 0) + qty, MAX_QTY);
          return current
            ? prev.map((l) => (l.id === id ? { ...l, qty: next } : l))
            : [...prev, { id, qty: next }];
        }),
      setQty: (id, qty) =>
        setItems((prev) =>
          qty < 1
            ? prev.filter((l) => l.id !== id)
            : prev.map((l) => (l.id === id ? { ...l, qty: Math.min(qty, MAX_QTY) } : l)),
        ),
      remove: (id) => setItems((prev) => prev.filter((l) => l.id !== id)),
      clear: () => setItems([]),
    };
  }, [items]);

  return <CartContext.Provider value={value}>{children}</CartContext.Provider>;
}

export function useCart(): CartContextValue {
  const ctx = useContext(CartContext);
  if (!ctx) throw new Error('useCart doit être utilisé dans CartProvider');
  return ctx;
}
