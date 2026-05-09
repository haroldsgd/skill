import { ScrollView, Text, View } from 'react-native'
import { Ionicons } from '@expo/vector-icons'
import { ScreenContainer } from '@/components/layout/ScreenContainer'
import { ScreenHeader } from '@/components/layout/ScreenHeader'
import { Card } from '@/components/ui/Card'

export default function HabitsScreen() {
  return (
    <ScreenContainer>
      <ScrollView contentContainerStyle={{ paddingBottom: 32 }}>
        <ScreenHeader title="Hábitos" subtitle="Lo que rastreamos" />
        <View className="px-5 mt-4">
          <Card>
            <View className="items-center py-8">
              <Ionicons name="add-circle-outline" size={48} color="#737373" />
              <Text className="text-text-secondary text-sm mt-3 font-sans text-center">
                Aún no hay hábitos
              </Text>
            </View>
          </Card>
        </View>
      </ScrollView>
    </ScreenContainer>
  )
}
