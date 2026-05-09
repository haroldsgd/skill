# Arquitectura — Pakt

Decisiones arquitecturales, navegación, notificaciones y performance. Lee esto para entender cómo está organizado el proyecto y las convenciones que aplican a todo el codebase.

---

## Setup inicial del proyecto

```bash
# Crear proyecto
npx create-expo-app pakt --template expo-template-blank-typescript
cd pakt

# Dependencias core
npx expo install expo-router expo-constants expo-linking
npx expo install @supabase/supabase-js @react-native-async-storage/async-storage
npx expo install @tanstack/react-query zustand
npx expo install nativewind tailwindcss

# UI y navegación
npx expo install react-native-safe-area-context react-native-screens
npx expo install @expo/vector-icons expo-font
npx expo install react-native-reanimated react-native-gesture-handler

# Notificaciones
npx expo install expo-notifications expo-device

# Extras
npx expo install expo-image-picker expo-clipboard
```

### tailwind.config.js

```javascript
/** @type {import('tailwindcss').Config} */
module.exports = {
  content: ['./app/**/*.{js,jsx,ts,tsx}', './components/**/*.{js,jsx,ts,tsx}'],
  presets: [require('nativewind/preset')],
  theme: {
    extend: {
      colors: {
        brand: { DEFAULT: '#2F52E0', light: '#EEF1FD', dark: '#1A3BC4' },
        success: '#059669',
        warning: '#D97706',
        danger: '#DC2626',
        surface: { DEFAULT: '#FFFFFF', secondary: '#F8F9FB', tertiary: '#F1F3F8' },
        text: { primary: '#111827', secondary: '#6B7280', tertiary: '#9CA3AF' },
      },
      fontFamily: {
        sans: ['Inter_400Regular'],
        medium: ['Inter_500Medium'],
        semibold: ['Inter_600SemiBold'],
        bold: ['Inter_700Bold'],
      },
    },
  },
  plugins: [],
}
```

### app.json (deep links)

```json
{
  "expo": {
    "scheme": "pakt",
    "plugins": [
      "expo-router",
      ["expo-notifications", {
        "icon": "./assets/notification-icon.png",
        "color": "#2F52E0"
      }]
    ]
  }
}
```

---

## Navegación

### Estructura de rutas (Expo Router)

```
app/
├── _layout.tsx         → Root layout: carga fonts, inicializa QueryClient, escucha auth
├── (auth)/
│   ├── _layout.tsx     → Stack sin header
│   ├── login.tsx
│   └── register.tsx
├── (app)/
│   ├── _layout.tsx     → Tab navigator (solo visible si hay sesión)
│   ├── index.tsx       → Tab: Home
│   ├── habits.tsx      → Tab: Hábitos
│   ├── members.tsx     → Tab: Miembros
│   └── profile.tsx     → Tab: Perfil
└── join/
    └── [code].tsx      → Deep link handler: pakt://join/{code}
```

### Root layout — auth guard

```typescript
// app/_layout.tsx
import { useEffect, useState } from 'react'
import { Slot, useRouter, useSegments } from 'expo-router'
import { QueryClientProvider } from '@tanstack/react-query'
import { useFonts, Inter_400Regular, Inter_500Medium, Inter_600SemiBold, Inter_700Bold } from '@expo-google-fonts/inter'
import { supabase } from '@/lib/supabase'
import { queryClient } from '@/lib/queryClient'
import { useAuthStore } from '@/lib/store'

export default function RootLayout() {
  const [fontsLoaded] = useFonts({ Inter_400Regular, Inter_500Medium, Inter_600SemiBold, Inter_700Bold })
  const [isReady, setIsReady] = useState(false)
  const router = useRouter()
  const segments = useSegments()
  const { session, setSession, clearSession } = useAuthStore()

  // 1. Obtener sesión inicial
  useEffect(() => {
    supabase.auth.getSession().then(({ data: { session } }) => {
      if (session) setSession(session)
      setIsReady(true)
    })
  }, [])

  // 2. Escuchar cambios de sesión
  useEffect(() => {
    const { data: { subscription } } = supabase.auth.onAuthStateChange((event, session) => {
      if (event === 'SIGNED_IN' && session) setSession(session)
      if (event === 'SIGNED_OUT') {
        clearSession()
        queryClient.clear()  // Limpia cache al cerrar sesión
      }
    })
    return () => subscription.unsubscribe()
  }, [])

  // 3. Redirigir según estado de auth
  useEffect(() => {
    if (!isReady) return
    const inAuth = segments[0] === '(auth)'
    if (!session && !inAuth) router.replace('/(auth)/login')
    if (session && inAuth) router.replace('/(app)')
  }, [isReady, session, segments])

  if (!isReady || !fontsLoaded) return null  // Splash screen maneja esto

  return (
    <QueryClientProvider client={queryClient}>
      <Slot />
    </QueryClientProvider>
  )
}
```

### Tab navigator

```typescript
// app/(app)/_layout.tsx
import { Tabs } from 'expo-router'
import { Ionicons } from '@expo/vector-icons'

export default function AppLayout() {
  return (
    <Tabs
      screenOptions={{
        headerShown: false,
        tabBarActiveTintColor: '#2F52E0',
        tabBarInactiveTintColor: '#9CA3AF',
        tabBarStyle: {
          borderTopColor: '#F1F3F8',
          paddingTop: 4,
          height: 60,
        },
        tabBarLabelStyle: { fontSize: 11, fontFamily: 'Inter_500Medium' },
      }}
    >
      <Tabs.Screen
        name="index"
        options={{
          title: 'Hoy',
          tabBarIcon: ({ color, size }) => <Ionicons name="home" size={size} color={color} />,
        }}
      />
      <Tabs.Screen
        name="habits"
        options={{
          title: 'Hábitos',
          tabBarIcon: ({ color, size }) => <Ionicons name="checkmark-circle" size={size} color={color} />,
        }}
      />
      <Tabs.Screen
        name="members"
        options={{
          title: 'Grupo',
          tabBarIcon: ({ color, size }) => <Ionicons name="people" size={size} color={color} />,
        }}
      />
      <Tabs.Screen
        name="profile"
        options={{
          title: 'Perfil',
          tabBarIcon: ({ color, size }) => <Ionicons name="person-circle" size={size} color={color} />,
        }}
      />
    </Tabs>
  )
}
```

### Deep link handler — unirse a un grupo

```typescript
// app/join/[code].tsx
import { useEffect } from 'react'
import { View, Text, ActivityIndicator } from 'react-native'
import { useLocalSearchParams, useRouter } from 'expo-router'
import { useJoinGroup } from '@/hooks/useJoinGroup'
import { useAuthStore } from '@/lib/store'

export default function JoinScreen() {
  const { code } = useLocalSearchParams<{ code: string }>()
  const router = useRouter()
  const { session } = useAuthStore()
  const { mutate: joinGroup } = useJoinGroup()

  useEffect(() => {
    if (!session) {
      // Guardar el code y redirigir al registro
      // Al registrarse, leer el code y hacer el join
      router.replace({ pathname: '/(auth)/register', params: { inviteCode: code } })
      return
    }

    joinGroup(code, {
      onSuccess: (group) => {
        router.replace('/(app)')
      },
      onError: (error) => {
        Alert.alert('Error', error.message)
        router.replace('/(app)')
      },
    })
  }, [code, session])

  return (
    <View className="flex-1 items-center justify-center bg-white">
      <ActivityIndicator size="large" color="#2F52E0" />
      <Text className="text-text-secondary mt-3">Uniéndote al grupo...</Text>
    </View>
  )
}
```

---

## Notificaciones push

### Setup en el cliente

```typescript
// lib/notifications.ts
import * as Notifications from 'expo-notifications'
import * as Device from 'expo-device'
import { Platform } from 'react-native'
import { supabase } from './supabase'

// Configurar cómo se muestran las notificaciones
Notifications.setNotificationHandler({
  handleNotification: async () => ({
    shouldShowAlert: true,
    shouldPlaySound: true,
    shouldSetBadge: false,
  }),
})

export async function registerForPushNotifications(userId: string): Promise<void> {
  if (!Device.isDevice) {
    console.warn('Push notifications solo funcionan en dispositivo físico')
    return
  }

  const { status: existingStatus } = await Notifications.getPermissionsAsync()
  let finalStatus = existingStatus

  if (existingStatus !== 'granted') {
    const { status } = await Notifications.requestPermissionsAsync()
    finalStatus = status
  }

  if (finalStatus !== 'granted') return

  // Canal de Android
  if (Platform.OS === 'android') {
    await Notifications.setNotificationChannelAsync('default', {
      name: 'Pakt',
      importance: Notifications.AndroidImportance.HIGH,
      vibrationPattern: [0, 250, 250, 250],
    })
  }

  const token = (await Notifications.getExpoPushTokenAsync()).data

  // Guardar token en la DB
  await supabase
    .from('users')
    .update({ push_token: token })
    .eq('id', userId)
}
```

### Llamar al registrar push token (en root layout o perfil)

```typescript
useEffect(() => {
  if (session?.user.id) {
    registerForPushNotifications(session.user.id)
  }
}, [session?.user.id])
```

---

## Performance

### Reglas críticas para React Native

**1. Nunca crees objetos/funciones inline en render**
```typescript
// ❌ Crea un nuevo objeto en cada render
<View style={{ marginTop: 16 }}>

// ✅ Define fuera del componente o usa className
<View className="mt-4">
```

**2. Usa `useCallback` para handlers pasados a listas**
```typescript
const handleCheckIn = useCallback((habitId: string) => {
  checkIn({ habitId, userId: userId! })
}, [userId])
```

**3. FlatList para listas largas, nunca map en ScrollView**
```typescript
// ❌ Para listas de más de 20 items
<ScrollView>
  {habits.map(h => <HabitCard key={h.id} habit={h} />)}
</ScrollView>

// ✅
<FlatList
  data={habits}
  keyExtractor={item => item.id}
  renderItem={({ item }) => <HabitCard habit={item} />}
  ItemSeparatorComponent={() => <View className="h-2" />}
/>
```

**4. `memo` para componentes de lista**
```typescript
export const MemberRow = memo(function MemberRow({ ... }) {
  // ...
}, (prev, next) => prev.completedCount === next.completedCount)
```

**5. Imágenes siempre con tamaño explícito**
```typescript
// ❌ Sin dimensiones = layout shift
<Image source={{ uri: url }} />

// ✅
<Image source={{ uri: url }} style={{ width: 44, height: 44 }} />
```

### Stale time de React Query

El MVP no necesita datos siempre frescos. Usa estos stale times:

```typescript
// Streak y estado del grupo — refrescar al montar (staleTime corto)
staleTime: 1000 * 30   // 30 segundos

// Hábitos y miembros — cambian poco
staleTime: 1000 * 60 * 5  // 5 minutos

// Perfil — casi nunca cambia
staleTime: 1000 * 60 * 60  // 1 hora
```

---

## Build y deployment

### EAS Build — comandos

```bash
# Instalar EAS CLI
npm install -g eas-cli

# Login
eas login

# Configurar
eas build:configure

# Build para testing interno (sin App Store)
eas build --profile preview --platform ios
eas build --profile preview --platform android

# Build para producción
eas build --profile production --platform all

# Submit a stores
eas submit --platform ios
eas submit --platform android
```

### eas.json

```json
{
  "cli": { "version": ">= 12.0.0" },
  "build": {
    "development": {
      "developmentClient": true,
      "distribution": "internal"
    },
    "preview": {
      "distribution": "internal",
      "ios": { "simulator": false }
    },
    "production": {
      "autoIncrement": true
    }
  },
  "submit": {
    "production": {
      "ios": { "appleId": "tu@email.com", "ascAppId": "123456789" },
      "android": { "serviceAccountKeyPath": "./google-services.json" }
    }
  }
}
```

---

## Variables de entorno

```bash
# .env.local (nunca commitar)
EXPO_PUBLIC_SUPABASE_URL=https://xxxx.supabase.co
EXPO_PUBLIC_SUPABASE_ANON_KEY=eyJ...

# En EAS, agregar con:
eas secret:create --scope project --name EXPO_PUBLIC_SUPABASE_URL --value "https://..."
eas secret:create --scope project --name EXPO_PUBLIC_SUPABASE_ANON_KEY --value "eyJ..."
```

---

## Generación de tipos desde Supabase

```bash
# Instalar CLI de Supabase
npm install -g supabase

# Login
supabase login

# Generar tipos (reemplaza <project-id> con el ID de tu proyecto en Supabase)
supabase gen types typescript --project-id <project-id> --schema public > types/database.ts

# Agregar al package.json para regenerar fácilmente
"scripts": {
  "gen:types": "supabase gen types typescript --project-id <project-id> > types/database.ts"
}
```

Regenerar siempre que cambies el schema de la DB.