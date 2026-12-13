import { createClient, type SupabaseClient } from '@supabase/supabase-js';
import AsyncStorage from '@react-native-async-storage/async-storage';
import Constants from 'expo-constants';
import { Platform } from 'react-native';

// Get Supabase config from app.json or environment
const getSupabaseConfig = () => {
  const supabaseUrl = process.env.EXPO_PUBLIC_SUPABASE_URL || Constants.expoConfig?.extra?.supabaseUrl;
  const supabaseAnonKey = process.env.EXPO_PUBLIC_SUPABASE_ANON_KEY || Constants.expoConfig?.extra?.supabaseAnonKey;

  if (!supabaseUrl || !supabaseAnonKey) {
    throw new Error('Missing Supabase configuration. Please check app.json or environment variables.');
  }

  if (!supabaseUrl.startsWith('https://')) {
    console.warn('⚠️ Supabase URL should start with https://');
  }

  // Validate key format (anon keys are typically JWT tokens starting with 'eyJ')
  // But some keys might be different, so we just warn
  if (supabaseAnonKey.startsWith('sb_secret_')) {
    throw new Error('Use only a Supabase publishable key in the client. Never use a secret key.');
  }

  return { supabaseUrl, supabaseAnonKey };
};

// Use localStorage on web, AsyncStorage on native
const getStorage = () => {
  if (Platform.OS === 'web') {
    return {
      getItem: (key: string) => Promise.resolve(localStorage.getItem(key)),
      setItem: (key: string, value: string) => Promise.resolve(localStorage.setItem(key, value)),
      removeItem: (key: string) => Promise.resolve(localStorage.removeItem(key)),
    };
  }
  return AsyncStorage;
};

// Lazy initialization of Supabase client
let supabaseClient: SupabaseClient | null = null;

export const getSupabase = () => {
  if (!supabaseClient) {
    const { supabaseUrl, supabaseAnonKey } = getSupabaseConfig();

    supabaseClient = createClient(supabaseUrl, supabaseAnonKey, {
      auth: {
        storage: getStorage(),
        autoRefreshToken: true,
        persistSession: true,
        detectSessionInUrl: Platform.OS === 'web',
      },
    });
  }

  return supabaseClient;
};

// Export singleton instance
export const supabase = getSupabase();
