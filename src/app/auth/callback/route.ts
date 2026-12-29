import { NextResponse } from "next/server";
import { safeRedirectPath } from "@/lib/auth/redirect";
import { getSupabaseEnvironment } from "@/lib/supabase/config";
import { createClient } from "@/lib/supabase/server";

export async function GET(request: Request) {
  const requestUrl = new URL(request.url);
  const code = requestUrl.searchParams.get("code");
  const nextPath = safeRedirectPath(requestUrl.searchParams.get("next"));

  if (!getSupabaseEnvironment()) {
    return NextResponse.redirect(new URL("/login?setup=required", requestUrl));
  }
  if (!code) {
    return NextResponse.redirect(new URL("/login?error=callback", requestUrl));
  }

  const supabase = await createClient({ writeCookies: true });
  const { error } = await supabase.auth.exchangeCodeForSession(code);

  if (error) {
    return NextResponse.redirect(new URL("/login?error=callback", requestUrl));
  }

  return NextResponse.redirect(new URL(nextPath, requestUrl));
}
