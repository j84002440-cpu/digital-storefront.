import { NextResponse, type NextRequest } from "next/server";
import { createAdminClient, hasSupabaseAdminKey } from "@/lib/supabase/admin";
import { getSupabaseEnvironment } from "@/lib/supabase/config";
import { createClient } from "@/lib/supabase/server";

function isUuid(value: string) {
  return /^[0-9a-f]{8}-[0-9a-f]{4}-[1-8][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i.test(value);
}

export async function GET(
  _request: NextRequest,
  { params }: { params: Promise<{ orderId: string; itemId: string }> },
) {
  if (!getSupabaseEnvironment() || !hasSupabaseAdminKey()) {
    return NextResponse.json({ error: "Secure downloads are not configured." }, { status: 503 });
  }
  const { orderId, itemId } = await params;
  if (!isUuid(orderId) || !isUuid(itemId)) {
    return NextResponse.json({ error: "Download not found." }, { status: 404 });
  }

  const supabase = await createClient();
  const { data: { user }, error: userError } = await supabase.auth.getUser();
  if (userError && userError.name !== "AuthSessionMissingError") {
    return NextResponse.json({ error: "Your account could not be verified." }, { status: 401 });
  }
  if (!user) return NextResponse.json({ error: "Sign in to access this download." }, { status: 401 });

  const { data: order, error: orderError } = await supabase
    .from("orders")
    .select("id, payment_status")
    .eq("id", orderId)
    .eq("buyer_id", user.id)
    .maybeSingle();
  if (orderError) {
    console.error("Could not verify a download order.", orderError.code);
    return NextResponse.json({ error: "Download could not be verified." }, { status: 500 });
  }
  if (!order || order.payment_status !== "paid") {
    return NextResponse.json({ error: "A confirmed paid order is required for this download." }, { status: 403 });
  }

  const { data: item, error: itemError } = await supabase
    .from("order_items")
    .select("download_file_path, download_file_name")
    .eq("id", itemId)
    .eq("order_id", order.id)
    .maybeSingle();
  if (itemError) {
    console.error("Could not load a purchased download.", itemError.code);
    return NextResponse.json({ error: "Download could not be loaded." }, { status: 500 });
  }
  if (!item) return NextResponse.json({ error: "Download not found." }, { status: 404 });

  const admin = createAdminClient();
  const { data: signedDownload, error: signingError } = await admin.storage
    .from("digital-products")
    .createSignedUrl(item.download_file_path, 60, { download: item.download_file_name });
  if (signingError || !signedDownload) {
    if (signingError) console.error("Could not create a secure download link.", signingError.message);
    return NextResponse.json({ error: "This download is temporarily unavailable." }, { status: 503 });
  }

  const response = NextResponse.redirect(signedDownload.signedUrl);
  response.headers.set("Cache-Control", "no-store");
  response.headers.set("Referrer-Policy", "no-referrer");
  return response;
}
