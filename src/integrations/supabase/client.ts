import { createClient } from "@supabase/supabase-js";

const supabaseUrl = import.meta.env.VITE_SUPABASE_URL as string | undefined;
const supabaseKey = import.meta.env.VITE_SUPABASE_ANON_KEY as string | undefined;

// Graceful degradation — mock mode when env vars missing (local dev)
const isMockMode = !supabaseUrl || !supabaseKey || supabaseUrl.includes("your-project-id");

export const supabase = isMockMode
  ? (null as unknown as ReturnType<typeof createClient>)
  : createClient(supabaseUrl!, supabaseKey!, {
      auth: { persistSession: true, autoRefreshToken: true, detectSessionInUrl: true },
    });

export { isMockMode };
