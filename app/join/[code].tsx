import { useEffect } from 'react'
import { ActivityIndicator, Text, View } from 'react-native'
import { useLocalSearchParams, useRouter } from 'expo-router'
import { useAuthStore } from '@/lib/store'

export default function JoinScreen() {
  const { code } = useLocalSearchParams<{ code: string }>()
  const router = useRouter()
  const session = useAuthStore((s) => s.session)

  useEffect(() => {
    if (!session) {
      router.replace('/(auth)/login')
      return
    }
    // TODO: invocar useJoinGroup cuando el hook esté implementado
    router.replace('/(app)')
  }, [code, session, router])

  return (
    <View className="flex-1 items-center justify-center bg-bg">
      <ActivityIndicator size="large" color="#FF5C00" />
      <Text className="text-text-secondary mt-4 font-sans">Uniéndote al grupo...</Text>
    </View>
  )
}
