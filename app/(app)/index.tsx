import { ScrollView, Text, View } from 'react-native'
import { Ionicons } from '@expo/vector-icons'
import { ScreenContainer } from '@/components/layout/ScreenContainer'
import { ScreenHeader } from '@/components/layout/ScreenHeader'
import { Card } from '@/components/ui/Card'

export default function HomeScreen() {
  return (
    <ScreenContainer>
      <ScrollView contentContainerStyle={{ paddingBottom: 32 }}>
        <ScreenHeader title="Hoy" subtitle="Tu pakt activo" />

        <View className="px-5 mt-4">
          <Card padding="lg" className="items-center">
            <Text className="text-text-secondary text-xs uppercase tracking-widest font-medium">
              Racha grupal
            </Text>
            <Text className="text-primary font-display text-streak mt-2">0</Text>
            <Text className="text-text-secondary text-sm font-sans">días</Text>
          </Card>
        </View>

        <View className="px-5 mt-6">
          <Text className="text-text-primary text-lg font-semibold mb-3">
            Tus hábitos hoy
          </Text>
          <Card>
            <View className="items-center py-8">
              <Ionicons name="flame-outline" size={48} color="#737373" />
              <Text className="text-text-secondary text-sm mt-3 font-sans text-center">
                Crea tu primer pakt para empezar
              </Text>
            </View>
          </Card>
        </View>
      </ScrollView>
    </ScreenContainer>
  )
}
