import { createHmac, timingSafeEqual } from "node:crypto";
import { NextResponse, type NextRequest } from "next/server";
import { getSafepayConfiguration } from "@/lib/payments/safepay";
import { createAdminClient, hasSupabaseAdminKey } from "@/lib/supabase/admin";
import type { Json } from "@/lib/supabase/database.types";
import { getSupabaseEnvironment } from "@/lib/supabase/config";

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}

function isJson(value: unknown): value is Json {
  if (value === null || typeof value === "string" || typeof value === "number" || typeof value === "boolean") {
    return true;
  }
  if (Array.isArray(value)) return value.every(isJson);
  if (!isRecord(value)) return false;
  return Object.values(value).every(isJson);
}

export async function POST(request: NextRequest) {
  const configuration = getSafepayConfiguration();
  if (!configuration || !hasSupabaseAdminKey() || !getSupabaseEnvironment()) {
    return NextResponse.json({ error: "Webhook processing is not configured." }, { status: 503 });
  }

  const signature = request.headers.get("x-sfpy-signature")?.trim() ?? "";
  if (!/^[a-f0-9]{128}$/i.test(signature)) {
    return NextResponse.json({ error: "Invalid webhook signature." }, { status: 400 });
  }

  const contentLength = Number(request.headers.get("content-length"));
  if (Number.isFinite(contentLength) && contentLength > 1_000_000) {
    return NextResponse.json({ error: "Webhook payload is too large." }, { status: 413 });
  }
  const rawBody = Buffer.from(await request.arrayBuffer());
  if (rawBody.length > 1_000_000) {
    return NextResponse.json({ error: "Webhook payload is too large." }, { status: 413 });
  }

  const expectedSignature = createHmac("sha512", configuration.webhookSecret).update(rawBody).digest();
  const suppliedSignature = Buffer.from(signature, "hex");
  if (suppliedSignature.length !== expectedSignature.length || !timingSafeEqual(suppliedSignature, expectedSignature)) {
    return NextResponse.json({ error: "Invalid webhook signature." }, { status: 400 });
  }

  let payload: unknown;
  try {
    payload = JSON.parse(rawBody.toString("utf8"));
  } catch {
    return NextResponse.json({ error: "Webhook payload is invalid." }, { status: 400 });
  }
  if (!isRecord(payload)
    || !isJson(payload)
    || typeof payload.type !== "string"
    || payload.type.length < 1
    || payload.type.length > 100
    || typeof payload.token !== "string"
    || payload.token.length < 1
    || payload.token.length > 200
  ) {
    return NextResponse.json({ error: "Webhook payload is invalid." }, { status: 400 });
  }

  const data = isRecord(payload.data) ? payload.data : {};
  const metadata = isRecord(data.metadata) ? data.metadata : {};
  const tracker = typeof data.tracker === "string" ? data.tracker : null;
  const orderNumber = typeof metadata.order_id === "string" ? metadata.order_id : null;
  const amountMinor = typeof data.amount === "number" && Number.isSafeInteger(data.amount) ? data.amount : null;
  const currency = typeof data.currency === "string" ? data.currency : null;
  const state = typeof data.state === "string" ? data.state : null;

  if (payload.type === "payment.succeeded" && (!tracker || !orderNumber || amountMinor === null || !currency)) {
    return NextResponse.json({ error: "Successful payment event is incomplete." }, { status: 400 });
  }
  if (payload.type === "payment.failed" && !tracker) {
    return NextResponse.json({ error: "Failed payment event is incomplete." }, { status: 400 });
  }

  const admin = createAdminClient();
  const { error } = await admin.rpc("apply_safepay_webhook", {
    p_event_id: payload.token,
    p_event_type: payload.type,
    p_tracker_token: tracker,
    p_order_number: orderNumber,
    p_amount_minor: amountMinor,
    p_currency: currency,
    p_state: state,
    p_payload: {
      type: payload.type,
      token: payload.token,
      data: {
        tracker,
        order_number: orderNumber,
        amount_minor: amountMinor,
        currency,
        state,
      },
    },
  });
  if (error) {
    console.error("Safepay webhook could not be applied.", error.code);
    return NextResponse.json({ error: "Webhook event could not be applied." }, { status: 500 });
  }

  return NextResponse.json({ received: true });
}
