import "server-only";

import { createClient } from "@supabase/supabase-js";
import { requireSupabaseEnvironment } from "@/lib/supabase/config";
import type { Database } from "@/lib/supabase/database.types";

function getAdminKey() {
  return process.env.SUPABASE_SECRET_KEY?.trim()
    || process.env.SUPABASE_SERVICE_ROLE_KEY?.trim();
}

export function hasSupabaseAdminKey() {
  return Boolean(getAdminKey());
}

export function createAdminClient() {
  const { url } = requireSupabaseEnvironment();
  const adminKey = getAdminKey();
  if (!adminKey) {
    throw new Error("Set the server-only SUPABASE_SECRET_KEY before using checkout services.");
  }

  return createClient<Database>(url, adminKey, {
    auth: {
      autoRefreshToken: false,
      detectSessionInUrl: false,
      persistSession: false,
    },
  });
}
