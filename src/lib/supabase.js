import { createClient } from '@supabase/supabase-js'
import * as SecureStore from 'expo-secure-store'
import AsyncStorage from '@react-native-async-storage/async-storage'

const supabaseUrl  = process.env.EXPO_PUBLIC_SUPABASE_URL  || ''
const supabaseKey  = process.env.EXPO_PUBLIC_SUPABASE_ANON_KEY || ''

// Use SecureStore for auth tokens (encrypted on device)
// Fall back to AsyncStorage for non-sensitive data
const ExpoSecureStoreAdapter = {
  getItem:    (key) => SecureStore.getItemAsync(key),
  setItem:    (key, value) => SecureStore.setItemAsync(key, value),
  removeItem: (key) => SecureStore.deleteItemAsync(key),
}

export const supabase = createClient(supabaseUrl, supabaseKey, {
  auth: {
    storage:            ExpoSecureStoreAdapter,
    autoRefreshToken:   true,
    persistSession:     true,
    detectSessionInUrl: false,
  },
})

export const isConfigured = !!(supabaseUrl && supabaseKey)
