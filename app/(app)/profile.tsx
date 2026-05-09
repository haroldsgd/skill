import { Alert, ScrollView, Text, View } from 'react-native'
import { ScreenContainer } from '@/components/layout/ScreenContainer'
import { ScreenHeader } from '@/components/layout/ScreenHeader'
import { Card } from '@/components/ui/Card'
import { Avatar } from '@/components/ui/Avatar'
import { Button } from '@/components/ui/Button'
import { useAuthStore } from '@/lib/store'
import { supabase } from '@/lib/supabase'

export default function ProfileScreen() {
  const session = useAuthStore((s) => s.session)
  const profile = useAuthStore((s) => s.profile)

  const displayName =
    profile?.name ?? (session?.user.user_metadata?.name as string | undefined) ?? 'Usuario'
  const email = session?.user.email ?? ''

  async function handleLogout() {
    Alert.alert('Cerrar sesión', '¿Seguro que quieres salir?', [
      { text: 'Cancelar', style: 'cancel' },
      {
        text: 'Salir',
        style: 'destructive',
        onPress: async () => {
          await supabase.auth.signOut()
        },
      },
    ])
  }

  return (
    <ScreenContainer>
      <ScrollView contentContainerStyle={{ paddingBottom: 32 }}>
        <ScreenHeader title="Perfil" />

        <View className="px-5 mt-4">
          <Card padding="lg" className="items-center">
            <Avatar name={displayName} uri={profile?.avatar_url} size={88} />
            <Text className="text-text-primary text-xl font-semibold mt-4">
              {displayName}
            </Text>
            <Text className="text-text-secondary text-sm font-sans mt-1">{email}</Text>
          </Card>

          <View className="mt-6">
            <Button label="Cerrar sesión" variant="secondary" onPress={handleLogout} />
          </View>
        </View>
      </ScrollView>
    </ScreenContainer>
  )
}
