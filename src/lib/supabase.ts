import { createClient } from '@supabase/supabase-js';

const supabaseUrl = process.env.EXPO_PUBLIC_SUPABASE_URL;
const supabaseKey = process.env.EXPO_PUBLIC_SUPABASE_PUBLISHABLE_KEY;

if (!supabaseUrl || !supabaseKey) {
  throw new Error(
    'EXPO_PUBLIC_SUPABASE_URL dan EXPO_PUBLIC_SUPABASE_PUBLISHABLE_KEY wajib diisi di .env.local',
  );
}

export const supabase = createClient(supabaseUrl, supabaseKey);

export type Kopi = {
  id: number;
  nama: string;
  asal_daerah: string;
  harga: number;
  created_at: string;
};
