import { createClient } from "@supabase/supabase-js";
export const supabase= createClient(
    import.meta.env.VITE_SUPABASE_URL,
    import.meta.env.VITE_SUPABASE_PUBLISHABLE_KEY
);
export const API_URL=import.meta.env.VITE_API_URL|| "http://localhost:3000"