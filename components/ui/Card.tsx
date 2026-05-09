import { View } from 'react-native'
import type { ViewProps } from 'react-native'

interface CardProps extends ViewProps {
  padding?: 'sm' | 'md' | 'lg' | 'none'
}

const paddingMap = {
  none: '',
  sm: 'p-3',
  md: 'p-4',
  lg: 'p-6',
}

export function Card({ padding = 'md', className = '', children, ...rest }: CardProps) {
  return (
    <View
      className={`bg-bg-surface rounded-lg ${paddingMap[padding]} ${className}`}
      {...rest}
    >
      {children}
    </View>
  )
}
