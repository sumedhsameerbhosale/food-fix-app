import { createClient, SupabaseClient } from '@supabase/supabase-js';

let supabaseClient: SupabaseClient | null = null;
let initialized = false;

function getSupabase(): SupabaseClient | null {
  if (!initialized) {
    const supabaseUrl = (import.meta as any).env?.VITE_SUPABASE_URL || process.env.SUPABASE_URL;
    const supabasePublishableKey = 
      (import.meta as any).env?.VITE_SUPABASE_PUBLISHABLE_KEY || 
      process.env.SUPABASE_PUBLISHABLE_KEY || 
      (import.meta as any).env?.VITE_SUPABASE_ANON_KEY || 
      process.env.SUPABASE_ANON_KEY;

    if (supabaseUrl && supabasePublishableKey) {
        supabaseClient = createClient(supabaseUrl, supabasePublishableKey);
    } else {
        console.warn('Supabase environment variables (SUPABASE_URL, SUPABASE_PUBLISHABLE_KEY) are missing. Authentication disabled.');
    }
    initialized = true;
  }
  return supabaseClient;
}

export const supabase = new Proxy({} as SupabaseClient, {
  get: (_target, prop, receiver) => {
    const client = getSupabase();
    if (!client) return undefined;
    return Reflect.get(client, prop, receiver);
  },
});
