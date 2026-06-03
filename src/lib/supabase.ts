import { createClient } from '@supabase/supabase-js';

const supabaseUrl = (import.meta as any).env?.VITE_SUPABASE_URL || '';
const supabaseAnonKey = (import.meta as any).env?.VITE_SUPABASE_ANON_KEY || '';

export const isSupabaseConfigured = () => {
  const url = supabaseUrl.trim();
  const key = supabaseAnonKey.trim();
  return url !== '' && 
         key !== '' && 
         !url.includes('YOUR_SUPABASE') && 
         !key.includes('YOUR_SUPABASE') &&
         (url.startsWith('http://') || url.startsWith('https://'));
};

// Lazy initialization of Supabase client to avoid crashes
export const getSupabaseClient = () => {
  if (!isSupabaseConfigured()) {
    return null;
  }
  try {
    return createClient(supabaseUrl, supabaseAnonKey);
  } catch (error) {
    console.warn('Failed to initialize Supabase client:', error);
    return null;
  }
};

export const supabase = getSupabaseClient();

// Helper system for Local Data when Supabase is not configured
// This enables full offline/sandbox operations with high performance
const LOCAL_STORAGE_PREFIX = 'daday_local_';

export const localDb = {
  get: <T>(key: string, defaultValue: T): T => {
    try {
      const stored = localStorage.getItem(LOCAL_STORAGE_PREFIX + key);
      return stored ? JSON.parse(stored) : defaultValue;
    } catch (e) {
      console.error('Error reading from localStorage', e);
      return defaultValue;
    }
  },
  set: <T>(key: string, value: T): void => {
    try {
      localStorage.setItem(LOCAL_STORAGE_PREFIX + key, JSON.stringify(value));
    } catch (e) {
      console.error('Error writing to localStorage', e);
    }
  }
};
