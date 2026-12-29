import { NextResponse, type NextRequest } from "next/server";
import { createAdminClient, hasSupabaseAdminKey } from "@/lib/supabase/admin";
import { getSupabaseEnvironment } from "@/lib/supabase/config";
import { createClient } from "@/lib/supabase/server";

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}

function isUuid(value: unknown): value is string {
  return typeof value === "string"
    && /^[0-9a-f]{8}-[0-9a-f]{4}-[1-8][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i.test(value);
}

export async function POST(request: NextRequest) {
  if (!getSupabaseEnvironment() || !hasSupabaseAdminKey()) {
    return NextResponse.json({ error: "Payout reconciliation is not configured." }, { status: 503 });
  }

  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "Payout details are invalid." }, { status: 400 });
  }
  if (!isRecord(body)
    || !isUuid(body.orderId)
    || typeof body.amount !== "number"
    || !Number.isFinite(body.amount)
    || body.amount <= 0
    || Math.abs(body.amount * 100 - Math.round(body.amount * 100)) > 0.000001
    || typeof body.paymentReference !== "string"
    || body.paymentReference.trim().length < 1
    || body.paymentReference.trim().length > 160
    || (body.notes !== undefined && (typeof body.notes !== "string" || body.notes.length > 500))
  ) {
    return NextResponse.json({ error: "Enter a valid amount and payment reference." }, { status: 400 });
  }

  const supabase = await createClient();
  const { data: { user }, error: userError } = await supabase.auth.getUser();
  if (userError && userError.name !== "AuthSessionMissingError") {
    return NextResponse.json({ error: "Your administrator session could not be verified." }, { status: 401 });
  }
  if (!user) return NextResponse.json({ error: "Administrator sign-in is required." }, { status: 401 });

  const { data: profile, error: profileError } = await supabase
    .from("profiles")
    .select("is_platform_admin")
    .eq("id", user.id)
    .maybeSingle();
  if (profileError) {
    console.error("Could not verify platform administrator access.", profileError.code);
    return NextResponse.json({ error: "Administrator access could not be verified." }, { status: 500 });
  }
  if (!profile?.is_platform_admin) {
    return NextResponse.json({ error: "Platform administrator access is required." }, { status: 403 });
  }

  const admin = createAdminClient();
  const { data, error } = await admin.rpc("record_creator_payout", {
    p_admin_id: user.id,
    p_order_id: body.orderId,
    p_amount: body.amount,
    p_payment_reference: body.paymentReference.trim(),
    p_notes: typeof body.notes === "string" ? body.notes.trim() : "",
  });
  if (error) {
    if (error.code === "P0001" || error.code === "23505") {
      return NextResponse.json({ error: "This order is no longer available for settlement." }, { status: 409 });
    }
    console.error("Could not record the creator payout.", error.code);
    return NextResponse.json({ error: "Payout could not be recorded. Try again." }, { status: 500 });
  }

  return NextResponse.json({ payout: data?.[0] ?? null }, { status: 201 });
}
