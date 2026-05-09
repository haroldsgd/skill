import { useState } from 'react'
import {
  Alert,
  KeyboardAvoidingView,
  Platform,
  Pressable,
  ScrollView,
  Text,
  View,
} from 'react-native'
import { Link } from 'expo-router'
import { Button } from '@/components/ui/Button'
import { Input } from '@/components/ui/Input'
import { ScreenContainer } from '@/components/layout/ScreenContainer'
import { supabase } from '@/lib/supabase'
import { getSupabaseErrorMessage } from '@/lib/supabaseErrors'

export default function LoginScreen() {
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [loading, setLoading] = useState(false)

  async function handleLogin() {
    if (!email.trim() || !password) {
      Alert.alert('Datos incompletos', 'Ingresa email y contraseña.')
      return
    }
    setLoading(true)
    const { error } = await supabase.auth.signInWithPassword({
      email: email.trim(),
      password,
    })
    setLoading(false)
    if (error) {
      Alert.alert('Error', getSupabaseErrorMessage(error))
    }
  }

  return (
    <ScreenContainer>
      <KeyboardAvoidingView
        behavior={Platform.OS === 'ios' ? 'padding' : undefined}
        style={{ flex: 1 }}
      >
        <ScrollView
          contentContainerStyle={{ flexGrow: 1 }}
          keyboardShouldPersistTaps="handled"
        >
          <View className="flex-1 px-6 pt-16 justify-between pb-10">
            <View>
              <Text className="text-primary text-5xl font-display">PAKT</Text>
              <Text className="text-text-secondary text-base mt-2 font-sans">
                Cumple. Juntos.
              </Text>
            </View>

            <View className="gap-4">
              <Text className="text-text-primary text-3xl font-display mb-2">
                Iniciar sesión
              </Text>
              <Input
                label="Email"
                placeholder="tu@email.com"
                autoCapitalize="none"
                keyboardType="email-address"
                autoComplete="email"
                value={email}
                onChangeText={setEmail}
              />
              <Input
                label="Contraseña"
                placeholder="••••••••"
                secureTextEntry
                value={password}
                onChangeText={setPassword}
              />
              <Button
                label="Entrar"
                size="lg"
                fullWidth
                loading={loading}
                onPress={handleLogin}
              />
            </View>

            <View className="flex-row justify-center items-center">
              <Text className="text-text-secondary text-sm font-sans">
                ¿No tienes cuenta?{' '}
              </Text>
              <Link href="/(auth)/register" asChild>
                <Pressable>
                  <Text className="text-primary text-sm font-semibold">Regístrate</Text>
                </Pressable>
              </Link>
            </View>
          </View>
        </ScrollView>
      </KeyboardAvoidingView>
    </ScreenContainer>
  )
}
