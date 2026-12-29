import { NextResponse, type NextRequest } from "next/server";
import Safepay from "@sfpy/node-core";
import { createAdminClient, hasSupabaseAdminKey } from "@/lib/supabase/admin";
import { getSafepayConfiguration } from "@/lib/payments/safepay";
import { getSupabaseEnvironment } from "@/lib/supabase/config";
import { createClient } from "@/lib/supabase/server";

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}

function isUuid(value: unknown): value is string {
  return typeof value === "string"
    && /^[0-9a-f]{8}-[0-9a-f]{4}-[1-8][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i.test(value);
}

function providerTracker(value: unknown) {
  if (!isRecord(value) || !isRecord(value.data) || !isRecord(value.data.tracker)) return null;
  const tracker = value.data.tracker;
  if (typeof tracker.token !== "string" || typeof tracker.checkout_secret !== "string") return null;
  return { token: tracker.token, checkoutSecret: tracker.checkout_secret };
}

function passportToken(value: unknown) {
  if (!isRecord(value) || !isRecord(value.data) || typeof value.data.token !== "string") return null;
  return value.data.token;
}

export async function POST(request: NextRequest) {
  if (!hasSupabaseAdminKey() || !getSupabaseEnvironment()) {
    return NextResponse.json({ error: "Checkout is not configured yet." }, { status: 503 });
  }

  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "Checkout details are invalid." }, { status: 400 });
  }
  if (!isRecord(body) || !isUuid(body.storeId) || !Array.isArray(body.productIds)) {
    return NextResponse.json({ error: "Checkout details are invalid." }, { status: 400 });
  }
  if (body.productIds.length < 1 || body.productIds.length > 20 || !body.productIds.every(isUuid)) {
    return NextResponse.json({ error: "Select between one and twenty valid products." }, { status: 400 });
  }
  const productIds = body.productIds;
  if (new Set(productIds).size !== productIds.length) {
    return NextResponse.json({ error: "The cart contains duplicate products." }, { status: 400 });
  }

  const supabase = await createClient();
  const { data: { user }, error: userError } = await supabase.auth.getUser();
  if (userError && userError.name !== "AuthSessionMissingError") {
    return NextResponse.json({ error: "Your buyer session could not be verified." }, { status: 401 });
  }
  if (!user || !user.email) {
    return NextResponse.json({ error: "Sign in with a verified email address to continue." }, { status: 401 });
  }

  const [{ data: store, error: storeError }, { data: profile, error: profileError }] = await Promise.all([
    supabase
      .from("stores")
      .select("id, username")
      .eq("id", body.storeId)
      .eq("is_published", true)
      .maybeSingle(),
    supabase.from("profiles").select("full_name").eq("id", user.id).maybeSingle(),
  ]);
  if (storeError || profileError) {
    console.error("Could not validate checkout account or store.", storeError?.code, profileError?.code);
    return NextResponse.json({ error: "Checkout could not be validated. Try again." }, { status: 500 });
  }
  if (!store || !profile) {
    return NextResponse.json({ error: "This store or buyer profile is no longer available." }, { status: 409 });
  }

  const { data: products, error: productsError } = await supabase
    .from("products")
    .select("id, price")
    .eq("store_id", store.id)
    .eq("status", "published")
    .in("id", productIds);
  if (productsError) {
    console.error("Could not validate checkout products.", productsError.code);
    return NextResponse.json({ error: "Products could not be validated. Try again." }, { status: 500 });
  }
  if (products.length !== productIds.length) {
    return NextResponse.json({ error: "A product in your cart is no longer available." }, { status: 409 });
  }

  const paymentConfiguration = getSafepayConfiguration();
  const admin = createAdminClient();
  const { data: createdOrders, error: createError } = await admin.rpc("create_checkout_order", {
    p_store_username: store.username,
    p_buyer_id: user.id,
    p_customer_name: profile.full_name,
    p_customer_email: user.email,
    p_product_ids: productIds,
    p_safepay_enabled: paymentConfiguration !== null,
  });
  if (createError) {
    if (createError.code === "P0001") {
      return NextResponse.json({ error: "A product is no longer available or payment setup is incomplete." }, { status: 409 });
    }
    console.error("Could not create checkout order.", createError.code);
    return NextResponse.json({ error: "Your order could not be created. Try again." }, { status: 500 });
  }
  const order = createdOrders?.[0];
  if (!order) {
    console.error("Checkout order creation returned no order.");
    return NextResponse.json({ error: "Your order could not be created. Try again." }, { status: 500 });
  }

  if (order.payment_provider === "free") {
    return NextResponse.json({ orderId: order.id, checkoutUrl: null });
  }
  if (!paymentConfiguration) {
    console.error("A paid order was created without a Safepay configuration.");
    return NextResponse.json({ error: "Secure payment is not configured yet." }, { status: 503 });
  }

  try {
    const setupResponse: unknown = await paymentConfiguration.client.payments.session.setup({
      merchant_api_key: paymentConfiguration.apiKey,
      intent: "CYBERSOURCE",
      mode: "payment",
      entry_mode: "raw",
      currency: "PKR",
      amount: order.amount_minor,
      metadata: {
        source: "hosted",
        order_id: order.order_number,
      },
      include_fees: false,
    });
    const tracker = providerTracker(setupResponse);
    if (!tracker) throw new Error("Safepay did not return a checkout tracker.");

    const { data: trackerOrder, error: trackerError } = await admin
      .from("orders")
      .update({ provider_tracker_token: tracker.token })
      .eq("id", order.id)
      .eq("payment_status", "pending")
      .select("id")
      .maybeSingle();
    if (trackerError || !trackerOrder) {
      if (trackerError) console.error("Could not save the Safepay tracker.", trackerError.code);
      throw new Error("Could not prepare the payment session.");
    }

    const checkoutClient = new Safepay(tracker.checkoutSecret, {
      authType: "checkout_secret",
      host: paymentConfiguration.host,
    });
    const passportResponse: unknown = await checkoutClient.order.passport.create({ tracker: tracker.token });
    const passport = passportToken(passportResponse);
    if (!passport) throw new Error("Safepay did not return a checkout passport.");

    const orderReturnUrl = new URL("/account/orders", paymentConfiguration.appBaseUrl);
    orderReturnUrl.searchParams.set("order", order.id);
    orderReturnUrl.searchParams.set("payment", "returned");
    const cancelUrl = new URL("/checkout", paymentConfiguration.appBaseUrl);
    cancelUrl.searchParams.set("store", store.id);
    cancelUrl.searchParams.set("cancelled", "1");
    const checkoutUrl = paymentConfiguration.client.checkout.createCheckoutUrl({
      env: paymentConfiguration.environment,
      tbt: passport,
      tracker: tracker.token,
      source: "hosted",
      order_id: order.order_number,
      redirect_url: orderReturnUrl.toString(),
      cancel_url: cancelUrl.toString(),
    });
    return NextResponse.json({ orderId: order.id, checkoutUrl });
  } catch (error) {
    const { error: updateError } = await admin
      .from("orders")
      .update({ status: "failed", payment_status: "failed" })
      .eq("id", order.id)
      .eq("payment_status", "pending");
    if (updateError) console.error("Could not mark the failed checkout session.", updateError.code);
    console.error("Safepay checkout setup failed.", error instanceof Error ? error.message : "Unknown provider error");
    return NextResponse.json({ error: "Secure checkout could not be started. Try again." }, { status: 502 });
  }
}
