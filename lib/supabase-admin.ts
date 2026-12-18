import "server-only";
import { createClient } from "@supabase/supabase-js";

export const BOARDS_BUCKET = "boards";

export const supabaseAdmin = createClient(
  process.env.SUPABASE_URL!,
  process.env.SUPABASE_SECRET_KEY!,
  { auth: { persistSession: false, autoRefreshToken: false } }
);