// Centralized environment variable access with validation and normalization

type Env = {
  NEXT_PUBLIC_SUPABASE_URL: string;
  NEXT_PUBLIC_SUPABASE_ANON_KEY: string;
  NEXT_PUBLIC_VAPID_PUBLIC_KEY?: string;
};

function requireValue(name: keyof Env, value: string | undefined, fallback?: string): string {
  const resolved = value ?? fallback;
  if (!resolved) {
    throw new Error(`Missing required env var: ${name}`);
  }
  return resolved;
}

function normalizeUrl(url: string): string {
  const trimmed = url.trim();
  // Basic placeholder detection to prevent common mistakes
  if (/your-?supabase-?url/i.test(trimmed)) {
    throw new TypeError('Invalid Supabase URL placeholder found. Set NEXT_PUBLIC_SUPABASE_URL to your actual project URL.');
  }
  // Ensure URL parses and strip trailing slashes to avoid double-slash bugs
  let parsed: URL;
  try {
    parsed = new URL(trimmed);
  } catch {
    throw new TypeError(`Invalid URL in NEXT_PUBLIC_SUPABASE_URL: ${trimmed}`);
  }
  parsed.pathname = parsed.pathname.replace(/\/$/, '');
  return parsed.toString();
}

// Use static env property access so Next.js can inline values in edge/client builds
const RAW_SUPABASE_URL = process.env.NEXT_PUBLIC_SUPABASE_URL;
const RAW_SUPABASE_ANON_KEY = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;
const RAW_VAPID_PUBLIC_KEY = process.env.NEXT_PUBLIC_VAPID_PUBLIC_KEY;

export const env = {
  // Provide explicit fallback URL per user instruction
  NEXT_PUBLIC_SUPABASE_URL: normalizeUrl(
    requireValue('NEXT_PUBLIC_SUPABASE_URL', RAW_SUPABASE_URL, 'https://mtmjtddjhdtmbfnbgqxg.supabase.co')
  ),
  NEXT_PUBLIC_SUPABASE_ANON_KEY: requireValue('NEXT_PUBLIC_SUPABASE_ANON_KEY', RAW_SUPABASE_ANON_KEY),
  NEXT_PUBLIC_VAPID_PUBLIC_KEY: RAW_VAPID_PUBLIC_KEY,
} satisfies Env;


