import { createServerClient } from "@supabase/ssr";
import { env } from "@/lib/env";

// Creates a Supabase admin client using the service role key.
// IMPORTANT: Only import and use from server-side code (route handlers, server actions)
export function createAdminClient() {
  const url = env.NEXT_PUBLIC_SUPABASE_URL;
  const key = process.env.SUPABASE_SERVICE_ROLE_KEY;
  if (!key) throw new Error("Missing required env var: SUPABASE_SERVICE_ROLE_KEY");
  return createServerClient(url, key, {
    cookies: {
      getAll() {
        return [];
      },
      setAll() {},
    },
  });
}


