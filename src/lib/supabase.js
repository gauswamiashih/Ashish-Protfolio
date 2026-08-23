import { createClient } from '@supabase/supabase-js';

const supabaseUrl = import.meta.env.VITE_SUPABASE_URL;
const supabaseAnonKey = import.meta.env.VITE_SUPABASE_ANON_KEY;

export const isSupabaseConfigured = Boolean(supabaseUrl && supabaseAnonKey);

export const supabase = isSupabaseConfigured
  ? createClient(supabaseUrl, supabaseAnonKey)
  : null;

/**
 * Save contact message to Supabase database table contact_messages
 */
export async function saveMessageToSupabase({ name, email, message }) {
  if (!supabase) {
    return { data: null, error: new Error('Supabase is not configured') };
  }

  const { data, error } = await supabase
    .from('contact_messages')
    .insert([
      {
        name: name.trim(),
        email: email.trim(),
        message: message.trim(),
        status: 'new',
        created_at: new Date().toISOString()
      }
    ])
    .select();

  return { data, error };
}
