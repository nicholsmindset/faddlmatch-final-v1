import { createClient } from '@supabase/supabase-js';
import { Database } from '../types/supabase';

const supabaseUrl = process.env.SUPABASE_URL;
const supabaseServiceKey = process.env.SUPABASE_SERVICE_ROLE_KEY;

if (!supabaseUrl || !supabaseServiceKey) {
  throw new Error('Missing Supabase environment variables');
}

// Service role client for server-side operations
export const supabase = createClient<Database>(supabaseUrl, supabaseServiceKey, {
  auth: {
    autoRefreshToken: false,
    persistSession: false
  }
});

// Public client for client-side operations
export const createPublicClient = () => {
  const supabaseAnonKey = process.env.SUPABASE_ANON_KEY;
  if (!supabaseAnonKey) {
    throw new Error('Missing Supabase anon key');
  }
  
  return createClient<Database>(supabaseUrl, supabaseAnonKey);
};

// Helper function to handle Supabase errors
export const handleSupabaseError = (error: any) => {
  if (error?.code === 'PGRST116') {
    return { message: 'No data found', status: 404 };
  }
  if (error?.code === '23505') {
    return { message: 'Data already exists', status: 409 };
  }
  if (error?.code === '23503') {
    return { message: 'Referenced data not found', status: 400 };
  }
  if (error?.code === '23502') {
    return { message: 'Required field is missing', status: 400 };
  }
  
  console.error('Supabase error:', error);
  return { message: 'Database operation failed', status: 500 };
};