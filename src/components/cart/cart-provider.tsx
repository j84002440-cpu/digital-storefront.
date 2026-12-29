"use client";

import { createContext, useContext, useSyncExternalStore, type ReactNode } from "react";

export type CartItem = {
  productId: string;
  storeId: string;
  storeName: string;
  storeUsername: string;
  title: string;
  slug: string;
  category: string;
  price: number;
  currency: "PKR";
  coverUrl: string | null;
};

type CartSnapshot = {
  items: CartItem[];
  storageError: string;
};

const STORAGE_KEY = "digital-storefront-cart";
const EMPTY_SNAPSHOT: CartSnapshot = { items: [], storageError: "" };
let snapshot = EMPTY_SNAPSHOT;
let initialized = false;
const subscribers = new Set<() => void>();

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}

function isCartItem(value: unknown): value is CartItem {
  if (!isRecord(value)) return false;
  const item = value;
  return typeof item.productId === "string"
    && typeof item.storeId === "string"
    && typeof item.storeName === "string"
    && typeof item.storeUsername === "string"
    && typeof item.title === "string"
    && typeof item.slug === "string"
    && typeof item.category === "string"
    && typeof item.price === "number"
    && item.currency === "PKR"
    && (typeof item.coverUrl === "string" || item.coverUrl === null);
}

function notify() {
  subscribers.forEach((subscriber) => subscriber());
}

function initializeBrowserCart() {
  if (initialized || typeof window === "undefined") return;
  initialized = true;

  try {
    const savedCart = window.localStorage.getItem(STORAGE_KEY);
    if (!savedCart) return;
    const parsed: unknown = JSON.parse(savedCart);
    if (!Array.isArray(parsed) || !parsed.every(isCartItem)) {
      snapshot = { items: [], storageError: "The saved cart could not be read. Add your products again." };
      return;
    }
    snapshot = { items: parsed, storageError: "" };
  } catch {
    snapshot = { items: [], storageError: "Cart storage is unavailable in this browser." };
  }
}

function getSnapshot() {
  initializeBrowserCart();
  return snapshot;
}

function subscribe(subscriber: () => void) {
  subscribers.add(subscriber);
  return () => subscribers.delete(subscriber);
}

function saveItems(items: CartItem[]) {
  let storageError = "";
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(items));
  } catch {
    storageError = "Your cart is available for this session, but could not be saved in this browser.";
  }
  snapshot = { items, storageError };
  notify();
}

type CartContextValue = CartSnapshot & {
  addItem(item: CartItem): void;
  removeItem(productId: string): void;
  clearStore(storeId: string): void;
};

const CartContext = createContext<CartContextValue | null>(null);

export function CartProvider({ children }: { children: ReactNode }) {
  const current = useSyncExternalStore(subscribe, getSnapshot, () => EMPTY_SNAPSHOT);

  const value: CartContextValue = {
    ...current,
    addItem(item) {
      if (snapshot.items.some((existing) => existing.productId === item.productId)) return;
      saveItems([...snapshot.items, item]);
    },
    removeItem(productId) {
      saveItems(snapshot.items.filter((item) => item.productId !== productId));
    },
    clearStore(storeId) {
      saveItems(snapshot.items.filter((item) => item.storeId !== storeId));
    },
  };

  return <CartContext.Provider value={value}>{children}</CartContext.Provider>;
}

export function useCart() {
  const cart = useContext(CartContext);
  if (!cart) throw new Error("Cart context is missing.");
  return cart;
}

export function CartIndicator() {
  const { items } = useCart();
  return <span className="cart-indicator">{items.length}</span>;
}
