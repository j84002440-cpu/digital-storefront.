"use client";

import { ArrowLeft, LockKeyhole, ShieldCheck } from "lucide-react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { useCart } from "@/components/cart/cart-provider";

type CheckoutFormProps = {
  storeId: string;
  storeName: string;
  buyerName: string;
  buyerEmail: string;
  checkoutCancelled: boolean;
};

function formatPrice(amount: number) {
  return new Intl.NumberFormat("en-PK", {
    style: "currency",
    currency: "PKR",
    maximumFractionDigits: 2,
  }).format(amount);
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}

export function CheckoutForm({
  storeId,
  storeName,
  buyerName,
  buyerEmail,
  checkoutCancelled,
}: CheckoutFormProps) {
  const router = useRouter();
  const { items, clearStore } = useCart();
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const storeItems = items.filter((item) => item.storeId === storeId);
  const subtotal = storeItems.reduce((sum, item) => sum + item.price, 0);

  async function handleCheckout() {
    setBusy(true);
    setError("");
    try {
      const response = await fetch("/api/checkout", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          storeId,
          productIds: storeItems.map((item) => item.productId),
        }),
      });
      const result: unknown = await response.json();
      if (!response.ok) {
        const message = isRecord(result) && typeof result.error === "string"
          ? result.error
          : "Checkout could not be started. Try again.";
        throw new Error(message);
      }
      if (!isRecord(result) || typeof result.orderId !== "string") {
        throw new Error("Checkout returned an invalid order confirmation.");
      }
      if (typeof result.checkoutUrl === "string") {
        window.location.assign(result.checkoutUrl);
        return;
      }
      clearStore(storeId);
      router.push(`/account/orders?order=${encodeURIComponent(result.orderId)}`);
      router.refresh();
    } catch (checkoutError) {
      setError(checkoutError instanceof Error ? checkoutError.message : "Checkout could not be started. Try again.");
      setBusy(false);
    }
  }

  return (
    <main className="commerce-page">
      <header className="commerce-header">
        <Link href="/" className="commerce-wordmark">Digital Storefront</Link>
        <span className="commerce-secure-label"><LockKeyhole size={15} /> Secure checkout</span>
      </header>
      <section className="commerce-content checkout-content">
        <Link href="/cart" className="commerce-header-link"><ArrowLeft size={16} /> Back to cart</Link>
        <div className="commerce-title">
          <span>CHECKOUT</span>
          <h1>Complete your order</h1>
          <p>Purchasing from <strong>{storeName}</strong>.</p>
        </div>
        {checkoutCancelled && <p className="commerce-notice">Checkout was cancelled. Your cart is still saved.</p>}
        <div className="checkout-grid">
          <section className="checkout-panel">
            <h2>Buyer account</h2>
            <p>Your purchase and download links will be available in your account.</p>
            <div className="checkout-account-row"><span>Name</span><strong>{buyerName}</strong></div>
            <div className="checkout-account-row"><span>Email</span><strong>{buyerEmail}</strong></div>
            <Link href="/account/orders" className="checkout-orders-link">View your purchases</Link>
            <p className="checkout-policy"><ShieldCheck size={17} /> Safepay handles your payment. Digital downloads unlock only after verified payment confirmation.</p>
          </section>
          <section className="checkout-panel checkout-summary">
            <h2>Order summary</h2>
            {storeItems.length ? (
              <>
                <ul>
                  {storeItems.map((item) => (
                    <li key={item.productId}>
                      <span><strong>{item.title}</strong><small>{item.storeName}</small></span>
                      <b>{formatPrice(item.price)}</b>
                    </li>
                  ))}
                </ul>
                <div className="checkout-total"><span>Total</span><strong>{formatPrice(subtotal)}</strong></div>
                {error && <p className="commerce-error" role="alert">{error}</p>}
                <button type="button" className="commerce-primary-button" disabled={busy} onClick={handleCheckout}>
                  {busy ? "Connecting to secure checkout…" : subtotal === 0 ? "Place free order" : "Continue to Safepay"}
                </button>
              </>
            ) : (
              <div className="checkout-empty">
                <p>There are no products from this store in your cart.</p>
                <Link href="/cart">Return to your cart</Link>
              </div>
            )}
          </section>
        </div>
      </section>
    </main>
  );
}
