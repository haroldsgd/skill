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

export default function RegisterScreen() {
  const [name, setName] = useState('')
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [loading, setLoading] = useState(false)

  async function handleRegister() {
    if (!name.trim() || !email.trim() || !password) {
      Alert.alert('Datos incompletos', 'Completa todos los campos.')
      return
    }
    if (password.length < 6) {
      Alert.alert('Contraseña corta', 'Debe tener al menos 6 caracteres.')
      return
    }
    setLoading(true)
    const { error } = await supabase.auth.signUp({
      email: email.trim(),
      password,
      options: { data: { name: name.trim() } },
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
                Crear cuenta
              </Text>
              <Input
                label="Nombre"
                placeholder="Tu nombre"
                autoCapitalize="words"
                value={name}
                onChangeText={setName}
              />
              <Input
                label="Email"
                placeholder="tu@email.com"
                autoCapitalize="none"
                keyboardType="email-address"
                value={email}
                onChangeText={setEmail}
              />
              <Input
                label="Contraseña"
                placeholder="Mínimo 6 caracteres"
                secureTextEntry
                value={password}
                onChangeText={setPassword}
              />
              <Button
                label="Crear cuenta"
                size="lg"
                fullWidth
                loading={loading}
                onPress={handleRegister}
              />
            </View>

            <View className="flex-row justify-center items-center">
              <Text className="text-text-secondary text-sm font-sans">
                ¿Ya tienes cuenta?{' '}
              </Text>
              <Link href="/(auth)/login" asChild>
                <Pressable>
                  <Text className="text-primary text-sm font-semibold">Inicia sesión</Text>
                </Pressable>
              </Link>
            </View>
          </View>
        </ScrollView>
      </KeyboardAvoidingView>
    </ScreenContainer>
  )
}
