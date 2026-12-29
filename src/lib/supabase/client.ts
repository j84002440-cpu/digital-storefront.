"use client";

import { createBrowserClient } from "@supabase/ssr";
import type { SupabaseClient } from "@supabase/supabase-js";
import { requireSupabaseEnvironment } from "@/lib/supabase/config";
import type { Database } from "@/lib/supabase/database.types";

export function createClient(): SupabaseClient<Database> {
  const { url, publishableKey } = requireSupabaseEnvironment();
  return createBrowserClient<Database>(url, publishableKey);
}
