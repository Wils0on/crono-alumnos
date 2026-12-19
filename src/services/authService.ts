import { supabase, isSupabaseConfigured } from './supabaseClient';
import { UserProfile } from '../types';
import { mockUserProfile } from '../data/mockData';

const LOCAL_STORAGE_USER_KEY = 'crono_user_session';

export const authService = {
  async getCurrentUser(): Promise<UserProfile | null> {
    if (!isSupabaseConfigured || !supabase) {
      // Modo Mock / Demo
      const stored = localStorage.getItem(LOCAL_STORAGE_USER_KEY);
      if (stored) {
        try {
          return JSON.parse(stored);
        } catch {
          return null;
        }
      }
      return null;
    }

    try {
      const { data: { session }, error } = await supabase.auth.getSession();
      if (error || !session) return null;

      const { data: profile } = await supabase
        .from('profiles')
        .select('*')
        .eq('id', session.user.id)
        .single();

      if (profile) {
        return profile as UserProfile;
      }

      return {
        id: session.user.id,
        email: session.user.email || '',
        name: session.user.user_metadata?.name || 'Docente',
        role: 'teacher',
      };
    } catch {
      return null;
    }
  },

  async loginAsDemo(): Promise<UserProfile> {
    localStorage.setItem(LOCAL_STORAGE_USER_KEY, JSON.stringify(mockUserProfile));
    return mockUserProfile;
  },

  async logout(): Promise<void> {
    localStorage.removeItem(LOCAL_STORAGE_USER_KEY);
    if (isSupabaseConfigured && supabase) {
      await supabase.auth.signOut();
    }
  },
};
