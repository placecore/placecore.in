import { createClient } from '@supabase/supabase-js';

const supabaseUrl = import.meta.env.VITE_SUPABASE_URL;
const supabaseAnonKey = import.meta.env.VITE_SUPABASE_ANON_KEY;

// Create the client
export const supabase = createClient(supabaseUrl, supabaseAnonKey);

// ✅ This line is crucial to fix the 'default' export error
export default supabase;