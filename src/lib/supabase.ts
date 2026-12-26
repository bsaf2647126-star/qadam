// Public Supabase configuration helper for Netlify deployments.
// Service-role keys are NEVER placed in frontend code; privileged operations
// run inside netlify/functions/*.ts.

export const supabaseConfig = {
  url: import.meta.env.VITE_SUPABASE_URL as string | undefined,
  anonKey: import.meta.env.VITE_SUPABASE_ANON_KEY as string | undefined,
};

export function isSupabaseConfigured(): boolean {
  return Boolean(
    supabaseConfig.url &&
      supabaseConfig.anonKey &&
      !supabaseConfig.url.includes('YOUR_PROJECT_ID') &&
      !supabaseConfig.anonKey.includes('YOUR_SUPABASE_ANON_KEY')
  );
}
