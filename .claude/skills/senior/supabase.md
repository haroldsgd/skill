# Supabase patterns — Pakt

Referencia completa de patrones de integración con Supabase para el proyecto Pakt. Lee esta sección completa antes de escribir cualquier query, mutación o flujo de autenticación.

---

## Configuración del cliente

```typescript
// lib/supabase.ts
import { createClient } from '@supabase/supabase-js'
import AsyncStorage from '@react-native-async-storage/async-storage'
import { Database } from '@/types/database'

const supabaseUrl = process.env.EXPO_PUBLIC_SUPABASE_URL!
const supabaseAnonKey = process.env.EXPO_PUBLIC_SUPABASE_ANON_KEY!

export const supabase = createClient<Database>(supabaseUrl, supabaseAnonKey, {
  auth: {
    storage: AsyncStorage,          // Persiste sesión en disco
    autoRefreshToken: true,         // Refresca JWT automáticamente
    persistSession: true,           // Mantiene sesión entre aperturas
    detectSessionInUrl: false,      // Desactivar para React Native
  },
})
```

**Variables de entorno** (.env.local):
```
EXPO_PUBLIC_SUPABASE_URL=https://xxxx.supabase.co
EXPO_PUBLIC_SUPABASE_ANON_KEY=eyJ...
```

---

## Auth

### Registro

```typescript
// hooks/useAuth.ts
async function register(name: string, email: string, password: string) {
  const { data, error } = await supabase.auth.signUp({
    email,
    password,
    options: {
      data: { name },  // raw_user_meta_data → trigger handle_new_user lo usa
    },
  })
  if (error) throw error
  return data
}
```

> El trigger `handle_new_user` crea la fila en `public.users` automáticamente. No necesitas hacer INSERT manual.

### Login

```typescript
async function login(email: string, password: string) {
  const { data, error } = await supabase.auth.signInWithPassword({ email, password })
  if (error) throw error
  return data
}
```

### Logout

```typescript
async function logout() {
  const { error } = await supabase.auth.signOut()
  if (error) throw error
}
```

### Escuchar cambios de sesión (root layout)

```typescript
// app/_layout.tsx
useEffect(() => {
  const { data: { subscription } } = supabase.auth.onAuthStateChange(
    (event, session) => {
      if (event === 'SIGNED_IN' && session) {
        useAuthStore.getState().setSession(session)
        router.replace('/(app)')
      }
      if (event === 'SIGNED_OUT') {
        useAuthStore.getState().clearSession()
        router.replace('/(auth)/login')
      }
    }
  )
  return () => subscription.unsubscribe()
}, [])
```

### Obtener sesión inicial (al arrancar la app)

```typescript
useEffect(() => {
  supabase.auth.getSession().then(({ data: { session } }) => {
    if (session) {
      useAuthStore.getState().setSession(session)
    }
    setIsReady(true)  // Muestra la app solo cuando sabe el estado
  })
}, [])
```

---

## Zustand store (sesión)

```typescript
// lib/store.ts
import { create } from 'zustand'
import { Session } from '@supabase/supabase-js'
import { Database } from '@/types/database'

type UserProfile = Database['public']['Tables']['users']['Row']

interface AuthState {
  session: Session | null
  profile: UserProfile | null
  setSession: (session: Session) => void
  setProfile: (profile: UserProfile) => void
  clearSession: () => void
}

export const useAuthStore = create<AuthState>((set) => ({
  session: null,
  profile: null,
  setSession: (session) => set({ session }),
  setProfile: (profile) => set({ profile }),
  clearSession: () => set({ session: null, profile: null }),
}))

// Helper — obtiene el user_id del usuario autenticado
export const useUserId = () => useAuthStore((s) => s.session?.user.id)
```

---

## React Query — configuración

```typescript
// lib/queryClient.ts
import { QueryClient } from '@tanstack/react-query'

export const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      staleTime: 1000 * 60 * 2,    // 2 minutos antes de refetch
      retry: 2,
      refetchOnWindowFocus: false,  // En mobile no aplica "window focus"
    },
  },
})
```

---

## Query keys — convención del proyecto

Siempre usa el mismo formato para que el invalidation funcione correctamente:

```typescript
export const queryKeys = {
  // Grupos
  groups: (userId: string) => ['groups', userId] as const,
  group: (groupId: string) => ['group', groupId] as const,

  // Miembros
  members: (groupId: string) => ['members', groupId] as const,

  // Hábitos
  habits: (groupId: string) => ['habits', groupId] as const,

  // Logs (estado del grupo hoy)
  groupToday: (groupId: string) => ['groupToday', groupId] as const,

  // Streak
  streak: (groupId: string) => ['streak', groupId] as const,

  // Historial personal
  myHistory: (userId: string, groupId: string) =>
    ['myHistory', userId, groupId] as const,
}
```

---

## Patterns de queries frecuentes

### Estado del grupo hoy (pantalla principal)

```typescript
// hooks/useGroupToday.ts
export function useGroupToday(groupId: string) {
  return useQuery({
    queryKey: queryKeys.groupToday(groupId),
    queryFn: async () => {
      const today = new Date().toISOString().split('T')[0]  // YYYY-MM-DD local

      const { data, error } = await supabase
        .from('group_members')
        .select(`
          user_id,
          role,
          users (id, name, avatar_url),
          habits!inner (
            id, name, icon, color, is_active,
            habit_logs (
              id, status, completed_at, log_date
            )
          )
        `)
        .eq('group_id', groupId)
        .eq('habits.group_id', groupId)
        .eq('habits.is_active', true)
        .eq('habits.habit_logs.log_date', today)

      if (error) throw error
      return data
    },
    enabled: !!groupId,
  })
}
```

> **Nota:** Supabase no soporta `CURRENT_DATE` en el cliente. Siempre calcula la fecha local en JS y pásala como string `YYYY-MM-DD`.

### Fecha local correcta

```typescript
// lib/dateUtils.ts
export function getLocalDateString(): string {
  const now = new Date()
  const year = now.getFullYear()
  const month = String(now.getMonth() + 1).padStart(2, '0')
  const day = String(now.getDate()).padStart(2, '0')
  return `${year}-${month}-${day}`
}
```

### Check-in (mutation)

```typescript
// hooks/useCheckIn.ts
export function useCheckIn(groupId: string) {
  return useMutation({
    mutationFn: async ({ habitId, userId }: { habitId: string; userId: string }) => {
      const { error } = await supabase
        .from('habit_logs')
        .insert({
          habit_id: habitId,
          user_id: userId,
          log_date: getLocalDateString(),
          status: 'completed',
          completed_at: new Date().toISOString(),
        })

      // ON CONFLICT DO NOTHING — si ya existe, no es un error
      if (error && error.code !== '23505') throw error
    },
    onSuccess: () => {
      // Invalida el estado del grupo para que recargue
      queryClient.invalidateQueries({ queryKey: queryKeys.groupToday(groupId) })
      queryClient.invalidateQueries({ queryKey: queryKeys.streak(groupId) })
    },
    onError: (error) => {
      Alert.alert('Error', 'No se pudo registrar el hábito. Intenta de nuevo.')
    },
  })
}
```

### Deshacer check-in

```typescript
export function useUndoCheckIn(groupId: string) {
  return useMutation({
    mutationFn: async ({ logId }: { logId: string }) => {
      const { error } = await supabase
        .from('habit_logs')
        .delete()
        .eq('id', logId)
        .eq('log_date', getLocalDateString())  // RLS solo permite borrar logs del día actual

      if (error) throw error
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: queryKeys.groupToday(groupId) })
      queryClient.invalidateQueries({ queryKey: queryKeys.streak(groupId) })
    },
  })
}
```

### Streak del grupo

```typescript
export function useStreak(groupId: string) {
  return useQuery({
    queryKey: queryKeys.streak(groupId),
    queryFn: async () => {
      const { data, error } = await supabase
        .from('group_streaks')
        .select(`
          current_streak,
          longest_streak,
          last_success_date,
          streak_broken_date,
          broken_by_user_id,
          users (name)
        `)
        .eq('group_id', groupId)
        .single()

      if (error) throw error
      return data
    },
    enabled: !!groupId,
  })
}
```

### Crear grupo

```typescript
export function useCreateGroup() {
  const userId = useUserId()

  return useMutation({
    mutationFn: async ({ name, description }: { name: string; description?: string }) => {
      // 1. Crear el grupo (trigger crea group_streaks automáticamente)
      const { data: group, error: groupError } = await supabase
        .from('groups')
        .insert({ name, description })
        .select()
        .single()

      if (groupError) throw groupError

      // 2. Agregar al creador como admin
      const { error: memberError } = await supabase
        .from('group_members')
        .insert({
          group_id: group.id,
          user_id: userId!,
          role: 'admin',
        })

      if (memberError) throw memberError
      return group
    },
    onSuccess: (group) => {
      queryClient.invalidateQueries({ queryKey: queryKeys.groups(userId!) })
    },
  })
}
```

### Unirse a un grupo por invite_code

```typescript
export function useJoinGroup() {
  const userId = useUserId()

  return useMutation({
    mutationFn: async (inviteCode: string) => {
      // 1. Buscar el grupo por invite_code
      const { data: group, error: groupError } = await supabase
        .from('groups')
        .select('id, name')
        .eq('invite_code', inviteCode)
        .single()

      if (groupError) throw new Error('El link de invitación no es válido.')

      // 2. Verificar que no sea ya miembro
      const { data: existing } = await supabase
        .from('group_members')
        .select('id')
        .eq('group_id', group.id)
        .eq('user_id', userId!)
        .maybeSingle()

      if (existing) throw new Error('Ya eres miembro de este grupo.')

      // 3. Unirse como member
      const { error: joinError } = await supabase
        .from('group_members')
        .insert({ group_id: group.id, user_id: userId!, role: 'member' })

      if (joinError) throw joinError
      return group
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: queryKeys.groups(userId!) })
    },
  })
}
```

---

## Manejo de errores de Supabase

```typescript
// lib/supabaseErrors.ts
export function getSupabaseErrorMessage(error: unknown): string {
  if (typeof error !== 'object' || error === null) return 'Error desconocido'

  const e = error as { code?: string; message?: string }

  const messages: Record<string, string> = {
    'invalid_credentials': 'Email o contraseña incorrectos.',
    'user_already_exists': 'Ya existe una cuenta con este email.',
    'email_not_confirmed': 'Confirma tu email antes de iniciar sesión.',
    '23505': 'Ya existe un registro con estos datos.',
    '42501': 'No tienes permisos para realizar esta acción.',
    'PGRST116': 'No se encontraron resultados.',
  }

  return messages[e.code ?? ''] ?? e.message ?? 'Ocurrió un error. Intenta de nuevo.'
}
```

---

## Tipos de base de datos

Genera los tipos con Supabase CLI:

```bash
npx supabase gen types typescript --project-id <project-id> > types/database.ts
```

Uso en el proyecto:

```typescript
import { Database } from '@/types/database'

type Group = Database['public']['Tables']['groups']['Row']
type GroupInsert = Database['public']['Tables']['groups']['Insert']
type HabitLog = Database['public']['Tables']['habit_logs']['Row']
```

---

## Storage — avatares

```typescript
async function uploadAvatar(userId: string, uri: string): Promise<string> {
  const ext = uri.split('.').pop() ?? 'jpg'
  const path = `avatars/${userId}.${ext}`

  const response = await fetch(uri)
  const blob = await response.blob()

  const { error } = await supabase.storage
    .from('avatars')
    .upload(path, blob, { upsert: true, contentType: `image/${ext}` })

  if (error) throw error

  const { data } = supabase.storage.from('avatars').getPublicUrl(path)
  return data.publicUrl
}
```