import type { Metadata } from "next";
import Link from "next/link";
import { redirect } from "next/navigation";
import { connection } from "next/server";
import { Suspense } from "react";
import { ShoppingCart } from "lucide-react";
import { createClient } from "@/lib/supabase/server";

export const metadata: Metadata = {
  title: "Orders | Creator Dashboard",
  description: "Review orders for your Digital Storefront.",
};

function formatPrice(amount: number) {
  return new Intl.NumberFormat("en-PK", {
    style: "currency",
    currency: "PKR",
    maximumFractionDigits: 2,
  }).format(amount);
}

async function CreatorOrdersContent() {
  await connection();
  const supabase = await createClient();
  const { data: { user }, error: userError } = await supabase.auth.getUser();
  if (userError) throw new Error("Could not validate your creator account.", { cause: userError });
  if (!user) redirect(`/login?next=${encodeURIComponent("/dashboard/orders")}`);

  const { data: orders, error: ordersError } = await supabase
    .from("orders")
    .select("id, order_number, customer_name, customer_email, store_name, subtotal, payment_status, settlement_status, created_at")
    .eq("store_owner_id", user.id)
    .order("created_at", { ascending: false })
    .limit(100);
  if (ordersError) throw new Error("Could not load your store orders.", { cause: ordersError });

  const orderIds = orders.map((order) => order.id);
  const { data: orderItems, error: itemsError } = orderIds.length
    ? await supabase.from("order_items").select("order_id, product_title").in("order_id", orderIds)
    : { data: [], error: null };
  if (itemsError) throw new Error("Could not load your order items.", { cause: itemsError });
  const { data: payouts, error: payoutsError } = await supabase
    .from("creator_payouts")
    .select("order_id, amount, payment_reference, paid_at")
    .eq("store_owner_id", user.id)
    .order("paid_at", { ascending: false })
    .limit(50);
  if (payoutsError) throw new Error("Could not load your creator payouts.", { cause: payoutsError });

  const productByOrder = new Map<string, string[]>();
  orderItems.forEach((item) => {
    const products = productByOrder.get(item.order_id) ?? [];
    products.push(item.product_title);
    productByOrder.set(item.order_id, products);
  });
  const paidOrders = orders.filter((order) => order.payment_status === "paid");
  const grossSales = paidOrders.reduce((sum, order) => sum + order.subtotal, 0);

  return (
    <main className="dashboard-page creator-orders-page">
      <header className="dashboard-page-heading">
        <div><span className="dashboard-eyebrow">STORE MANAGEMENT</span><h1>Orders</h1><p>Review buyer purchases and their payment status.</p></div>
        <Link className="dashboard-primary-action" href="/dashboard/products">Manage products</Link>
      </header>
      <section className="orders-summary-grid">
        <article><span>All orders</span><strong>{orders.length}</strong></article>
        <article><span>Paid orders</span><strong>{paidOrders.length}</strong></article>
        <article><span>Gross paid volume</span><strong>{formatPrice(grossSales)}</strong><small>Before payment-provider fees and any creator payout.</small></article>
      </section>
      <section className="dashboard-panel creator-orders-panel">
        <header className="dashboard-panel-heading"><div><h2>Recent orders</h2><p>Only orders for your store are shown here.</p></div></header>
        {orders.length ? (
          <div className="commerce-table-wrap">
            <table className="commerce-table">
              <thead><tr><th>Order</th><th>Customer</th><th>Products</th><th>Payment</th><th>Settlement</th><th>Total</th><th>Date</th></tr></thead>
              <tbody>{orders.map((order) => (
                <tr key={order.id}>
                  <td><strong>{order.order_number}</strong></td>
                  <td><span>{order.customer_name}</span><small>{order.customer_email}</small></td>
                  <td>{(productByOrder.get(order.id) ?? []).join(", ") || "Digital products"}</td>
                  <td><span className={`commerce-status is-${order.payment_status}`}>{order.payment_status}</span></td>
                  <td>{order.payment_status === "paid" ? order.settlement_status.replaceAll("_", " ") : "—"}</td>
                  <td>{formatPrice(order.subtotal)}</td>
                  <td>{new Date(order.created_at).toLocaleDateString()}</td>
                </tr>
              ))}</tbody>
            </table>
          </div>
        ) : (
          <div className="commerce-empty-inline"><span><ShoppingCart size={22} /></span><strong>Your first customer order will appear here</strong><p>Publish products in your store and share your storefront link to start receiving orders.</p></div>
        )}
      </section>
      <section className="dashboard-panel creator-orders-panel creator-payouts-panel">
        <header className="dashboard-panel-heading"><div><h2>Recorded creator payouts</h2><p>These are transfers recorded by the platform after they were sent.</p></div></header>
        {payouts.length ? (
          <div className="commerce-table-wrap">
            <table className="commerce-table">
              <thead><tr><th>Order</th><th>Amount</th><th>Transfer reference</th><th>Date</th></tr></thead>
              <tbody>{payouts.map((payout) => (
                <tr key={payout.order_id}>
                  <td>{orders.find((order) => order.id === payout.order_id)?.order_number ?? payout.order_id.slice(0, 8)}</td>
                  <td>{formatPrice(payout.amount)}</td>
                  <td>{payout.payment_reference}</td>
                  <td>{new Date(payout.paid_at).toLocaleDateString()}</td>
                </tr>
              ))}</tbody>
            </table>
          </div>
        ) : <p className="admin-empty-state">Completed transfers recorded by the platform will appear here.</p>}
      </section>
    </main>
  );
}

export default function CreatorOrdersPage() {
  return (
    <Suspense fallback={<main className="dashboard-page creator-orders-page"><p>Loading your orders…</p></main>}>
      <CreatorOrdersContent />
    </Suspense>
  );
}
