import { Text, View } from 'react-native'
import type { ReactNode } from 'react'

interface ScreenHeaderProps {
  title: string
  subtitle?: string
  right?: ReactNode
}

export function ScreenHeader({ title, subtitle, right }: ScreenHeaderProps) {
  return (
    <View className="flex-row items-center justify-between px-5 pt-4 pb-3">
      <View className="flex-1">
        <Text className="text-text-primary text-3xl font-display">{title}</Text>
        {subtitle && (
          <Text className="text-text-secondary text-sm mt-1 font-sans">{subtitle}</Text>
        )}
      </View>
      {right && <View className="ml-3">{right}</View>}
    </View>
  )
}
