import { createClient } from "@supabase/supabase-js";

const env = (import.meta as ImportMeta & {
  env: Record<string, string | undefined>;
}).env;

const url = env.VITE_SUPABASE_URL;
const key = env.VITE_SUPABASE_ANON_KEY;

export const isSupabaseConfigured = Boolean(
  url &&
  key &&
  !url.includes("SEU-PROJETO") &&
  !key.includes("SUA_CHAVE")
);

export const supabase =
  isSupabaseConfigured && url && key
    ? createClient(url, key)
    : null;
