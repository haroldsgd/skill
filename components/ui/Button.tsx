import { ActivityIndicator, Pressable, Text, View } from 'react-native'
import type { PressableProps } from 'react-native'

type Variant = 'primary' | 'secondary' | 'ghost' | 'danger'
type Size = 'sm' | 'md' | 'lg'

interface ButtonProps extends Omit<PressableProps, 'children'> {
  label: string
  variant?: Variant
  size?: Size
  loading?: boolean
  fullWidth?: boolean
}

const variantStyles: Record<Variant, { bg: string; text: string; pressed: string }> = {
  primary: {
    bg: 'bg-primary',
    text: 'text-text-inverse',
    pressed: 'bg-primary-dark',
  },
  secondary: {
    bg: 'bg-bg-elevated border border-border',
    text: 'text-text-primary',
    pressed: 'bg-bg-surface',
  },
  ghost: {
    bg: 'bg-transparent',
    text: 'text-text-primary',
    pressed: 'bg-bg-surface',
  },
  danger: {
    bg: 'bg-danger',
    text: 'text-white',
    pressed: 'bg-danger/80',
  },
}

const sizeStyles: Record<Size, { container: string; text: string }> = {
  sm: { container: 'h-10 px-4', text: 'text-sm' },
  md: { container: 'h-12 px-5', text: 'text-base' },
  lg: { container: 'h-14 px-6', text: 'text-base' },
}

export function Button({
  label,
  variant = 'primary',
  size = 'md',
  loading = false,
  fullWidth = false,
  disabled,
  ...rest
}: ButtonProps) {
  const v = variantStyles[variant]
  const s = sizeStyles[size]
  const isDisabled = disabled || loading

  return (
    <Pressable
      disabled={isDisabled}
      accessibilityRole="button"
      accessibilityLabel={label}
      {...rest}
    >
      {({ pressed }) => (
        <View
          className={[
            s.container,
            fullWidth ? 'w-full' : '',
            'rounded-md flex-row items-center justify-center',
            pressed && !isDisabled ? v.pressed : v.bg,
            isDisabled ? 'opacity-50' : '',
          ].join(' ')}
        >
          {loading ? (
            <ActivityIndicator color={variant === 'primary' ? '#0A0A0A' : '#FFFFFF'} />
          ) : (
            <Text className={`${v.text} ${s.text} font-semibold`}>{label}</Text>
          )}
        </View>
      )}
    </Pressable>
  )
}
