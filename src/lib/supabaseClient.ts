import { createClient } from '@supabase/supabase-js';

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL || '';
const supabaseAnonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY || '';

// Preveri, če so nastavitve veljavne
export const isSupabaseConfigured = 
  supabaseUrl && 
  supabaseUrl !== 'https://your-supabase-project-url.supabase.co' && 
  supabaseAnonKey && 
  supabaseAnonKey !== 'your-anon-key-here';

if (!isSupabaseConfigured) {
  console.warn(
    'Supabase ni konfiguriran ali pa so vrednosti privzete v .env.local. Aplikacija bo delovala v načinu Lokalne shrambe (Mock Mode).'
  );
}

export const supabase = createClient(
  isSupabaseConfigured ? supabaseUrl : 'https://mock.supabase.co',
  isSupabaseConfigured ? supabaseAnonKey : 'mock-key'
);
