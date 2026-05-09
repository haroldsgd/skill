import { ScrollView, Text, View } from 'react-native'
import { Ionicons } from '@expo/vector-icons'
import { ScreenContainer } from '@/components/layout/ScreenContainer'
import { ScreenHeader } from '@/components/layout/ScreenHeader'
import { Card } from '@/components/ui/Card'

export default function MembersScreen() {
  return (
    <ScreenContainer>
      <ScrollView contentContainerStyle={{ paddingBottom: 32 }}>
        <ScreenHeader title="Grupo" subtitle="Tu pakt" />
        <View className="px-5 mt-4">
          <Card>
            <View className="items-center py-8">
              <Ionicons name="people-outline" size={48} color="#737373" />
              <Text className="text-text-secondary text-sm mt-3 font-sans text-center">
                Invita a tu equipo
              </Text>
            </View>
          </Card>
        </View>
      </ScrollView>
    </ScreenContainer>
  )
}
