import { createClient } from '@supabase/supabase-js';

// Supabase Configuration
// Get these values from your Supabase project settings
const SUPABASE_URL = process.env.EXPO_PUBLIC_SUPABASE_URL || 'https://your-project.supabase.co';
const SUPABASE_ANON_KEY = process.env.EXPO_PUBLIC_SUPABASE_ANON_KEY || 'your-anon-key';

// Create Supabase client
export const supabase = createClient(SUPABASE_URL, SUPABASE_ANON_KEY, {
  auth: {
    autoRefreshToken: true,
    persistSession: true,
    detectSessionInUrl: false,
  },
  db: {
    schema: 'public',
  },
});

// Export auth and database references for convenience
export const auth = supabase.auth;
export const db = supabase;

// Supabase Table Names
export const TABLES = {
  USERS: 'users',
  PETS: 'pets',
  VACCINATIONS: 'vaccinations',
  HEALTH_RECORDS: 'health_records',
  LOST_PETS: 'lost_pets',
  ADOPTIONS: 'adoptions',
  NOTIFICATIONS: 'notifications',
};

// Storage Bucket Names
export const STORAGE_BUCKETS = {
  USER_AVATARS: 'user-avatars',
  PET_PHOTOS: 'pet-photos',
  HEALTH_RECORDS: 'health-records',
  LOST_PET_PHOTOS: 'lost-pet-photos',
  ADOPTION_PHOTOS: 'adoption-photos',
};

// Helper function to get storage path
export const getStoragePath = (bucket: string, fileName: string): string => {
  return `${bucket}/${fileName}`;
};

// Helper function to get public URL for storage files
export const getPublicStorageUrl = (bucket: string, path: string): string => {
  return `${SUPABASE_URL}/storage/v1/object/public/${bucket}/${path}`;
};

// Helper to handle Supabase errors
export const handleSupabaseError = (error: any): string => {
  if (!error) return 'An unknown error occurred';

  if (error.message) {
    return error.message;
  }

  if (error.error_description) {
    return error.error_description;
  }

  return JSON.stringify(error);
};

// Test connection
export const testConnection = async (): Promise<boolean> => {
  try {
    const { data, error } = await db
      .from(TABLES.USERS)
      .select('count()', { count: 'exact', head: true });

    if (error) {
      console.error('Supabase connection error:', error);
      return false;
    }

    console.log('Supabase connected successfully');
    return true;
  } catch (error) {
    console.error('Failed to test Supabase connection:', error);
    return false;
  }
};

export default supabase;
