export const supabaseConfigurationMessage =
  "Supabase is not configured. Add your project URL and publishable key to .env.local, then restart the app.";

export function getSupabaseEnvironment() {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL?.trim();
  const publishableKey = process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY?.trim();

  if (!url || !publishableKey) return null;

  return { url, publishableKey };
}

export function requireSupabaseEnvironment() {
  const environment = getSupabaseEnvironment();
  if (!environment) throw new Error(supabaseConfigurationMessage);
  return environment;
}
