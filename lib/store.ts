import { create } from 'zustand'
import type { Session } from '@supabase/supabase-js'
import type { Database } from '@/types/database'

type UserProfile = Database['public']['Tables']['users']['Row']

interface AuthState {
  session: Session | null
  profile: UserProfile | null
  activeGroupId: string | null
  setSession: (session: Session | null) => void
  setProfile: (profile: UserProfile | null) => void
  setActiveGroupId: (groupId: string | null) => void
  clearSession: () => void
}

export const useAuthStore = create<AuthState>((set) => ({
  session: null,
  profile: null,
  activeGroupId: null,
  setSession: (session) => set({ session }),
  setProfile: (profile) => set({ profile }),
  setActiveGroupId: (activeGroupId) => set({ activeGroupId }),
  clearSession: () => set({ session: null, profile: null, activeGroupId: null }),
}))

export const useUserId = () => useAuthStore((s) => s.session?.user.id)
