import { SafeAreaView } from 'react-native-safe-area-context'
import { StatusBar } from 'expo-status-bar'
import type { ReactNode } from 'react'

interface ScreenContainerProps {
  children: ReactNode
  className?: string
}

export function ScreenContainer({ children, className = '' }: ScreenContainerProps) {
  return (
    <SafeAreaView className={`flex-1 bg-bg ${className}`} edges={['top']}>
      <StatusBar style="light" />
      {children}
    </SafeAreaView>
  )
}
