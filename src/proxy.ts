import { createServerClient } from "@supabase/ssr";
import { NextResponse, type NextRequest } from "next/server";
import { getSupabaseEnvironment } from "@/lib/supabase/config";
import type { Database } from "@/lib/supabase/database.types";

const authPages = new Set(["/login", "/signup", "/forgot-password"]);

function redirectToLogin(request: NextRequest, reason?: string, setupRequired = false) {
  const loginUrl = request.nextUrl.clone();
  loginUrl.pathname = "/login";
  loginUrl.search = "";
  if (reason) loginUrl.searchParams.set("error", reason);
  if (setupRequired) loginUrl.searchParams.set("setup", "required");
  const nextPath = `${request.nextUrl.pathname}${request.nextUrl.search}`;
  if (nextPath !== "/login") loginUrl.searchParams.set("next", nextPath);
  return NextResponse.redirect(loginUrl);
}

function copyResponseCookies(source: NextResponse, target: NextResponse) {
  source.cookies.getAll().forEach((cookie) => target.cookies.set(cookie));
}

export async function proxy(request: NextRequest) {
  const pathname = request.nextUrl.pathname;
  const isDashboard = pathname.startsWith("/dashboard");
  const isAuthPage = authPages.has(pathname);
  if (!isDashboard && !isAuthPage && pathname !== "/reset-password") {
    return NextResponse.next();
  }

  const environment = getSupabaseEnvironment();
  if (!environment) {
    if (isDashboard) {
      return redirectToLogin(request, undefined, true);
    }
    return NextResponse.next();
  }

  let response = NextResponse.next({ request });
  const supabase = createServerClient<Database>(environment.url, environment.publishableKey, {
    cookies: {
      getAll() {
        return request.cookies.getAll();
      },
      setAll(cookiesToSet) {
        cookiesToSet.forEach(({ name, value }) => request.cookies.set(name, value));
        response = NextResponse.next({ request });
        cookiesToSet.forEach(({ name, value, options }) => {
          response.cookies.set(name, value, options);
        });
      },
    },
  });

  const { data: { user }, error } = await supabase.auth.getUser();
  if (error && error.name !== "AuthSessionMissingError") {
    if (isDashboard) {
      const loginResponse = redirectToLogin(request, "session");
      copyResponseCookies(response, loginResponse);
      return loginResponse;
    }
    return response;
  }

  if (isDashboard && !user) {
    const loginResponse = redirectToLogin(request);
    copyResponseCookies(response, loginResponse);
    return loginResponse;
  }

  if (isAuthPage && user) {
    const dashboardResponse = NextResponse.redirect(new URL("/dashboard", request.url));
    copyResponseCookies(response, dashboardResponse);
    return dashboardResponse;
  }

  return response;
}

export const config = {
  matcher: ["/dashboard/:path*", "/login", "/signup", "/forgot-password", "/reset-password"],
};
