require('dotenv').config();
const { createClient } = require('@supabase/supabase-js');
const path = require('path');

// Force load .env from backend root to be safe
const envPath = path.resolve(__dirname, '../../.env');
require('dotenv').config({ path: envPath });

const supabaseUrl = process.env.SUPABASE_URL;

// ✅ CRITICAL: Use the Service Role Key we just added
const supabaseServiceKey = process.env.SUPABASE_SERVICE_ROLE_KEY;

if (!supabaseUrl || !supabaseServiceKey) {
  console.error("MISSING KEYS! Check .env file.");
  throw new Error("Missing SUPABASE_URL or SUPABASE_SERVICE_ROLE_KEY");
}

// Create Client with Admin Privileges
const supabaseAdmin = createClient(supabaseUrl, supabaseServiceKey, {
  auth: {
    autoRefreshToken: false,
    persistSession: false
  }
});

console.log("Supabase Admin Initialized (Service Role)");

// Disposable client for user sign-in so supabaseAdmin never stores a user session in memory
supabaseAdmin.createAuthClient = () => createClient(
  supabaseUrl,
  process.env.SUPABASE_ANON_KEY || supabaseServiceKey,
  {
    auth: {
      autoRefreshToken: false,
      persistSession: false
    }
  }
);

module.exports = supabaseAdmin;